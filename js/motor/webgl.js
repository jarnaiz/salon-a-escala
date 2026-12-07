function createSalonRealRenderer() {
  let gl, target, roomProgram, depthProgram, depthTarget, depthTexture;
  let previousCasters = null, gpuMeshes = new WeakMap(), disabled = false;
  let mirrorFramebuffer, mirrorDepth, parkedReflection;
  const mirrorMaps=new Map(), mirrorSize=384;
  // Every virtual eye looks perpendicularly through the physical pane. An off-axis
  // projection exactly reproduces the reflected sight lines for an oblique observer.
  function mirrorView(item,eye){
    const angle=(item.r||0)*Math.PI/180,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
    const w=item.w,h=item.h;
    const tx=item.x-Math.min(0,c*w)-Math.min(0,-s*item.d);
    const ty=item.y-Math.min(0,s*w)-Math.min(0,c*item.d);
    const mx=tx+c*w/2-s*1.24,my=ty+s*w/2+c*1.24,mz=(item.z||0)+h/2;
    const dist=(eye.x-mx)*(-s)+(eye.y-my)*c,side=dist>=0?1:-1,range=Math.max(Math.abs(dist),.05);
    const nx=-s*side,ny=c*side,x=eye.x-2*range*nx,y=eye.y-2*range*ny,z=eye.z;
    return {x,y,z, yaw:Math.atan2(ny,nx)*180/Math.PI,pitch:0,roll:0,
      fov:2*Math.atan(w*.5/range)*180/Math.PI,
      cx:.5-((mx-x)*(-ny)+(my-y)*nx)/w,cy:.5+(mz-z)/h,
      mx,my,mz,nx,ny,range,flip:side>0,clipDepth:range+.08,reflectionPass:true};
  }
  const shadowSize = 1024;
  const floorVertices=[[-1800,-1800,-.48],[1800,-1800,-.48],[1800,1800,-.48],[-1800,1800,-.48]];
  const floorFaces=[[0,1,2],[0,2,3]].map(([a,b,d])=>({a:floorVertices[a],b:floorVertices[b],d:floorVertices[d],n:[0,0,1],color:0xe9eee9,richMaterial:21}));
  function apertures(){
    const cfg=typeof WINDOW_WALL!=="undefined"?WINDOW_WALL:null;
    const pick=(k,def)=>cfg&&Number.isFinite(Number(cfg[k]))?Number(cfg[k]):def;
    const a=pick("tvGap",72),b=a+pick("first",111),c=b+pick("pier",11),d=c+pick("second",111);
    return {a,b,c,d,head:pick("head",218)};
  }
  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 norm;
    layout(location=2) in vec3 albedo;
    layout(location=3) in float material;
    uniform vec4 objectXY;
    uniform float objectZ;
    uniform vec3 eye, rightAxis, upAxis, forwardAxis;
    uniform vec4 projection;
    out vec3 local, world, normal, tint;
    flat out float surface;
    void main(){
      mat2 spin=mat2(objectXY.z,objectXY.w,-objectXY.w,objectXY.z);
      local=pos; world=vec3(spin*pos.xy+objectXY.xy,pos.z+objectZ);
      normal=vec3(spin*norm.xy,norm.z); tint=albedo; surface=material;
      vec3 offset=world-eye;
      float depth=dot(offset,forwardAxis);
      gl_Position=vec4(dot(offset,rightAxis)*projection.x+projection.z*depth,
                      dot(offset,upAxis)*projection.y+projection.w*depth,
                      depth*1.00050-2.001,depth);
    }`;
  const shadowProjection=`vec3 sunCoords(vec3 p){
    return vec3((p.xy+p.z*vec2(.42,.23)+vec2(120.,98.))/vec2(1270.,790.),1.-(p.z+40.)/420.);
  }`;
  const shadowVertex=`#version 300 es
    precision highp float;
    layout(location=0) in vec3 pos;
    uniform vec4 objectXY;
    uniform float objectZ;
    `+shadowProjection+`
    void main(){
      mat2 spin=mat2(objectXY.z,objectXY.w,-objectXY.w,objectXY.z);
      vec3 t=sunCoords(vec3(spin*pos.xy+objectXY.xy,pos.z+objectZ));
      gl_Position=vec4(t*2.-1.,1.);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    in vec3 local,world,normal,tint;
    flat in float surface;
    uniform vec3 eye;
    uniform vec4 openings;
    uniform float windowHead;
    uniform sampler2D shadows;
    uniform highp sampler2DArray finishMaps;
    uniform vec4 objectXY;
    uniform sampler2D mirrorImage;
    uniform vec2 mirrorExtent;
    uniform vec4 mirrorPlane;
    uniform int captureMirror, mirrorFlip;
    uniform int studio;
    out vec4 frag;
    `+shadowProjection+`
    float hash(vec2 p) {
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float fb(vec2 p) {return .56*noise(p)+.28*noise(p*2.07+8.2)+.16*noise(p*4.33+3.5);}
    float wave(float p){return sin(p)*clamp(1.-fwidth(p)*.32,0.,1.);}
    float paneEdge(float y,float a,float b,float blur){
      float width=min(blur,max((b-a)*.22,.5));
      return smoothstep(a-width,a+width,y)*(1.-smoothstep(b-width,b+width,y));
    }
    float visibility(vec3 w,float bias) {
      vec3 s=sunCoords(w); if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998))))return 1.;
      float blockers=texture(shadows,s.xy).r;
      float width=clamp((s.z-blockers)*12.,.85,4.5);
      vec2 shift=vec2(1./1024.)*width;
      float vis=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        float d=texture(shadows,s.xy+shift*vec2(i,j)).r;
        vis+=smoothstep(s.z-bias-.001,s.z-bias+.001,d);
      }
      return vis/9.;
    }
    void main(){
      if(captureMirror==1&&dot(world.xy,mirrorPlane.xy)<mirrorPlane.z)discard;
      if(surface==14.){
        if(captureMirror==1){frag=vec4(.61,.64,.62,1.);return;}
        vec2 uv=clamp(local.xz/max(mirrorExtent,vec2(.1)),0.,1.);
        if(mirrorFlip==1)uv.x=1.-uv.x;
        vec3 reflected=texture(mirrorImage,uv).rgb;
        frag=vec4(reflected*vec3(.961,.979,.971)+vec3(.012,.014,.013),1.);return;
      }
      if(surface==21.){
        vec3 sc=sunCoords(world);
        // Filter the depth of the actual mesh under an extended studio light.
        float blockerGap=0.,hits=0.;
        for(int i=0;i<12;i++){
          float a=float(i)*2.399963;
          vec2 tap=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*20./vec2(1270.,790.);
          float gap=sc.z-texture(shadows,sc.xy+tap).r;
          if(gap>.001){blockerGap+=gap;hits+=1.;}
        }
        float spread=clamp(blockerGap/max(hits,1.)*420.*.30,2.5,22.);
        float occlusion=0.;
        for(int j=0;j<32;j++){
          float u=(float(j)+.5)/32.,a=float(j)*2.399963;
          vec2 offset=sqrt(u)*vec2(cos(a),sin(a));
          float sampleDepth=texture(shadows,sc.xy+offset*spread/vec2(1270.,790.)).r;
          occlusion+=smoothstep(.001,.009,sc.z-sampleDepth);
        }
        occlusion/=32.;
        float fade=1./(1.+dot(world.xy,world.xy)/200000.);
        frag=vec4(vec3(.914,.933,.914)*(1.-(.015+.175*occlusion)*fade),1.);
        return;
      }
      vec3 N=normalize(normal),V=normalize(eye-world);
      if(dot(N,V)<0.)N=-N;
      vec3 base=tint; float rough=.76,sheen=.0,metal=.0;
      vec3 an=abs(N); vec3 lp=local;
      mat2 objectSpin=mat2(objectXY.z,objectXY.w,-objectXY.w,objectXY.z);
      vec3 localN=vec3(transpose(objectSpin)*N.xy,N.z);
      vec3 axial=abs(localN);
      bool top=axial.z>=max(axial.x,axial.y);
      bool xFace=axial.x>axial.y;
      vec2 board=top?local.xy:vec2(local.z,xFace?local.y:local.x);
      bool fabric=surface==3.||surface==15.||surface==16.||surface==17.;
      int finish=fabric?(surface==15.?1:surface==16.?2:surface==17.?3:0):surface==10.?4:surface==2.?5:surface==18.?6:surface==20.?7:surface==19.?8:-1;
      float pile=0.;
      vec4 weave=vec4(.5);
      if(finish>=0){
        // Centimetres per repeat. The phase stays fixed to the piece when it rotates.
        float tile=finish==5?48.:finish==6||finish==7?60.:finish==8?4.8:finish==4?7.:finish==1?5.5:finish==3?10.:4.;
        bool isBoard=finish==5;
        vec2 coord=(isBoard?board:top?local.xy:xFace?local.yz:local.xz)/tile;
        weave=texture(finishMaps,vec3(coord,float(finish)));
        vec3 dPx=dFdx(world),dPy=dFdy(world);
        vec2 dUx=dFdx(coord),dUy=dFdy(coord);
        vec3 rawT=dPx*dUy.y-dPy*dUx.y,rawB=dPy*dUx.x-dPx*dUy.x;
        float handed=sign(dUx.x*dUy.y-dUx.y*dUy.x);
        vec3 T=rawT*inversesqrt(max(dot(rawT,rawT),1e-12))*handed;
        vec3 B=rawB*inversesqrt(max(dot(rawB,rawB),1e-12))*handed;
        float relief=finish==1?.89:finish==3?.10:finish==5?.33:finish==8?.74:finish==7?.12:.49;
        N=normalize(N-relief*(T*(weave.g-.5)+B*(weave.b-.5)));
        pile=weave.r-.5;
      }
      // Continuous local coordinates on curved surfaces keep the yarn and grain attached as pieces turn.
      vec2 uv=vec2(lp.x+.41*lp.y,lp.z+.62*lp.y);
      if(surface==1.) {
        vec2 q=world.xy;
        float cloud=fb(q*.078+vec2(6.1,1.7));
        float drift=fb(q*.023+21.1);
        float fold=abs(wave(q.x*.087+q.y*.106+drift*6.2+cloud*2.2));
        float hair=(1.-smoothstep(.035,.145,fold))*smoothstep(.28,.79,cloud);
        base*=.923+.135*cloud+.030*noise(q*.8)-.095*hair;
        rough=.30; sheen=.16;
      }else if(surface==2.){
        vec2 p=uv;
        // Fronts carry vertical grain, horizontal boards carry grain along their length.
        vec2 g=board;
        float bend=fb(g*vec2(.025,.068)+3.4);
        float ringField=g.y*.53+1.9*bend+.49*fb(g*vec2(.047,.19));
        float annual=abs(wave(ringField*3.8+.85*fb(g*vec2(.015,.36))));
        float ray=fb(g*vec2(.12,1.60)+12.9);
        float grain=fb(vec2(g.x*.044,(g.y+bend*3.9)*.43));
        float pore=wave(g.y*5.3+bend*7.+grain*4.);
        base*=.884+.202*grain+.032*pore+.055*ray-.060*(1.-smoothstep(.05,.28,annual)); base.r+=.009*(grain-.5);
        base*=1.+.34*pile;rough=.35+.26*weave.a;sheen=.10;
      }else if(fabric){
        float yarn=wave(uv.x*31.)*wave(uv.y*27.+.8);
        float slub=fb(uv*vec2(.72,1.3));
        float ply=fb(uv*vec2(1.42,2.14)+9.); base*=.899+.123*slub+.055*ply+.056*yarn; base+=vec3(.028,.023,.018)*smoothstep(.68,.82,ply);
        base*=1.+pile*(surface==15.?.30:surface==17.?.28:.20);
        rough=(surface==17.?.70:.82)+.15*weave.a;
        sheen=surface==17.?.15:.042;
      }else if(surface==10.){
        vec2 loom=local.xy*vec2(5.0,5.7);
        float yarn=wave(loom.x*3.14159)*wave(loom.y*3.14159+.64);
        float twist=wave(loom.x*1.57+loom.y*1.57);
        float warp=fb(local.xy*vec2(.072,.48));
        base*=.88+.21*warp+.086*yarn+.045*twist;
        base+=vec3(.028,.024,.016)*smoothstep(.52,.78,warp);
        base*=1.+.20*pile;rough=.96;sheen=.035;
      }else if(surface==12.){
        vec2 grain=an.z>.70?vec2(lp.x,lp.y):vec2(lp.z,lp.x+lp.y*.76);
        float pores=fb(grain*vec2(.065,.73));
        base*=.959+.074*pores+.015*wave(grain.y*4.8+.85*pores);
        rough=.61;sheen=.045;
      }else if(surface==13.){
        float grazing=pow(1.-max(0.,dot(N,V)),3.);
        vec3 t=reflect(-V,N);
        float bright=.11;
        if(abs(t.x)>.005){
          float dist=(1.-world.x)/t.x;
          vec2 hit=world.yz+t.yz*dist;
          float panes=max(paneEdge(hit.x,openings.x,openings.y,4.),paneEdge(hit.x,openings.z,openings.w,4.));
          bright+=dist>0.?panes*smoothstep(-2.,5.,hit.y)*(1.-smoothstep(windowHead-4.,windowHead+4.,hit.y))*.47:0.;
        }
        frag=vec4(mix(vec3(.38,.48,.46),vec3(.93,.92,.84),min(1.,bright+grazing*.33)),.062+.15*grazing+.19*bright);return;
       }else if(surface==18.||surface==20.){
        base*=1.+.51*pile;rough=.24+.26*weave.a;sheen=.15;
      }else if(surface==19.){
        base*=1.+.43*pile;rough=.57+.17*weave.a;sheen=.08;
      }else if(surface==4.){
        float glaze=fb(uv*.18);
        base*=.966+.065*glaze; rough=.22; sheen=.25;
      }else if(surface==5.){
        float blade=fb(uv*vec2(.5,1.6));base*=.9+.20*blade;
        rough=.43; sheen=.12;
      }else if(surface==6.){
        rough=.30;sheen=.22;metal=.42;
      }else if(surface==7.){
        rough=.12;sheen=.32;
      }else if(surface==8.){
        float fuzz=fb(uv*vec2(.19,.26));base*=.983+.035*fuzz;
        rough=.99;
      }else if(surface==9.){
        frag=vec4(mix(base,vec3(1.,.975,.91),.68),1.);return;
      }
      vec3 sun=normalize(vec3(-.42,-.23,1.));
      float nv=max(dot(N,V),0.);
      bool isStudio=studio==1;
      float vis=isStudio?visibility(world+1.5*N,.014+.017*(1.-abs(dot(N,sun)))):visibility(world,.002+.0025*(1.-abs(N.z)));
      float hemi=.58+.13*N.z+.04*(-N.x);
      float key=.18*max(0.,dot(N,sun));
      vec3 lit=vec3(hemi)+vec3(1.,.96,.88)*key*(.15+.85*vis);
      // A broad cool window and warm lamps reproduce the two families of light in the photographs.
      if(isStudio){
        vec3 keyLight=normalize(vec3(-.62,-.45,.66));
        float diffuse=max(0.,dot(N,keyLight));
        lit=vec3(.52+.12*N.z)+vec3(.57,.54,.50)*diffuse*(.22+.78*vis);
        lit+=vec3(.075,.087,.10)*max(0.,dot(N,normalize(vec3(.48,.65,.46))));
        lit*=.85+.15*vis;
      }
      else{
        for(int i=0;i<2;i++){
          vec2 span=i==0?openings.xy:openings.zw;
          vec3 ray=vec3(3.,(span.x+span.y)*.5,windowHead*.62)-world;
          float wind=(span.y-span.x)/222.*(windowHead/218.)/(1.+dot(ray,ray)/105000.);
          lit+=vec3(.22,.235,.25)*wind*(.48+.52*max(0.,dot(N,normalize(ray))));
        }
        for(int i=0;i<6;i++){
          vec3 source=vec3(67.+float(i/2)*92.,i%2==0?50.:303.,256.);
          vec3 ray=source-world;float d2=dot(ray,ray)+1.;
          vec3 L=ray*inversesqrt(d2);
          float cone=smoothstep(.24,.80,L.z);
          float wash=(.23+.77*max(0.,dot(N,L)))*cone/(1.+d2/14000.);
          lit+=vec3(.44,.39,.30)*wash;
        }
        vec3 lamp=vec3(593.,270.,196.)-world;
        lit+=vec3(.28,.22,.14)*(.3+.7*max(0.,dot(N,normalize(lamp))))/(1.+dot(lamp,lamp)/9300.);
        if(world.x>697.)lit*=mix(1.,.62,smoothstep(700.,940.,world.x));
        // Soft bounce falls off where perpendicular walls meet and along the skirting.
        if(surface==1.||surface==8.){
          float edge=min(abs(world.y),abs(world.y-380.));
          float edgeZ=min(abs(world.z),abs(world.z-260.));
          float corner=exp(-edge/15.)*exp(-edgeZ/16.);
          lit*=1.-.11*corner;
        }
        lit*=mix(.82,1.,vis);
      }
      vec3 H=normalize(sun+V);float power=mix(90.,6.,rough);
      float spec=pow(max(0.,dot(N,H)),power)*sheen*(.28+.72*vis);
      float fresnel=pow(1.-nv,4.);
      // The polished floor/reflection of a broad window is analytic and stable while moving.
      float reflection=0.;
      if(surface==1.||surface==7.||surface==4.||surface==18.||surface==20.){
        vec3 reflected=reflect(-V,N);
        if(abs(reflected.x)>.0001){
          float t=(1.-world.x)/reflected.x;
          vec2 hit=world.yz+reflected.yz*t;
          float blur=mix(2.,14.,rough);
          float panes=max(paneEdge(hit.x,openings.x,openings.y,blur),paneEdge(hit.x,openings.z,openings.w,blur));
          float pane=panes*smoothstep(-blur,blur,hit.y)*(1.-smoothstep(windowHead-blur,windowHead+blur,hit.y));
          reflection=t>0.?pane*(.035+.145*fresnel):0.;
        }
      }
      vec3 linear=pow(base,vec3(2.2))*lit+vec3(1.,.93,.81)*spec*.38+vec3(.82,.89,.94)*reflection;
      if(fabric){
        vec3 softbox=studio==1?normalize(vec3(-.40,-.58,.72)):normalize(vec3(2.,(openings.x+openings.w)*.5,windowHead*.64)-world);
        float edge=pow(1.-nv,surface==17.?2.2:3.6);
        float wrap=.3+.7*max(0.,dot(N,softbox));
        vec3 fibre=mix(vec3(.85,.85,.82),base,.57);
        linear+=fibre*edge*wrap*(surface==17.?.145:surface==16.?.083:.060);
      }else linear+=pow(base,vec3(2.2))*fresnel*metal*.045;
      frag=vec4(pow(max(linear,vec3(0)),vec3(1./2.2)),1.);
    }`;
  function compile(vs,fs){
    const shader=(type,source)=>{
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;
    };
    const p=gl.createProgram(),a=shader(gl.VERTEX_SHADER,vs),b=shader(gl.FRAGMENT_SHADER,fs);
    gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={};for(const name of ["objectXY","objectZ","eye","rightAxis","upAxis","forwardAxis","projection","shadows","finishMaps","studio","openings","windowHead","mirrorImage","captureMirror","mirrorExtent","mirrorPlane","mirrorFlip"])u[name]=gl.getUniformLocation(p,name);
    return {p,u};
  }
  function init(){
    target=document.createElement("canvas");
    gl=target.getContext("webgl2",{alpha:false,antialias:true,preserveDrawingBuffer:false,stencil:false});
    if(!gl)return false;
    roomProgram=compile(vertex,fragment);
    const tileSide=256;
    finishTexture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D_ARRAY,finishTexture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,tileSide,tileSide,9);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,tileSide,tileSide,9,gl.RGBA,gl.UNSIGNED_BYTE,textileTiles(tileSide));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const anisotropic=gl.getExtension("EXT_texture_filter_anisotropic");
    if(anisotropic)gl.texParameterf(gl.TEXTURE_2D_ARRAY,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.activeTexture(gl.TEXTURE0);
    depthProgram=compile(shadowVertex,"#version 300 es\nprecision highp float;void main(){}");
    depthTexture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,depthTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const [name,val] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,name,val);
    depthTarget=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,depthTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthTexture,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error("Mapa de sombras incompleto");
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST);
    mirrorFramebuffer=gl.createFramebuffer();
    mirrorDepth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,mirrorSize,mirrorSize);
    parkedReflection=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,parkedReflection);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([190,193,187,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    target.addEventListener("webglcontextlost",e=>{e.preventDefault();disabled=true;});
    return true;
  }
function textileTiles(side=128) {
    const mask=side-1,layers=9,area=side*side, pixels=new Uint8Array(layers*area*4);
    const pi=Math.PI,tau=2*pi;
    const saturate=v=>Math.max(0,Math.min(1,v));
    function hash(x,y,seed){
      let b=Math.imul(x+131,374761393)^Math.imul(y+97,668265263)^Math.imul(seed+7,1274126177);
      b=Math.imul(b^(b>>>13),2246822507);return ((b^(b>>>16))>>>0)/4294967295;
    }
    function noise(u,v,nx,ny,seed){
      u*=nx;v*=ny;
      const ix=Math.floor(u),iy=Math.floor(v);let x=u-ix,y=v-iy;
      x=x*x*(3-2*x);y=y*y*(3-2*y);
      const i=((ix%nx)+nx)%nx,j=((iy%ny)+ny)%ny;
      const a=hash(i,j,seed),b=hash((i+1)%nx,j,seed),c=hash(i,(j+1)%ny,seed),d=hash((i+1)%nx,(j+1)%ny,seed);
      return (a+(b-a)*x)*(1-y)+(c+(d-c)*x)*y;
    }
    const samples=new Float32Array(area);
    for(let layer=0;layer<layers;layer++){
      for(let y=0;y<side;y++)for(let x=0;x<side;x++){
        const u=x/side,v=y/side,i=y*side+x,id=(layer*area+i)*4;
        const drift=noise(u,v,4,4,layer),speck=hash(x,y,layer)-.5;
        let h=0,rough=.5;
        if(layer===0||layer===2||layer===4||layer===8){ // linen, chenille, flatweave, cane
          const count=layer===4?12:layer===8?6:18;
          const a=u*count+(noise(u,v,7,4,6)-.5)*.24,b=v*count+(noise(u,v,5,9,7)-.5)*.21;
          const warp=.5+.5*Math.cos(tau*a),weft=.5+.5*Math.cos(tau*b);
          const over=Math.cos(pi*a)*Math.cos(pi*b)>.0;
          h=over?Math.max(.48*weft,warp):Math.max(.48*warp,weft);
          if(layer===2)h=.45*h+.55*noise(u,v,22,36,8)+.15*speck;
          if(layer===8)h-=.6*Math.max(0,1-2.1*(warp+weft));
          rough=.38+.32*h;
        }else if(layer===1){ // Boucle: offset and irregular yarn loops with darker recessed centres.
          h=0;
          for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
            const ix=Math.floor(u*15)+k,iy=Math.floor(v*15)+j;
            const a=(ix+15)%15,b=(iy+15)%15,seed=hash(a,b,4);
            const dx=(u*15-ix-.18-.64*seed)*1.04,dy=(v*15-iy-.18-.64*hash(a,b,5))*.93;
            const rad=.16+.16*seed,dist=Math.sqrt(dx*dx+dy*dy),ridge=(dist-rad)*7;
            h=Math.max(h,Math.max(0,1-ridge*ridge)*(.69+.24*hash(a,b,9)));
          }
          h=.81*h+.19*noise(u,v,40,35,3)+speck*.08;
          rough=.52+.30*h;
        }else if(layer===3){ // velvet nap
          h=.55*noise(u,v,5,7,7)+.25*noise(u,v,13,3,4)+.20*noise(u,v,47,17,8);
          rough=.28+.42*h;
        }else if(layer===5){ // longitudinal grain, earlywood bands and short vessels
          const driftY=v+.08*(noise(u,v,2,4,4)-.5)+.025*Math.sin(tau*(u+v));
          const bands=Math.cos(tau*(driftY*14+.32*Math.sin(tau*u)));
          const vessels=Math.max(0,noise(u,driftY,14,69,7)-.53);
          h=.32+.30*noise(u,driftY,3,26,5)+.20*noise(u,driftY,7,51,4)-.18*Math.pow(Math.max(0,bands),4)-.72*vessels;
          rough=.35+.35*vessels+.1*drift;
        }else{ // banded limestone and irregular marble veins
          const broad=noise(u,v,3,3,8),warp=noise(u,v,7,7,10);
          const bed=Math.sin(tau*(v*3+u+(layer===6?.28:1.05)*broad+.20*warp));
          const pin=Math.max(0,noise(u,v,54,39,6)-.64);
          h=.50+.15*(broad-.5)+.11*(warp-.5)-.49*pin;
          if(layer===6)h+=.08*bed-.12*Math.max(0,1-7*Math.abs(bed));
          else h-=.25*Math.max(0,1-7*Math.abs(bed))*(.35+.65*warp);
          rough=.23+pin*.65+.12*broad;
        }
        samples[i]=h;
        pixels[id]=Math.round(255*saturate(h));pixels[id+3]=Math.round(255*saturate(rough));
      }
      for(let y=0;y<side;y++)for(let x=0;x<side;x++){
        const id=(layer*area+y*side+x)*4;
        pixels[id+1]=Math.round(255*saturate(.5+(samples[y*side+((x+1)&mask)]-samples[y*side+((x-1)&mask)])*(.68*side/128)));
        pixels[id+2]=Math.round(255*saturate(.5+(samples[((y+1)&mask)*side+x]-samples[((y-1)&mask)*side+x])*(.68*side/128)));
      }
    }
    return pixels;
  }
function fineMaterial(base,item,tri){
    if(!item)return base;
    const key=item.product||"";
    if(base===3){
      if(["skFoglerRincon","skFoglerEsquina","skFoglerRecto","skOlea","skKaela"].includes(key))return 15;
      if(["sweeekCurv","skCocoSalvia"].includes(key))return 16;
      if(["mdmNono","mdmLilo","pillowGreen"].includes(key))return 17;
    }
    if(base===4){if(key==="mdmTravertino")return 18;if(key==="tikaVirgile")return 20}
    if(base===12&&["mdmAssia","skTiyiOliva","tikaGeorges"].includes(key))return 4;
    if(base===2&&key==="tikaSina"&&[0xcaa977,0xb69265,0xd1af80,0x927249].includes(tri.color))return 19;
    return base;
  }
  let finishData,finishTexture;
  function material(t,item){return fineMaterial(baseMaterial(t,item),item,t)}
  function baseMaterial(t,item){
    if(t.richMaterial!==undefined)return t.richMaterial; const c=t.color,r=c>>16&255,g=c>>8&255,b=c&255;
    const z=(t.a[2]+t.b[2]+t.d[2])/3;
    if(!item){
      if(Math.abs(t.n[2])>.8&&z>-.2&&z<1.6)return 1;
      if(c===0xfff9dd||c===0xfff3ce)return 9;
      if(c===0x252a2b||c===0x343b3a||c===0x414644||c===0x3e4542)return 7;
      if(t.a[0]>2&&t.a[0]<14&&t.a[1]>18&&t.a[1]<279&&z>1&&z<248&&r>174&&r>g&&g>b)return 3;
      if(r>g*1.17&&g>b*1.15)return 2;
      return 8;
    }
    const k=item.k,key=item.product||"";
    if(k==="sofa"||k==="chaise"||key==="butaca_lectura"&&z>19)return 3;
    if(k==="plant"||key==="kentia")return g>r?5:z<27?4:2;
    if(key==="bowl")return 4;
    if(key==="navlinge")return r>248?9:6;
    if(key==="vittsjo")return 6;
    if(k==="round"&&item.existing&&z>item.h-17)return 3;
    if(k==="shelf"&&(c===0x69867a||c===0xc19065))return 4;
    if(k==="shelf"&&[0x314f48,0xa78055,0xb1a189,0x98624e,0x626e7e,0xc7b793,0x4e5142,0x7e7150,0x88543d].includes(c))return 0;
    return 2;
  }
  function mesh(faces,item,overviewRoom){
    let entries=gpuMeshes.get(faces);if(!entries){entries={};gpuMeshes.set(faces,entries);}
    const key=overviewRoom?"floor":"all";if(entries[key])return entries[key];
    const tris=overviewRoom?faces.filter(t=>[t.a,t.b,t.d].every(v=>v[2]<=25&&v[0]<=710&&v[0]>=-10&&v[1]<=388&&v[1]>=-10)):faces;
    const opaque=tris.filter(t=>t.richMaterial!==13),panes=tris.filter(t=>t.richMaterial===13); const smooth=new Map(),keyOf=(p,c)=>Math.round(p[0]*100)+"/"+Math.round(p[1]*100)+"/"+Math.round(p[2]*100)+"/"+c;
    for(const t of tris)for(const p of [t.a,t.b,t.d]){
      const k=keyOf(p,t.color);let group=smooth.get(k);if(!group){group=[];smooth.set(k,group);}
      if(!group.some(n=>n[0]*t.n[0]+n[1]*t.n[1]+n[2]*t.n[2]>.9999))group.push(t.n);
    }
    const data=new Float32Array(tris.length*30);let offset=0;
    for(const t of [...opaque,...panes]){
      const c=t.color,mat=material(t,item);
      for(const p of [t.a,t.b,t.d]){
        let x=0,y=0,z=0;for(const n of smooth.get(keyOf(p,c)))if(n[0]*t.n[0]+n[1]*t.n[1]+n[2]*t.n[2]>.60){x+=n[0];y+=n[1];z+=n[2];}
        const len=Math.hypot(x,y,z)||1;
        data.set([p[0],p[1],p[2],x/len,y/len,z/len,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,mat],offset);offset+=10;
      }
    }
    const vao=gl.createVertexArray(),vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [index,size,at] of [[0,3,0],[1,3,3],[2,3,6],[3,1,9]]){gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,size,gl.FLOAT,false,40,at*4);}
    return entries[key]={vao,vbo,count:opaque.length*3,glassCount:panes.length*3};
  }
  function paint(canvas,objects,cam,mode,w,h){
    if(disabled)return false;
    try{
      if(!gl&&!init()){disabled=true;return false;}
      if(target.width!==w)target.width=w;if(target.height!==h)target.height=h;
      const models=objects.map(o=>{
        const i=o.item,rot=(i?.r||0)*Math.PI/180,c=Math.cos(rot),s=Math.sin(rot);
        const x=i?i.x-Math.min(0,c*i.w)-Math.min(0,-s*i.d):0,y=i?i.y-Math.min(0,s*i.w)-Math.min(0,c*i.d):0;
        return {gpu:mesh(o.faces,i,!i&&mode==="overview"),x,y,z:i?.z||0,c,s,item:i};
      });
      let capturing=false;
      function draw(model,program,glassPass=false){
        if(program===roomProgram&&!capturing&&model.reflection){
          gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,model.reflection.texture);
          gl.uniform1i(program.u.mirrorFlip,model.reflection.flip?1:0);
          gl.uniform2f(program.u.mirrorExtent,model.item.w,model.item.h);
          gl.activeTexture(gl.TEXTURE0);
        }
        gl.uniform4f(program.u.objectXY,model.x,model.y,model.c,model.s);gl.uniform1f(program.u.objectZ,model.z);
        gl.bindVertexArray(model.gpu.vao);gl.drawArrays(gl.TRIANGLES,glassPass?model.gpu.count:0,glassPass?model.gpu.glassCount:model.gpu.count);
      }
      {
        const casters=models.filter(m=>m.item);
        const same=previousCasters&&casters.length===previousCasters.length&&casters.every((v,i)=>{
          const b=previousCasters[i];return v.gpu===b.gpu&&v.x===b.x&&v.y===b.y&&v.z===b.z&&v.c===b.c&&v.s===b.s;
        });
        if(!same){
          gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,depthTarget);gl.viewport(0,0,shadowSize,shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.useProgram(depthProgram.p);for(const m of casters)draw(m,depthProgram);
          previousCasters=casters;
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
      if(mode==="room")gl.clearColor(.82,.81,.77,1);else gl.clearColor(.914,.933,.914,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const rad=Math.PI/180,yaw=cam.yaw*rad,pitch=cam.pitch*rad,roll=(cam.roll||0)*rad;
      const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
      const p=roomProgram,u=p.u;gl.useProgram(p.p);gl.uniform1i(u.finishMaps,2);
      const windows=apertures();gl.uniform4f(u.openings,windows.a,windows.b,windows.c,windows.d);gl.uniform1f(u.windowHead,windows.head);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,parkedReflection);gl.uniform1i(u.mirrorImage,1);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,depthTexture);gl.uniform1i(u.shadows,0);gl.uniform1i(u.studio,mode==="model"?1:0);
      function passGeometry(viewEye){
        if(mode==="model")draw({gpu:mesh(floorFaces,null,false),x:0,y:0,z:0,c:1,s:0},p);
        for(const m of models)draw(m,p);
        const glass=models.filter(m=>m.gpu.glassCount>0);
        if(glass.length){
          const distance=m=>(m.x+(m.item?.w||0)*.5-viewEye.x)**2+(m.y+(m.item?.d||0)*.5-viewEye.y)**2;
          glass.sort((a,b)=>distance(b)-distance(a));
          gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
          for(const m of glass)draw(m,p,true);
          gl.depthMask(true);gl.disable(gl.BLEND);
        }
      }
      // Reuse a framebuffer/depth buffer, with one separate color texture per visible mirror.
      let count=0;capturing=true;gl.uniform1i(u.captureMirror,1);
      for(const m of models){
        if(m.item?.product!=="walnutMirror")continue;
        const view=mirrorView(m.item,cam);
        const depth=(view.mx-cam.x)*c*cp+(view.my-cam.y)*s*cp+(view.mz-cam.z)*sp;
        if(depth+Math.hypot(m.item.w,m.item.h)*.5<1)continue;
        let tex=mirrorMaps.get(count);
        if(!tex){
          tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,mirrorSize,mirrorSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
          for(const [name,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,name,val);
          gl.bindTexture(gl.TEXTURE_2D,depthTexture);mirrorMaps.set(count,tex);
        }
        count++;m.reflection={texture:tex,flip:view.flip};
        gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorFramebuffer);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth);
        gl.viewport(0,0,mirrorSize,mirrorSize);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3f(u.eye,view.x,view.y,view.z);gl.uniform3f(u.rightAxis,-view.ny,view.nx,0);
        gl.uniform3f(u.upAxis,0,0,1);gl.uniform3f(u.forwardAxis,view.nx,view.ny,0);
        gl.uniform4f(u.projection,2*view.range/m.item.w,2*view.range/m.item.h,2*view.cx-1,1-2*view.cy);
        gl.uniform4f(u.mirrorPlane,view.nx,view.ny,view.mx*view.nx+view.my*view.ny+.08,0);
        passGeometry(view);
      }
      capturing=false;gl.uniform1i(u.captureMirror,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
      gl.uniform3f(u.eye,cam.x,cam.y,cam.z);
      gl.uniform3f(u.rightAxis,-s*cr-c*sp*sr,c*cr-s*sp*sr,cp*sr);
      gl.uniform3f(u.upAxis,s*sr-c*sp*cr,-c*sr-s*sp*cr,cp*cr);
      gl.uniform3f(u.forwardAxis,c*cp,s*cp,sp);
      const scale=1/Math.tan(rad*cam.fov/2);
      gl.uniform4f(u.projection,scale,scale*w/h,2*(cam.cx??.5)-1,1-2*(cam.cy??.5));
      passGeometry(cam);
      if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
      canvas.getContext("2d",{alpha:false}).drawImage(target,0,0);
      return true;
    }catch(error){disabled=true;console.warn("Materiales 3D",error);return false;}
  }
  // An offline texture atlas also shades the software renderer when WebGL is unavailable.
  let atlas;
  function makeAtlas(){
    const side=128, maps=Array.from({length:14},()=>new Float32Array(side*side));
    function hash(x,y){
      let n=Math.imul(x+3,3374513)^Math.imul(y+9,283923481);
      n=Math.imul(n^(n>>>13),0x85ebca6b);return ((n^(n>>>16))>>>0)/4294967296;
    }
    function tileNoise(x,y,frequency){
      const u=x*frequency/side,v=y*frequency/side,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
      const l=a*a*(3-2*a),k=b*b*(3-2*b);
      const read=(dx,dy)=>hash((i+dx)%frequency,(j+dy)%frequency);
      return (read(0,0)*(1-l)+read(1,0)*l)*(1-k)+(read(0,1)*(1-l)+read(1,1)*l)*k;
    }
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const p=y*side+x,q=tileNoise(x,y,4),v=tileNoise(x,y,11),fine=hash(x,y)-.5;
      const phi=(x*.0625+y*.046875)*Math.PI*2;
      const grain=Math.sin(y*Math.PI/8+.38*Math.sin(x*Math.PI/64)+q*3.2);
      const mineral=Math.abs(Math.sin(phi+q*5+v*.72));
      maps[1][p]=.072*(q-.5)+.040*(v-.5)-.065*Math.max(0,1-mineral*8)*v+.013*fine;
      maps[2][p]=.078*(v-.5)+.030*grain+.035*Math.sin(y*Math.PI*.71875+q*9+grain)+.016*fine;
      maps[3][p]=.095*(v-.5)+.022*Math.sin(x*Math.PI*.5)*Math.sin(y*Math.PI*.5)+.024*fine;
      maps[4][p]=.026*(v-.5);maps[5][p]=.061*(v-.5)+.018*fine;
      maps[8][p]=.021*(v-.5)+.009*fine;
      maps[2][p]+=.032*(q-.5)-.034*Math.max(0,1-6*Math.abs(grain))+.013*Math.sin(y*.98+v);
      maps[3][p]+=.030*(tileNoise(x,y,22)-.5);
      maps[10][p]=.108*(v-.5)+.054*Math.sin(x*Math.PI/4)*Math.sin(y*Math.PI/4+.7)+.018*fine;
      maps[12][p]=.036*(q-.5)+.014*grain;
    }
    return maps;
  }
  function cpuFrame(instances,draw,mode,width){
    const objects=new Map(), entries=[];
    const windows=apertures(),height=windows.head,wins=[[windows.a,windows.b],[windows.c,windows.d]];
    const lightSources=wins.map(([a,b])=>[(a+b)/2,(b-a)/222*height/218]);
    if(!atlas)atlas=makeAtlas();if(!finishData)finishData=textileTiles();
    function tag(t,i,legacy){
      const m=material(t,i),ax=Math.abs(t.n[0]),ay=Math.abs(t.n[1]),az=Math.abs(t.n[2]),top=az>=Math.max(ax,ay),xFace=ax>ay;
      let variants=objects.get(i);if(!variants){variants=new Map();objects.set(i,variants);}
      const key=m*3+(top?2:xFace?1:0);let id=variants.get(key);
      if(id===undefined){
        const r=(i?.r||0)*Math.PI/180,c=Math.round(Math.cos(r)),s=Math.round(Math.sin(r));
        const x=i?i.x-Math.min(0,c*i.w)-Math.min(0,-s*i.d):0,y=i?i.y-Math.min(0,s*i.w)-Math.min(0,c*i.d):0;
        const finish=m===3?0:m===15?1:m===16?2:m===17?3:m===10?4:m===2?5:m===18?6:m===20?7:m===19?8:-1;
        const repeat=[4,5.5,4,10,7,48,60,60,4.8];
        id=entries.length;entries.push({m,x,y,z:i?.z||0,c,s,top,xFace,item:i,finish,frequency:finish>=0?128/repeat[finish]:0});variants.set(key,id);
      }
      return id*4+legacy;
    }
    function detail(packed,x,y,z,cam){
      const e=entries[packed>>2];
      const m=e.m;if(m===9||m===14)return 0;
      let bounced=0;
      for(let i=0;i<2;i++){const src=lightSources[i],dy=src[0]-y,dz=height*.62-z;
        bounced+=.038*src[1]/(1+((3-x)*(3-x)+dy*dy+dz*dz)/80000);}
      if(!m||m===6)return bounced;
      const dx=x-e.x,dy=y-e.y,lx=e.c*dx+e.s*dy,ly=-e.s*dx+e.c*dy,lz=z-e.z;
      let u,v,high=0;
      if(e.finish>=0){
        const dir=e.xFace?ly:lx;
        const board=e.finish===5;
        const tu=(e.top?lx:board?lz:dir)*e.frequency,tv=(e.top?ly:board?dir:lz)*e.frequency;
        const a=Math.floor(tu),b=Math.floor(tv),fx=tu-a,fy=tv-b,off=e.finish*65536;
        const aa=off+((b&127)*128+(a&127))*4,ab=off+((b&127)*128+((a+1)&127))*4;
        const ba=off+(((b+1)&127)*128+(a&127))*4,bb=off+(((b+1)&127)*128+((a+1)&127))*4;
        const v00=finishData[aa],v01=finishData[ab],v10=finishData[ba],v11=finishData[bb];
        const v0=v00+(v01-v00)*fx,v1=v10+(v11-v10)*fx,value=(v0+(v1-v0)*fy)/255-.5;
        const roll=(finishData[aa+1]*.42+finishData[aa+2]*.58)/255-.5;
        const distance2=(cam.x-x)**2+(cam.y-y)**2+(cam.z-z)**2;
        const filter=1/(1+.00032*distance2*(600/Math.max(width,1))**2*(e.frequency/26)**2);
        const gain=e.finish===1?.40:e.finish===3?.35:e.finish===5?.34:e.finish===6||e.finish===7?.52:.30;
        high+=(value*gain+roll*.26)*(.13+.87*filter);
        if(m===17||m===16){
          const perpendicular=e.top?Math.abs(cam.z-z):Math.abs(e.xFace?e.c*(cam.x-x)+e.s*(cam.y-y):-e.s*(cam.x-x)+e.c*(cam.y-y));
          let edge=1-Math.min(1,perpendicular/Math.sqrt(Math.max(1,distance2)));
          high+=edge*edge*(m===17?.078:.035);
        }
      }
      if(m===2||m===12){u=(e.top?lx:lz)*1.13;v=(e.top?ly:e.xFace?ly:lx)*3.3;}
      else if(m===10){u=lx*3;v=ly*3.2;} else if(m===1){u=x*2.15;v=y*2.15;}
      else if(m===3||m===8){u=(lx+.41*ly)*(m===3?7:2);v=(lz+.62*ly)*(m===3?7:2);}
      else {u=lx*2+ly;v=lz*2+ly;}
      if(m===1&&cam.x>x+1){
        const t=(1-x)/(x-cam.x);
        const hy=y+(y-cam.y)*t,hz=z+(cam.z-z)*t;
        const pane=(a,b)=>Math.max(0,Math.min(1,(hy-a+6)/12,(b-hy+6)/12));
        const horizontal=Math.max(pane(windows.a,windows.b),pane(windows.c,windows.d));
        const vertical=Math.max(0,Math.min(1,(hz+6)/12,(height+6-hz)/12));
        high=.050*horizontal*vertical;
      }
      const a=Math.floor(u),b=Math.floor(v),sx=u-a,sy=v-b;
      const j=(b&127)*128,k=((b+1)&127)*128,left=a&127,right=(a+1)&127;
      const data=atlas[m]||atlas[m===15||m===16||m===17?3:m===19?2:4];
      return high+bounced+((data[j+left]*(1-sx)+data[j+right]*sx)*(1-sy)+(data[k+left]*(1-sx)+data[k+right]*sx)*sy);
    }
    function reflected(packed,x,y,z,cam){
      const entry=entries[packed>>2];if(entry.m!==14)return -1;
      if(cam.reflectionPass||!draw)return 0xa6ada8;
      const item=entry.item;
      if(!entry.capture){
        const view=mirrorView(item,cam);
        const size=Math.max(56,Math.min(256,Math.round((width||800)*item.w/Math.max(60,Math.hypot(cam.x-view.mx,cam.y-view.my,cam.z-view.mz))*.85)));
        const height=Math.max(1,Math.round(size*item.h/item.w));
        entry.capture={pixels:draw(instances,view,size,height,mode),size,height,flip:view.flip};
      }
      const map=entry.capture;
      let u=(entry.c*(x-entry.x)+entry.s*(y-entry.y))/item.w;
      if(map.flip)u=1-u;
      const v=1-(z-entry.z)/item.h;
      const ix=Math.min(map.size-1,Math.max(0,Math.floor(u*map.size))),iy=Math.min(map.height-1,Math.max(0,Math.floor(v*map.height)));
      const n=(iy*map.size+ix)*4,buf=map.pixels;
      return (Math.min(255,Math.round(buf[n]*.961+3))<<16)|(Math.min(255,Math.round(buf[n+1]*.979+3))<<8)|Math.min(255,Math.round(buf[n+2]*.971+3));
    }
    return {tag,detail,reflected};
  }
  return {paint,cpuFrame};
}
