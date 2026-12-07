function buildRichFurniture(g,item,scheme){
  const key=item.product||item.key;
  if(!["hemnesGreen","bestaWide","holmerud","poangGreen","morumGreen","lauters","oxbergOak","wallLedge"].includes(key))return false;
  const startFace=g.faces.length; const {w,d,h}=item, tau=2*Math.PI;
  const wood=2,textile=3,ceramic=4,metal=6,glass=13,rug=10,paint=12;
  function withMaterial(mat,draw){
    const at=g.faces.length;draw();
    for(let k=at;k<g.faces.length;k++)g.faces[k].richMaterial=mat;
  }
  const box=(x,y,z,a,b,c,color,mat=wood,r=0)=>withMaterial(mat,()=>g.box(x,y,z,a,b,c,color,r));
  const polygon=(points,color,mat)=>withMaterial(mat,()=>g.face(points,color));
  const tube=(a,b,r,color,mat)=>withMaterial(mat,()=>g.rod(a,b,r,color));
  function profile(cx,cy,base,outline,color,mat,n=22){
    const ring=(z,r)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(tau*i/n),cy+r*Math.sin(tau*i/n),base+z]);
    let last=ring(...outline[0]);polygon(last.slice().reverse(),color,mat);
    for(const [z,r] of outline.slice(1)){const next=ring(z,r);for(let i=0;i<n;i++){const j=(i+1)%n;polygon([last[i],last[j],next[j],next[i]],color,mat)}last=next}
    return last;
  }
  function vase(x,y,z,height,r,color){
    const outline=[[0,.4],[.08,.56],[.29,.95],[.51,1],[.69,.86],[.86,.47],[.96,.42],[1,.49],[1,.36],[.91,.33]];
    const lip=profile(x,y,z,outline.map(([k,s])=>[k*height,s*r]),color,ceramic,16);
    polygon(lip,"#574c39",ceramic);
  }
  function plates(x,y,z,n,r){
    for(let i=0;i<n;i++){const b=z+i*1.08;
      const top=profile(x,y,b,[[0,r*.55],[.3,r*.62],[1.2,r],[1.48,r],[1.45,r*.9],[.85,r*.66]],i%2?"#c5c7a9":"#dbd7bb",ceramic,16);
      polygon(top,"#d9d5bf",ceramic);
    }
  }
  function book(x,y,z,w,d,h,color){
    box(x+.12,y+.15,z+.12,w-.24,d-.5,h-.24,"#c8bda4",0);
    box(x,y,z,.16,d,h,color,0);box(x+w-.16,y,z,.16,d,h,color,0);
    box(x,y+d-.3,z,w,.3,h,color,0);
    box(x+.4,y+d-.006,z+h-2.8,w-.8,.03,.39,"#baa279",0);
  }
  function clasp(x,y,z){
    tube([x,y-1.9,z],[x,y-.7,z],.45,"#504e42",metal);
    withMaterial(metal,()=>g.ellipsoid(x,y-.64,z,.89,.60,.89,"#514d40"));
  }
  function displayCabinet(narrow){
    const side=narrow?"#977d5a":"#72806b",inside=narrow?"#8d7454":"#7d8876",lip=narrow?"#a38968":"#b29570";
    const base=narrow?6.8:7.7, doorBase=narrow?base+2:h*.385,board=1.65;
    for(const xx of [1.1,w-4.6])for(const yy of [1,d-5])box(xx,yy,0,3.5,3.65,base+1,side,paint);
    box(1,.65,base,w-2,1.1,h-base-1.7,inside,paint);
    if(!narrow)for(let ix=7;ix<w-4;ix+=7)box(ix,1.756,base,.10,.07,h-base-2,"#727e6e",paint);
    box(1.1,1,base,board,d-2,h-base-1.7,side,paint);box(w-2.75,1,base,board,d-2,h-base-1.7,side,paint);
    box(1.1,1,base,w-2.2,d-2.6,2,side,paint);
    box(.25,.2,h-3.15,w-.5,d-.3,1.4,lip,wood);
    box(0,0,h-1.95,w,d,1.95,lip,wood,.35);
    const shelves=narrow?5:4, step=(h-4.1-doorBase)/shelves;
    const c=["#465948","#a06b4e","#ccae7d","#35616b","#867b78","#b08d64"];
    for(let i=0;i<shelves;i++){
      const zz=doorBase+i*step;
      box(2.75,2,zz,w-5.5,d-6.3,board,inside,paint);
      if(i===0||i===2){
        if(!narrow)plates(w*.27,d*.48,zz+board,i===0?4:3,Math.min(11,d*.29));
        vase(w*(narrow?.52:.72),d*.5,zz+board,Math.min(i===2?20:15,step-3),narrow?6.2:7.1,i===2?"#a36043":"#537c76");
      }else{
        let x=4.5;
        for(let k=0;k<(narrow?4:7);k++){
          const bw=2.55+(k%3)*.63,depth=Math.min(d-8,15+(k%4));if(x+bw>w-5)break;
          book(x,d-5.3-depth,zz+board,bw,depth,Math.min(step-3,15+(k*7+i)%10),c[(k+i)%c.length]);x+=bw+.29;
        }
        if(!narrow)plates(w*.72,d*.49,zz+board,3,9);
      }
    }
    const doors=narrow?1:2,doorWidth=(w-5.8)/doors,fr=narrow?3.35:3.75,fy=d-3.1,faceY=d-2;
    for(let j=0;j<doors;j++){
      const x=2.9+j*doorWidth,pw=doorWidth-.32,bot=doorBase+.36,top=h-3.45;
      box(x,fy,bot,fr,1.57,top-bot,side,paint);box(x+pw-fr,fy,bot,fr,1.57,top-bot,side,paint);
      for(let z of [bot,top-fr])box(x+fr,fy,z,pw-2*fr,1.57,fr,side,paint);
      const panelHeight=narrow?(top-bot)*.47:0;if(narrow)box(x+fr,fy+.15,bot+fr,pw-2*fr,1.28,panelHeight,lip,wood);
      polygon([[x+fr,faceY,bot+fr+panelHeight],[x+pw-fr,faceY,bot+fr+panelHeight],[x+pw-fr,faceY,top-fr],[x+fr,faceY,top-fr]],"#bfd1cb",glass);
      const edge="#a1a895";box(x+fr-.24,fy+.5,bot+fr,.24,.57,top-bot-2*fr,edge,7);
      clasp(x+(j===0?pw-fr*.48:fr*.48),d,bot+(top-bot)*.16);
    }
    if(!narrow){
      const start=base+2.8,usable=doorBase-start-.7;
      for(let i=0;i<3;i++){const z=start+usable*i/3,dh=usable/3-.5;
        box(3.1,2.15,z,w-6.2,d-4.1,dh,side,paint,.32);
        box(5.1,d-2.15,z+2,w-10.2,.27,dh-4,"#74826c",paint);
        for(const x of [w*.29,w*.71])clasp(x,d,z+dh*.55);
      }
    }
  }
  function tvBench(){
    const shell="#dddcd5",front="#866a53",bottom=1.8;
    box(2,2,0,w-4,d-5,bottom,"#aea79a",0);
    box(0,0,bottom,w,d-2,h-bottom,shell,0);
    box(.45,d-2.1,bottom+.65,w-.9,.7,h-bottom-1.4,"#4e493e",0);
    for(let i=0;i<3;i++)box(.35+i*w/3,d-1.74,bottom+.48,w/3-.69,1.74,h-bottom-1.20,front,wood,.32);
    // Cable access is let into the rear edge of the top.
    box(w*.5-6,.2,h-.06,12,1.15,.06,"#67665e",0);
  }
  function sideTable(){
    const oak="#bc9b74",t=2.25;
    // The interlocking boards project beyond the uprights to create open end shelves.
    box(0,0,h-t,w,d,t,oak);box(0,0,7,w,d,t,oak);
    box(w*.19,0,0,t,d,h-t,oak);box(w*.79-t,0,0,t,d,h-t,oak);
    box(w*.19+t,.05,h*.52,w*.60-2*t,d-.1,t,oak);
    box(w*.48,d*.12,7+t,t,d*.76,h*.52-7-t,oak);
  }
  function lamp(){
    const cx=w*.5,cy=d*.5,sx=18.5,shade=25.5,neck=h-shade+2,ash="#c5a981";
    for(let i=0;i<3;i++){
      const a=-Math.PI/2+i*tau/3,dx=Math.cos(a),dy=Math.sin(a),start=[cx+(w*.5-1.8)*dx,cy+(d*.5-1.8)*dy,0],end=[cx+dx*3.1,cy+dy*3.1,neck-6];
      const lateral=[-dy*1.55,dx*1.55],radial=[dx*1.12,dy*1.12];
      const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[p[0]+u*lateral[0]+v*radial[0],p[1]+u*lateral[1]+v*radial[1],p[2]]);
      const a0=ring(start),a1=ring(end);for(let j=0;j<4;j++)polygon([a0[j],a0[(j+1)%4],a1[(j+1)%4],a1[j]],ash,wood);
    }
    profile(cx,cy,neck-20,[[0,4.7],[1.4,4.7],[1.6,2.2],[17,2.1]],ash,wood,18);
    profile(cx,cy,h-shade,[[0,sx-.28],[.28,sx],[shade-.28,sx],[shade,sx-.28],[shade,sx-.57],[shade-.55,sx-.57]],"#ece6d8",textile,36);
    const z=h-shade;for(let i=0;i<3;i++){const a=i*tau/3;tube([cx,cy,z+6],[cx+(sx-.75)*Math.cos(a),cy+(sx-.75)*Math.sin(a),z+1],.2,"#868278",metal)}
    withMaterial(9,()=>g.ellipsoid(cx,cy,z+9,3.0,3.0,4.6,"#fff3d7"));
  }
  function flatweave(){
    // The binding wraps all four sides. Jacquard grain is evaluated in centimetres by the shader.
    box(0,0,0,w,d,h-.012,"#585f43",rug);
    const top=h,edge=1.35;
    for(const x of [0,w-edge])polygon([[x,0,top],[x+edge,0,top],[x+edge,d,top],[x,d,top]],"#49523f",rug);
    for(const y of [0,d-edge])polygon([[edge,y,top],[w-edge,y,top],[w-edge,y+edge,top],[edge,y+edge,top]],"#505943",rug);
  }

  function wallLedge(){
    const boardH=5, top=boardH;
    box(0,0,0,w,d,boardH,"#c8bca6",wood,.36);
    // A group of books at two heights, with a small adjacent stack.
    let x=5;
    const covers=["#465948","#ac765a","#c8b58f","#3e6671","#a2987a","#635851"];
    for(let j=0;j<6;j++){
      const width=[3.6,4.4,2.8,3.9,3.4,4.6][j],depth=[15.3,17.2,16.1,16.8,14.7,17.4][j];
      book(x,3+(j%2)*.5,top,width,depth,[22.5,25.1,20.5,24.2,18.6,23.5][j],covers[j]);x+=width+.17;
    }
    function flatBook(x,y,z,bw,bd,bh,col){
      box(x,y,z,bw,bd,.15,col,0);box(x+.22,y+.25,z+.15,bw-.4,bd-.4,bh-.30,"#d8c7a6",0);
      box(x,y+bd-.3,z+.15,bw,.3,bh-.3,col,0);box(x,y,z+bh-.15,bw,bd,.15,col,0);
    }
    flatBook(35.4,3.9,top,24,17,1.95,"#396466");flatBook(36.8,4.45,top+1.95,22.4,15.9,1.70,"#bd8c5b");
    // Blue glaze and an ochre-painted band around a hollow ceramic bowl.
    const bowlZ=top+3.65,bx=47,by=12.4;
    const shell=[[0,3.1],[.65,3.6],[1.4,4.8],[2.6,6.8],[4,8.0],[4.7,8.3],[5.0,8.2],[5.0,7.65],[4.4,7.50],[3,6.4],[1.9,4.45],[1.5,2.9]];
    const basin=profile(bx,by,bowlZ,shell,"#426766",ceramic,24);polygon(basin,"#537e75",ceramic);
    profile(bx,by,bowlZ,[[3.36,7.50],[3.70,7.84]],"#c28f48",ceramic,24);
    // A small existing folded-leaf plant in a warm ceramic pot. Stems spill over the front edge.
    const potX=85,potY=17.2,ochre="#a96e4e";
    const rim=profile(potX,potY,top,[[0,4.8],[1,5.2],[9.3,6.65],[10,6.98],[10.8,7.12],[11.15,7.02],[11.15,6.43],[10.64,6.37]],ochre,ceramic,24);
    polygon(rim,"#50483b",0);
    function leaf(stem,az,L,B,up,col){
      const c=Math.cos(az),s=Math.sin(az);
      const at=(u,v,lift)=>[stem[0]+u*L*c-v*B*s,stem[1]+u*L*s+v*B*c,stem[2]+up*u-.29*L*u*u+lift];
      const base=at(0,0,0),tip=at(1,0,0),mid=at(.48,0,.65),wing1=at(.29,.59,.17),wing2=at(.59,.46,.12),wing3=at(.29,-.59,-.11),wing4=at(.59,-.46,-.04);
      polygon([base,wing1,mid],col,5);polygon([wing1,wing2,mid],col,5);polygon([wing2,tip,mid],col,5);
      polygon([base,mid,wing3],col,5);polygon([mid,wing4,wing3],col,5);polygon([mid,tip,wing4],col,5);
    }
    const sprigs=["#536e46","#71864f","#5c7749","#7d9056","#465f40"];
    for(let j=0;j<8;j++){
      const a=j*2.40+.23,stem0=[potX,potY,top+10.7],elbow=[potX+3.2*Math.cos(a),potY+3.2*Math.sin(a),top+13+j%4],tip=[potX+(4.8+j%3)*Math.cos(a),potY+(4.8+j%3)*Math.sin(a),top+15+j%5];
      tube(stem0,elbow,.19,"#6c7751",5);tube(elbow,tip,.15,"#748257",5);
      leaf(tip,a,5.7+j%3,4.2,2-j%2,sprigs[j%5]);leaf(elbow,a+.94,4.1,3.0,3,sprigs[(j+2)%5]);
    }
    for(let j=0;j<3;j++){
      const root=[potX+j*1.8,potY+.3,top+10.65],lip=[potX+1.5+j*2.0,d+.7,top+5.8-j*.52],hang=14+j*3.0;
      tube(root,lip,.21,"#6c784e",5);let last=lip;
      for(let k=1;k<=6;k++){
        const t=k/6,point=[lip[0]+.7*Math.sin(t*4+j)+j*.85*t,lip[1]+1.4*Math.sin(t*2.7),lip[2]-hang*t];
        tube(last,point,.16,"#627047",5);
        leaf(point,(j+k)%2?.39:2.86,4.1+.52*j,3.10,-1.4,sprigs[(j+k)%5]);last=point;
      }
    }
  }
  function poang(){
    const timber="#70543e",fabric="#505c48",stitch="#454f41";
    const sidePath=[[.92,.018],[.46,.018],[.22,.015],[.17,.04],[.14,.10],[.14,.22],[.15,.36],[.16,.47],[.18,.51],[.24,.535],[.45,.55],[.72,.60]];
    function ribbon(xLo,width,path,thick){
      let prev;
      for(let j=0;j<path.length;j++){
        const v=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)],dy=(b[0]-a[0])*d,dz=(b[1]-a[1])*h,len=Math.hypot(dy,dz)||1;
        const rr=thick*.5,Y=v[0]*d,Z=v[1]*h,u=-dz/len*rr,q=dy/len*rr;
        const ring=[[xLo,Y+u,Z+q],[xLo+width,Y+u,Z+q],[xLo+width,Y-u,Z-q],[xLo,Y-u,Z-q]];
        if(prev){for(let k=0;k<4;k++)polygon([prev[k],prev[(k+1)%4],ring[(k+1)%4],ring[k]],timber,wood)}else polygon(ring.slice().reverse(),timber,wood);
        prev=ring;
      }
      polygon(prev,timber,wood);
    }
    for(const x of [0,w-4.4]){
      ribbon(x,4.4,sidePath,2.8);
      ribbon(x+1,2.4,[[.155,.39],[.24,.38],[.46,.33],[.58,.32],[.64,.34],[.73,.48],[.81,.68],[.94,.955]],2.9);
    }
    for(const [y,z] of [[.26,.37],[.57,.31],[.9,.84]])box(3.6,y*d-1.4,z*h,w-7.2,3,2.6,timber);
    const seatProfile=[[.055,.397],[.10,.428],[.22,.432],[.43,.395],[.575,.365],[.614,.39],[.685,.52],[.75,.68],[.82,.835],[.88,.946],[.94,.976],[.966,.95]];
    const widths=[.00,.035,.11,.24,.5,.76,.89,.965,1];
    let prev,prevBack;
    for(let i=0;i<seatProfile.length;i++){
      const [y,z]=seatProfile[i],edge=i===0||i===seatProfile.length-1;
      const front=widths.map(u=>{const crown=Math.sin(Math.PI*u)**.56*(edge?.45:1),bend=i<5?.22:.94;return [4.6+(w-9.2)*u,y*d-2.8*crown*bend,z*h+3*crown*(1-bend)]});
      const back=front.map(p=>[p[0],p[1]+(i<5?.8:3.5),p[2]-(i<5?3.5:1.4)]);
      if(i){for(let j=1;j<widths.length;j++){polygon([prev[j-1],front[j-1],front[j],prev[j]],fabric,textile);polygon([prevBack[j],back[j],back[j-1],prevBack[j-1]],fabric,textile)}
        for(const j of [0,widths.length-1])polygon([prev[j],prevBack[j],back[j],front[j]],stitch,textile);
      }
      if(edge)for(let j=1;j<widths.length;j++)polygon([front[j-1],front[j],back[j],back[j-1]],fabric,textile);
      prev=front;prevBack=back;
    }
    // Stitched channels and separately padded headrest follow the reclined surface.
    for(const j of [3,6,7]){const [y,z]=seatProfile[j];tube([5.8,y*d-2.7,z*h+.15],[w-5.8,y*d-2.7,z*h+.15],.16,stitch,textile)}
    withMaterial(textile,()=>g.ellipsoid(w*.5,d*.866,h*.901,(w-10)*.48,4.4,6.6,"#596550"));
  }
  switch(key){
    case "hemnesGreen": displayCabinet(false);break;
    case "oxbergOak": displayCabinet(true);break;
    case "bestaWide": tvBench();break;
    case "holmerud": sideTable();break;
    case "lauters": lamp();break;
    case "morumGreen": flatweave();break;
    case "wallLedge": wallLedge();break;
    case "poangGreen": poang();break;
  }
  if(key==="poangGreen"){
    // Normalize the curled feet and crown to the catalogue envelope.
    const faces=g.faces.slice(startFace),points=new Set(faces.flatMap(f=>[f.a,f.b,f.d]));
    let y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const p of points){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])}
    const sy=d/(y1-y0),sz=h/(z1-z0);
    for(const p of points){p[1]=(p[1]-y0)*sy;p[2]=(p[2]-z0)*sz}
    for(const f of faces){const nx=f.n[0],ny=f.n[1]/sy,nz=f.n[2]/sz,len=Math.hypot(nx,ny,nz);f.n=[nx/len,ny/len,nz/len]}
  }
  return true;
}

function buildRichGreen(g,item){
  const key=item.product||item.key;
  if(!["vineClimb","vineHang","vineDrape"].includes(key)) return false;
  const w=item.w,d=item.d,h=item.h,tau=Math.PI*2;
  let seed=key==="vineClimb"?41010:key==="vineHang"?843:613;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const shades=["#284a2d","#385b36","#496b37","#496837","#6b803f","#748745","#526d36","#385c32"];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const limit=p=>{const side=key==="vineDrape"?clamp((41-p[0])/8,0,1):0;return [clamp(p[0],.2,w-.2),clamp(p[1],.2+12.4*side,d-.2),clamp(p[2],.08,h-.08)]};
  const towards=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const norm=v=>{const m=Math.hypot(...v)||1;return v.map(q=>q/m)};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function shoot(points,r,color){
    // A continuous stem with pentagonal cross-section, including its changing direction.
    let prev;
    for(let i=0;i<points.length;i++){
      const p=limit(points[i]),a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const T=norm(b.map((q,j)=>q-a[j])),A=norm(cross(Math.abs(T[0])<.84?[1,0,0]:[0,1,0],T)),B=cross(T,A);
      const ring=Array.from({length:5},(_,n)=>limit(p.map((q,j)=>q+r*(Math.cos(n*tau/5)*A[j]+Math.sin(n*tau/5)*B[j]))));
      if(prev)for(let n=0;n<5;n++)g.face([prev[n],prev[(n+1)%5],ring[(n+1)%5],ring[n]],color);
      prev=ring;
    }
  }
  function leaf(p,yaw,length,drop,twist){
    // A cordate leaf has two basal lobes, a deep midrib, asymmetric margins and a long fine tip.
    const c=Math.cos(yaw),s=Math.sin(yaw),v=norm([c,s,-drop]);
    const crosswise=norm([-s,c,twist]),up=norm(cross(v,crosswise));
    const map=(a,b,height)=>limit(p.map((q,i)=>q+length*(v[i]*a+crosswise[i]*b+up[i]*height)));
    const base=map(.025,0,.035),spine=map(.43,.005,.13),tip=map(1,.025,-.09);
    const left=[map(-.10,-.19,.068),map(.02,-.34,.057),map(.27,-.37,.038),map(.55,-.276,-.008),map(.76,-.145,-.029)];
    const right=[map(-.095,.17,.073),map(.018,.304,.079),map(.28,.345,.049),map(.59,.251,.016),map(.81,.115,-.04)];
    const green=shades[Math.floor(rand()*shades.length)], midSeg=map(.72,.014,.047);
    for(const edge of [left,right]){
      g.face([base,edge[0],edge[1],spine],green);g.face([spine,edge[1],edge[2]],green);
      g.face([spine,edge[2],edge[3],midSeg],green);g.face([midSeg,edge[3],edge[4],tip],green);
      g.face([midSeg,tip,spine],green);
    }
    // Slivers follow the folds so the yellow variegation breaks into different patches on each blade.
    const vein="#879853",gold=rand()>.52?"#9da759":"#acb264";
    const i=rand()>.5?1:0,side=i?right:left;
    g.face([towards(spine,base,.83),towards(spine,side[2],.028),towards(midSeg,tip,.45)],vein);
    if(rand()>.37){
      const sidePos=.65+rand()*.22;
      g.face([towards(spine,side[1],.26),towards(spine,side[1],sidePos),towards(spine,side[2],.5),towards(spine,side[2],.21)],gold);
      if(rand()>.48)g.face([towards(midSeg,side[3],.42),towards(midSeg,side[3],.83),towards(midSeg,side[4],.72)],gold);
    }
  }
  function leafyVine(points,startSize,endSize,spacing,mode,phase){
    shoot(points,.19+rand()*.08,"#667842");
    let carry=spacing*.4,idx=0;
    for(let j=0;j<points.length-1;j++){
      const a=points[j],b=points[j+1],distance=Math.hypot(...b.map((n,i)=>n-a[i]));
      if(distance<.001)continue;
      while(carry<distance){
        const t=(j+carry/distance)/(points.length-1),q=towards(a,b,carry/distance);
        const direction=mode==="climb"?phase+t*4+idx*2.38:phase+(idx%2?1:-1)*(.6+rand()*.75);
        const size=(startSize+(endSize-startSize)*t)*(.86+rand()*.25);
        const stalk=limit([q[0]+Math.cos(direction)*size*.28,q[1]+Math.sin(direction)*size*.28,q[2]+size*.14]);
        shoot([q,stalk],.14,"#6f7f44");
        leaf(stalk,direction,size,.45+rand()*.85,(rand()-.5)*1.05);
        carry+=spacing*(.86+rand()*.29);idx++;
      }
      carry-=distance;
    }
  }
  function pot(cx,cy,z,r,high,woven){
    const bands=woven?13:5,sides=24;
    const ring=(level,rad)=>Array.from({length:sides},(_,n)=>limit([cx+rad*Math.cos(tau*n/sides),cy+rad*Math.sin(tau*n/sides),z+level]));
    let old=ring(0,r*.72);
    for(let i=1;i<=bands;i++){
      const t=i/bands,rad=r*(.72+.28*Math.sin(t*1.55)),cur=ring(high*t,rad);
      for(let n=0;n<sides;n++){
        const j=(n+1)%sides,col=woven?["#a8875a","#b99a6b","#ac8a61","#c4a777"][(i+(n>>1))%4]:i===bands?"#424037":"#3c3e34";
        g.face([old[n],old[j],cur[j],cur[n]],col);
      }
      old=cur;
    }
    g.cylinder(cx,cy,z+high-.33,r*.95,r*.95,.28,"#493c2c",24);
    if(woven){
      // Broad interlaced rushes and a bound upper rim.
      for(let j=0;j<20;j++){
        const phase=tau*j/20,p=[];
        for(let n=0;n<=8;n++){const t=n/8,a=phase+Math.sin(t*14)*.015,rr=r*(.72+.28*Math.sin(t*1.55))+.055;
          p.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a),z+high*t])}
        shoot(p,.09,"#a58661");
      }
      g.cylinder(cx,cy,z+high-.75,r+.12,r+.12,.32,"#a98b63",24);
      g.cylinder(cx,cy,z+high-.41,r,r,.24,"#bda076",24);
      g.cylinder(cx,cy,z+high-.13,r*.89,r*.89,.16,"#44392c",24);
    }
  }
  function crown(cx,cy,z,r,quantity){
    for(let i=0;i<quantity;i++){
      const a=i*2.39996+rand()*.24,scale=.46+.48*rand();
      const q=[cx+Math.cos(a)*r*.36,cy+Math.sin(a)*r*.36,z+.3];
      const attach=limit([cx+Math.cos(a)*r*scale,cy+Math.sin(a)*r*scale,z+2.3+rand()*3.8]);
      shoot([q,attach],.17,"#68804c"); leaf(attach,a,5.6+rand()*3.5,.40+rand()*.72,(rand()-.5)*.7);
    }
  }
  if(key==="vineClimb"){
    const cx=w*.49,cy=d*.48;pot(cx,cy,0,11.5,21,true);
    g.cylinder(cx,cy,20.7,2.1,2.1,77.6,"#826447",11);
    const coil=[];
    for(let j=0;j<75;j++){const t=j/74,a=t*tau*8;coil.push([cx+2.14*Math.cos(a),cy+2.14*Math.sin(a),21+76*t]);}
    shoot(coil,.11,"#a88a5a");
    for(let i=0;i<5;i++){
      const phase=i*tau/5,a0=phase+.1,height=(i===0?77:54+19*rand()),points=[];
      for(let n=0;n<=16;n++){const t=n/16,a=a0+t*3.75,rad=2.3+Math.sin(t*Math.PI)*3.8;
        points.push([cx+rad*Math.cos(a),cy+rad*Math.sin(a),21+t*height]);}
      leafyVine(points,12,6.6,5.9,"climb",phase);
    }crown(cx,cy,21,10,13);
  }else if(key==="vineHang"){
    const cx=w/2,cy=d*.48,z=56;pot(cx,cy,z,8.5,14,false);
    g.cylinder(cx,cy,h-.49,1.85,1.85,.47,"#b7a17c",16);
    shoot([[cx,cy,h-.4],[cx,cy,h-2.4],[cx+.72,cy,h-3.1],[cx+1.05,cy,h-2.55]],.18,"#846f53");
    for(let j=0;j<3;j++){const a=tau*j/3+.5;shoot([[cx+8*Math.cos(a),cy+8*Math.sin(a),z+13.6],[cx+Math.cos(a)*4,cy+Math.sin(a)*4,94],[cx,cy,h-2.8]],.27,"#444738");}
    for(let i=0;i<8;i++){
      const a=i*2.39996,rad=9+rand()*4,depth=i===0?66:35+rand()*27,points=[];
      for(let n=0;n<=14;n++){const t=n/14,sweep=Math.min(1,4.6*t),angle=a+.22*Math.sin(t*6+i);
        points.push([cx+Math.cos(angle)*rad*sweep,cy+Math.sin(angle)*rad*sweep,z+13+.8*Math.sin(t*tau)+8*Math.sin(t*Math.PI*1.35)-depth*t]);}
      leafyVine(points,9.4,5.8,6.8,"hang",a);
    }crown(cx,cy,z+14,9,16);
  }else{
    const cx=47,cy=13,z=72;pot(cx,cy,z,11.5,21,true);
    for(let i=0;i<7;i++){
      const r=rand(),offset=(i-3)*2.4,depth=i===0?91:42+rand()*40;
      const endX=5+rand()*18,points=[];
      for(let n=0;n<=20;n++){const t=n/20,lead=Math.min(1,t/.31),drop=Math.max(0,(t-.31)/.69);
        points.push([cx-(cx-endX)*Math.sin(lead*Math.PI/2)+Math.sin(drop*7+i)*2.3*drop,cy+offset*.73*lead+(Math.sin(t*5+r*3)*2.2+8.8)*lead,z+20+3*Math.sin(lead*Math.PI)-depth*Math.pow(drop,.82)]);
      }
      leafyVine(points,8.1,5.4,7.8,"hang",Math.PI+offset*.16);
    }crown(cx,cy,z+20.8,8.5,12);
  }
  return true;
}

function richAndalusiPrint(index){
  const out=[],paper="#f0e6d4",ink="#294d49",olive="#687044",indigo="#365979",teal="#538480",clay="#ab5c42",honey="#d3a15b",milk="#f3e7c9";
  const polygon=(points,color,layer=0)=>out.push({points,color,layer});
  const rect=(x,y,w,h,color,layer)=>polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],color,layer);
  const polar=(cx,cy,r,t)=>[cx+r*Math.cos(t),cy+r*Math.sin(t)];
  function disc(cx,cy,rx,ry,color,l,n=36){polygon(Array.from({length:n},(_,i)=>[cx+rx*Math.cos(i*2*Math.PI/n),cy+ry*Math.sin(i*2*Math.PI/n)]),color,l)}
  function line(a,b,width,color,l){const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,nx=dy/m*width*.5,ny=-dx/m*width*.5;polygon([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],color,l)}
  function lozenge(cx,cy,rx,ry,color,l){polygon([[cx-rx,cy],[cx,cy-ry],[cx+rx,cy],[cx,cy+ry]],color,l)}
  function star(cx,cy,r,color,l){
    let a=polar(cx,cy,r,-Math.PI/2);
    for(let i=1;i<=16;i++){const b=polar(cx,cy,i%2?r*.713:r,-Math.PI/2+i*Math.PI/8);polygon([[cx,cy],a,b],color,l);a=b;}
  }
  rect(0,0,500,700,paper,0);
  if(index===0){
    // Repeating eight-point rosettes and pentagonal ties within a narrow interlaced border.
    rect(49,61,402,578,ink,1);rect(54,66,392,568,milk,2);rect(60,72,380,556,olive,3);
    rect(66,78,368,544,paper,4);rect(72,84,356,532,"#b6aa8a",5);
    const tile=88;
    for(let row=0;row<6;row++)for(let col=0;col<4;col++){
      const x=74+col*tile,y=86+row*tile,cx=x+44,cy=y+44;
      const main=([teal,indigo,olive,ink])[(row+col*3)%4];
      rect(x+.8,y+.8,86.4,86.4,"#e3d9b8",6);
      for(let k=0;k<4;k++){
        const turn=k*Math.PI/2,place=(px,py)=>[cx+px*Math.cos(turn)-py*Math.sin(turn),cy+px*Math.sin(turn)+py*Math.cos(turn)];
        polygon([place(-13,-44),place(13,-44),place(10,-34),place(0,-29),place(-10,-34)],(col+row)%2?olive:teal,7);
        polygon([place(-43,-43),place(-24,-43),place(-30,-31),place(-43,-24)],(col+row)%3===0?honey:indigo,7);
        polygon([place(-24,-42),place(-17,-43),place(-17,-34),place(-24,-27),place(-29,-29)],main,7);
      }
      star(cx,cy,36.3,ink,8);star(cx,cy,34.1,milk,9);star(cx,cy,31.3,main,10);
      const petal=row%2?honey:milk;
      for(let k=0;k<8;k++){const t=k*Math.PI/4,a=polar(cx,cy,12,t),b=polar(cx,cy,21.7,t+.137),c=polar(cx,cy,29.1,t),d=polar(cx,cy,21.7,t-.137);polygon([a,b,c,d],petal,11)}
      star(cx,cy,7.5,clay,11);
    }
  }else{
    // A layered horseshoe arch frames an olive branch; all positions are print-space millimetres.
    rect(53,61,394,578,"#c78860",1);rect(61,69,378,562,clay,2);
    function arch(cx,top,r,baseY,color,l){
      const center=top+r, footY=center+r*.59,footW=r*Math.sqrt(1-.59*.59);
      const angle0=Math.PI-Math.asin(.59),end=2*Math.PI+Math.asin(.59);
      const points=Array.from({length:49},(_,i)=>polar(cx,center,r,angle0+(end-angle0)*i/48));
      polygon(points,color,l);rect(cx-footW,footY-.6,footW*2,baseY-footY+.6,color,l);
    }
    arch(250,93,155,597,"#784d3a",3);arch(250,104,144,597,honey,4);
    arch(250,114,134,597,milk,5);arch(250,122,126,597,"#d9cda9",6);
    disc(281,236,37,37,"#d7a258",7,42);
    const branch=[[188,576],[194,526],[218,478],[226,427],[251,380],[262,337],[274,307],[292,285]];
    for(let i=1;i<branch.length;i++)line(branch[i-1],branch[i],4.4-(i-1)*.38,"#4e5737",8);
    const shoots=[
      [[200,515],[176,483],[157,464]],[[213,489],[245,475],[277,455]],
      [[222,454],[199,430],[181,396]],[[225,430],[254,415],[287,390]],
      [[242,396],[219,372],[210,344]],[[254,368],[281,352],[304,337]],
      [[261,340],[243,316],[234,297]],[[273,310],[291,302],[312,290]],
      [[189,553],[168,546],[150,525]]
    ];
    function leaf(x,y,dx,dy,width,color,l){
      const len=Math.hypot(dx,dy),nx=-dy/len*width,ny=dx/len*width;
      const pts=[[x,y],[x+dx*.29+nx*.78,y+dy*.29+ny*.78],[x+dx*.59+nx,y+dy*.59+ny],[x+dx,y+dy],[x+dx*.65-nx*.68,y+dy*.65-ny*.68],[x+dx*.27-nx*.63,y+dy*.27-ny*.63]];
      polygon(pts,color,l);line([x+dx*.14,y+dy*.14],[x+dx*.86,y+dy*.86],.85,"#b1ad7d",l+1);
    }
    shoots.forEach((s,j)=>{
      line(s[0],s[1],2.1,"#626747",9);line(s[1],s[2],1.4,"#626747",9);
      const inward=s[2][0]>s[0][0]?1:-1,colors=[olive,"#829069","#536c54","#858350"];
      leaf(s[1][0],s[1][1],inward*27,-11,6.1,colors[j%4],10);
      leaf(s[2][0],s[2][1],inward*11,-29,6.8,colors[(j+1)%4],10);
      leaf(s[1][0],s[1][1],-inward*6,-30,5.8,colors[(j+2)%4],10);
      if(j%2===0){disc(s[1][0]+inward*4,s[1][1]+5,4,6,"#373c39",12,12);disc(s[1][0]+inward*8,s[1][1]+8,3.7,5.3,"#54523c",12,12)}
    });
    rect(61,598,378,29,ink,12);
    for(let i=0;i<14;i++){const cx=74.5+i*27;lozenge(cx,612.5,12.4,11.4,i%2?honey:teal,13);lozenge(cx,612.5,4.9,5.6,milk,14)}
  }
  return out;
}
function buildRichArt(g,item){
  if((item.product||item.key)!=="azulejoDuo")return false;
  for(let panel=0;panel<2;panel++){
    const ox=panel*62;
    g.box(ox+.3,.2,.35,51.4,1,71.3,"#847457");
    for(const x of [0,51])g.box(ox+x,0,0,1,3,72,"#b28b61",.1);
    for(const z of [0,71])g.box(ox+1,0,z,50,3,1,"#bb986d",.1);
    for(const p of richAndalusiPrint(panel)){
      const y=2.25+.042*p.layer;
      g.face(p.points.map(([px,py])=>[ox+1+px/10,y,71-py/10]),p.color);
    }
  }
  return true;
}

function buildRichAccent(g,item){
 const key=item.product,w=item.w,d=item.d,h=item.h;
 const mat=(n,work)=>{const a=g.faces.length;work();for(let j=a;j<g.faces.length;j++)g.faces[j].richMaterial=n};
 if(key==="walnutMirror"){
   const N=64,point=(t,rad,y)=>[w/2+rad*Math.cos(t),y,h/2+rad*Math.sin(t)];
   for(let j=0;j<N;j++){
     const a=j*2*Math.PI/N,b=(j+1)*2*Math.PI/N;
     const lip=t=>3.1+6.9*(1-Math.sin(t))*.5;
     mat(2,()=>{g.face([point(a,40,.05),point(b,40,.05),point(b,40,lip(b)),point(a,40,lip(a))],"#75523c");g.face([point(a,40,lip(a)),point(b,40,lip(b)),point(b,38.25,lip(b)),point(a,38.25,lip(a))],"#b08764");g.face([point(a,38.25,1.25),point(b,38.25,1.25),point(b,38.25,lip(b)),point(a,38.25,lip(a))],"#91694a")});
     mat(14,()=>g.face([[40,1.24,40],point(a,38.3,1.24),point(b,38.3,1.24)],"#c1ceca"));
   }return true;
 }
 if(key==="ridstigRed"){
   mat(10,()=>{g.box(0,0,0,w,d,h,"#d7c7aa");
     const stripe=(x,y,a,b,c)=>g.face([[x,y,h+.01],[x+a,y,h+.01],[x+a,y+b,h+.01],[x,y+b,h+.01]],c);
     for(let x=3;x<w-2;x+=12){stripe(x,1.5,1.1,d-3,"#a74839");stripe(x+2.1,1.5,.5,d-3,"#ba6654")}
     for(const y of [3,6,d-7,d-3.8])stripe(1,y,w-2,.7,"#ac5344");
   });return true;
 }
 if(!key?.startsWith("pillow"))return false;
 const colors={pillowGold:["#d3a43d","#bd8e2e"],pillowBlue:["#839a9d","#697d80"],pillowGreen:["#3f6049","#38513c"]};
 const [fabric,seam]=colors[key]||colors.pillowGold;
 const N=28,M=8,edge=(v,ex)=>Math.sign(v)*Math.pow(Math.abs(v),ex);
 // Two crowned woven panels meet along a pinched perimeter and lean against the sofa.
 function point(a,u,side){
   const c=edge(Math.cos(a),.43),s=edge(Math.sin(a),.43);
   const x=w/2+w*.49*c*u,z=h/2+h*.49*s*u;
   const lean=d*(.36+.28*z/h),wrinkle=.032*Math.sin(7*a+u*6)*u**4;
   const puff=(1-u**2)**.66*(.97+.035*Math.cos(3*a));
   return [x,lean+side*d*(.31*puff+wrinkle),z]
 }
 mat(3,()=>{for(let side of [-1,1])for(let j=0;j<N;j++){
   const a=j*2*Math.PI/N,b=(j+1)*2*Math.PI/N;
   for(let m=0;m<M;m++)g.face([point(a,m/M,side),point(b,m/M,side),point(b,(m+1)/M,side),point(a,(m+1)/M,side)],fabric);
   g.rod(point(a,1,side),point(b,1,side),.16,seam)
 }});
 return true;
}

function buildApplePair(g,item){
 if(item.product!=="applePair")return false;
 for(const x of [0,50]){
   g.box(x,0,0,40,2,50,"#292c28");
   g.face([[x+1.5,2.02,1.6],[x+38.5,2.02,1.6],[x+38.5,2.02,48.4],[x+1.5,2.02,48.4]],"#e9e0cc");
 }
 function apple(x,z,r,col){
   const contour=[];
   for(let k=0;k<36;k++){const t=k*2*Math.PI/36,cs=Math.cos(t),sn=Math.sin(t);
     contour.push([x+r*cs*(.88+.12*sn),2.06,z+r*(sn*.88-.26*Math.max(sn,0)**11+.1*Math.cos(3*t+.9))]);
   }
   for(let k=0;k<36;k++)g.face([[x,2.06,z],contour[k],contour[(k+1)%36]],col);
   g.face([[x-.035*r,2.07,z+.54*r],[x+.055*r,2.07,z+.54*r],[x+.16*r,2.07,z+1.11*r],[x+.03*r,2.07,z+1.20*r]],"#5b493a");
   g.face([[x+.07*r,2.08,z+.91*r],[x+.39*r,2.08,z+1.15*r],[x+.69*r,2.08,z+1.20*r],[x+.49*r,2.08,z+.91*r]],"#566b50");
 }
 const pigment=["#b74d36","#dfad53","#7d8a48","#d78461","#9d4940","#819151"];
 for(let k=0;k<6;k++)apple(11+(k%2)*17,11+Math.floor(k/2)*13,5.9,pigment[k]);
 apple(70,24,15.2,"#899348");return true;
}
