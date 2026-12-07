function createSceneEngine(){ const realistic=createSalonRealRenderer(); let accelerated=false;
const meshes=new Map(), shapes=new Map(),PI=Math.PI,deg=PI/180;
function rgb(c){if(typeof c==="number")return c;if(shapes.has(c))return shapes.get(c);let v=String(c).replace("#","");if(v.length===3)v=v.split("").map(x=>x+x).join("");const q=parseInt(v,16);shapes.set(c,q);return q}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const m=Math.hypot(...v)||1;return v.map(e=>e/m)};
function geometry(){
 const faces=[];
 function face(p,c){if(!p||p.length<3)return;for(let i=1;i<p.length-1;i++){const a=p[0],b=p[i],d=p[i+1],n=cross(sub(b,a),sub(d,a));if(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])<.00001)continue;faces.push({a,b,d,n:unit(n),color:rgb(c)})}}
 function rings(list,color,caps=true){if(caps)face(list[0].slice().reverse(),color);for(let k=1;k<list.length;k++){const a=list[k-1],b=list[k];for(let j=0;j<a.length;j++){const q=(j+1)%a.length;face([a[j],a[q],b[q],b[j]],color)}}if(caps)face(list[list.length-1],color)}
 function box(x,y,z,w,d,h,color,r=0){if(!(w>0&&d>0&&h>0))return;r=Math.max(0,Math.min(r,w*.45,d*.45,h*.48));if(r<.3){const base=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];rings([base,base.map(p=>[p[0],p[1],z+h])],color);return}
 const R=(inset,zz)=>{const arc=Math.max(.03,r-inset);let p=[];for(const [ox,oy,start] of [[w-r,r,-90],[w-r,d-r,0],[r,d-r,90],[r,r,180]])for(let j=0;j<=3;j++){const t=(start+j*30)*deg;p.push([x+ox+arc*Math.cos(t),y+oy+arc*Math.sin(t),zz])}return p};
 rings([R(r*.8,z),R(r*.22,z+r*.26),R(0,z+r*.75),R(0,z+h-r*.75),R(r*.22,z+h-r*.26),R(r*.8,z+h)],color)}
 function cylinder(x,y,z,rx,ry,h,c,n=18){const ring=zz=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n),zz]);rings([ring(z),ring(z+h)],c)}
 function ellipsoid(x,y,z,rx,ry,rz,c){let list=[];for(let j=0;j<=7;j++){const a=-PI/2+PI*j/7;list.push(Array.from({length:14},(_,k)=>[x+rx*Math.cos(a)*Math.cos(k*PI/7),y+ry*Math.cos(a)*Math.sin(k*PI/7),z+rz*Math.sin(a)]))}rings(list,c,false)}
 function rod(a,b,r,c){const u=unit(sub(b,a)),v=unit(cross(u,Math.abs(u[2])>.8?[1,0,0]:[0,0,1])),w=cross(u,v);const ring=p=>Array.from({length:8},(_,i)=>p.map((e,k)=>e+r*(v[k]*Math.cos(i*PI/4)+w[k]*Math.sin(i*PI/4))));rings([ring(a),ring(b)],c)}
 return {faces,box,face,rod,ellipsoid,cylinder};
}
function get(key,build){if(!meshes.has(key)){const g=geometry();build(g);meshes.set(key,g.faces)}return meshes.get(key)}
function part(item,scheme){const local=[item.product||item.id,item.k,item.w,item.d,item.h,item.existing?item.id:""].join(":");
 return {item,faces:get(local,g=>item.id===ENTRY_SHELF.id?buildEntryShelf3D(g):buildFurniture3D(g,item,scheme))}}
const room=(raised=false)=>get(raised?"roomDiora":"room",g=>buildRoom3D(g,raised?2:0));
function shadowMap(instances){
 const w=420,h=255,step=2.55,left=-84,top=-78,field=new Float32Array(w*h);field.fill(-9999);
 for(const {item:i,faces} of instances){
 if(!i)continue;const r=(i.r||0)*Math.PI/180,c=Math.round(Math.cos(r)),s=Math.round(Math.sin(r));
 const ox=i.x-Math.min(0,c*i.w)-Math.min(0,-s*i.d),oy=i.y-Math.min(0,s*i.w)-Math.min(0,c*i.d),oz=i.z||0,cache=new Map();
 const point=v=>{let q=cache.get(v);if(q)return q;const z=v[2]+oz;q=[(ox+v[0]*c-v[1]*s+.39*z-left)/step,(oy+v[0]*s+v[1]*c+.17*z-top)/step,z];cache.set(v,q);return q};
 for(const tr of faces){if(tr.richMaterial===13)continue;const a=point(tr.a),b=point(tr.b),d=point(tr.d),ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=d[0],cy=d[1],det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(det)<.002)continue;
 const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));const dsx=(cy-ay)/det,dsy=(ax-cx)/det,dtx=(ay-by)/det,dty=(bx-ax)/det;
 for(let y=y0;y<=y1;y++){let u=(x0+.5-ax)*dsx+(y+.5-ay)*dsy,v=(x0+.5-ax)*dtx+(y+.5-ay)*dty;for(let x=x0,j=y*w+x0;x<=x1;x++,j++,u+=dsx,v+=dtx){if(u>=0&&v>=0&&u+v<=1){let z=a[2]+u*(b[2]-a[2])+v*(d[2]-a[2]);if(z>field[j])field[j]=z}}}
 }}
 return (x,y,z)=>{let u=(x+.39*z-left)/step-.5,v=(y+.17*z-top)/step-.5;if(u<2||v<2||u>w-3||v>h-3)return 0;let ix=Math.floor(u),iy=Math.floor(v),i=iy*w+ix,dx=u-ix,dy=v-iy;
 const bias=z+3.3;let a=field[i]>bias?1:0,b=field[i+1]>bias?1:0,c=field[i+w]>bias?1:0,d=field[i+w+1]>bias?1:0;return (a*(1-dx)+b*dx)*(1-dy)+(c*(1-dx)+d*dx)*dy};
}
function roundedNormals(tris,item){
    const byPosition=new Map(),results=new WeakMap();
    const eligible=t=>t.richMaterial===3||t.richMaterial===4||t.richMaterial===12&&["mdmAssia","skTiyiOliva"].includes(item.product)||(t.richMaterial===undefined&&["sofa","chaise","armchair","cushion"].includes(item.k));
    const id=p=>Math.round(p[0]*100)+"/"+Math.round(p[1]*100)+"/"+Math.round(p[2]*100);
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    for(const t of tris){
      if(!eligible(t))continue;
      for(const p of [t.a,t.b,t.d]){
        const key=id(p);let group=byPosition.get(key);if(!group){group=[];byPosition.set(key,group)}
        if(!group.some(n=>dot(t.n,n)>.9998))group.push(t.n);
      }
    }
    const cached=new Map();
    for(const t of tris){
      if(!eligible(t))continue;
      const corners=[t.a,t.b,t.d].map(p=>{
        const k=id(p),groups=byPosition.get(k);
        if(groups.length===1)return t.n;
        let x=0,y=0,z=0,mask="";
        for(let i=0;i<groups.length;i++){const n=groups[i];if(dot(t.n,n)<.66)continue;x+=n[0];y+=n[1];z+=n[2];mask+=":"+i}
        const key=k+mask;let normal=cached.get(key);
        if(!normal){const len=Math.hypot(x,y,z)||1;normal=[x/len,y/len,z/len];cached.set(key,normal)}
        return normal;
      });
      if(corners.some(n=>dot(t.n,n)<.9995))results.set(t,corners);
    }
    return results;
  }
const normalCache=new WeakMap();
let shKey='',shadow=null;
function draw(instances,cam,width,height,mode="room"){
 const materials=realistic.cpuFrame(instances,draw,mode,width); const N=width*height,buffer=new Uint8ClampedArray(N*4),pixels=new Uint32Array(buffer.buffer),zbuf=new Float32Array(N),surface=new Uint16Array(N),out=new Uint8ClampedArray(N*4);
 pixels.fill(mode!=="room"?0xffe9eee9:0xffddd8ce);
 const smoothLight=new Uint8Array(N);
 const yaw=cam.yaw*deg,pitch=cam.pitch*deg,roll=(cam.roll||0)*deg,co=Math.cos(yaw),si=Math.sin(yaw),ca=Math.cos(pitch),sa=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const R=[-si,co,0],U=[-co*sa,-si*sa,ca],F=[co*ca,si*ca,sa],f=width*.5/Math.tan(cam.fov*deg*.5),cx=width*(cam.cx??.5),cy=height*(cam.cy??.5),near=cam.clipDepth??1.5;
 const screen=p=>[cx+p[0]*f/p[2],cy-p[1]*f/p[2],1/p[2]];
 const lightvec=unit([-.54,-.24,.78]);
 function triangle(pa,pb,pc,color,kind,ga=128,gb=128,gc=128){let ax=pa[0],ay=pa[1],bx=pb[0],by=pb[1],dx=pc[0],dy=pc[1];const det=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);if(Math.abs(det)<.015)return;
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,dx)-.5)),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,dx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,dy)-.5)),y1=Math.min(height-1,Math.floor(Math.max(ay,by,dy)-.5));if(x1<x0||y1<y0)return;
 const sx=(dy-ay)/det,sy=(ax-dx)/det,tx=(ay-by)/det,ty=(bx-ax)/det,vb=pb[2]-pa[2],vc=pc[2]-pa[2];
 for(let y=y0;y<=y1;y++){let s=(x0+.5-ax)*sx+(y+.5-ay)*sy,t=(x0+.5-ax)*tx+(y+.5-ay)*ty,idx=y*width+x0;
 for(let x=x0;x<=x1;x++,idx++,s+=sx,t+=tx){if(s<-.00002||t<-.00002||s+t>1.00002)continue;const iz=pa[2]+s*vb+t*vc;if(iz>zbuf[idx]){zbuf[idx]=iz;pixels[idx]=color;surface[idx]=kind;smoothLight[idx]=Math.min(255,Math.max(0,ga+s*(gb-ga)+t*(gc-ga)))}}}
 }
 let bounds=[];
 for(const o of instances){const i=o.item||{x:0,y:0,z:0,r:0,w:0,d:0},theta=(i.r||0)*deg,cs=Math.round(Math.cos(theta)*1e9)/1e9,sn=Math.round(Math.sin(theta)*1e9)/1e9;
 const ox=i.x-Math.min(0,cs*i.w)-Math.min(0,-sn*i.d),oy=i.y-Math.min(0,sn*i.w)-Math.min(0,cs*i.d),oz=i.z||0;
 const cache=new Map();function vertex(v){let res=cache.get(v);if(res)return res;let x=ox+cs*v[0]-sn*v[1]-cam.x,y=oy+sn*v[0]+cs*v[1]-cam.y,z=oz+v[2]-cam.z;let px=R[0]*x+R[1]*y,py=U[0]*x+U[1]*y+U[2]*z;res=[px*cr+py*sr,py*cr-px*sr,F[0]*x+F[1]*y+F[2]*z];cache.set(v,res);return res}
 if(o.item&&mode!=="model"&&oz<4&&i.h>4)bounds.push([i.x,i.y,i.x+Math.abs(cs)*i.w+Math.abs(sn)*i.d,i.y+Math.abs(sn)*i.w+Math.abs(cs)*i.d,i.h]);
 const smooth=o.item?(normalCache.get(o.faces)||normalCache.set(o.faces,roundedNormals(o.faces,o.item)).get(o.faces)):null;
 const lightX=cs*lightvec[0]+sn*lightvec[1],lightY=-sn*lightvec[0]+cs*lightvec[1];
 for(const t of o.faces){if(t.richMaterial===13)continue;if(mode==="overview"&&!o.item&&(Math.max(t.a[2],t.b[2],t.d[2])>25||Math.max(t.a[0],t.b[0],t.d[0])>710||Math.min(t.a[0],t.b[0],t.d[0])<-10||Math.max(t.a[1],t.b[1],t.d[1])>388||Math.min(t.a[1],t.b[1],t.d[1])<-10))continue;
 const a=vertex(t.a),b=vertex(t.b),d=vertex(t.d);if(a[2]<near&&b[2]<near&&d[2]<near)continue;
 let nx=t.n[0]*cs-t.n[1]*sn,ny=t.n[0]*sn+t.n[1]*cs,nz=t.n[2];
 let mx=ox+(t.a[0]+t.b[0]+t.d[0])/3*cs-(t.a[1]+t.b[1]+t.d[1])/3*sn,my=oy+(t.a[0]+t.b[0]+t.d[0])/3*sn+(t.a[1]+t.b[1]+t.d[1])/3*cs,mz=oz+(t.a[2]+t.b[2]+t.d[2])/3;
 const reverse=nx*(cam.x-mx)+ny*(cam.y-my)+nz*(cam.z-mz)<0?-1:1;if(reverse<0){nx=-nx;ny=-ny;nz=-nz}
 let illum=.70+.31*Math.max(0,nx*lightvec[0]+ny*lightvec[1]+nz*lightvec[2])+.065*Math.max(0,nz);
 let c=t.color,r=c>>16&255,g=c>>8&255,bl=c&255;
 const kind=materials.tag(t,o.item,!o.item&&Math.abs(nz)>.85&&mz<2?1:o.item&&r>g*1.12&&g>bl*1.1?2:o.item?3:0);
 const col=(255<<24)|(Math.min(255,bl*illum*.985)<<16)|(Math.min(255,g*illum)<<8)|Math.min(255,r*illum*1.015);
 if(Math.min(a[2],b[2],d[2])>=near){const normals=smooth&&smooth.get(t);
 if(normals){const gain=n=>(.70+.31*Math.max(0,(n[0]*lightX+n[1]*lightY+n[2]*lightvec[2])*reverse)+.065*Math.max(0,n[2]*reverse))*128/illum;
 triangle(screen(a),screen(b),screen(d),col,kind,gain(normals[0]),gain(normals[1]),gain(normals[2]))}
 else triangle(screen(a),screen(b),screen(d),col,kind)}else{let pts=[],l=[a,b,d];for(let j=0;j<3;j++){let one=l[j],two=l[(j+1)%3];if(one[2]>=near)pts.push(one);if((one[2]>=near)!==(two[2]>=near)){let k=(near-one[2])/(two[2]-one[2]);pts.push([one[0]+k*(two[0]-one[0]),one[1]+k*(two[1]-one[1]),near])}}let pr=pts.map(screen);for(let j=1;j<pr.length-1;j++)triangle(pr[0],pr[j],pr[j+1],col,kind)}
 }}
 const mapKey=instances.filter(o=>o.item).map(o=>[o.item.product||o.item.id,o.item.x,o.item.y,o.item.z||0,o.item.r,o.item.w,o.item.d].join(",")).join("|");if(!shadow||shKey!==mapKey){shadow=shadowMap(instances);shKey=mapKey}
 const kscale=mode==="model"?1:width/800;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
 const ix=y*width+x,idx=ix*4,iz=zbuf[ix];if(!iz){
 if(mode==="model"){
   const px=(x-cx)/f,py=(cy-y)/f,pr=px*cr-py*sr,pu=py*cr+px*sr,rz=F[2]+U[2]*pu;
   if(rz<-.00001&&cam.z>-.48){
     const dist=(-.48-cam.z)/rz,xx=cam.x+dist*(F[0]+R[0]*pr+U[0]*pu),yy=cam.y+dist*(F[1]+R[1]*pr+U[1]*pu);
     const shade=1-(.03+.235*shadow(xx,yy,-.48))/(1+(xx*xx+yy*yy)/200000);
     out[idx]=233*shade;out[idx+1]=238*shade;out[idx+2]=233*shade;out[idx+3]=255;continue;
   }
 }
 out[idx]=buffer[idx];out[idx+1]=buffer[idx+1];out[idx+2]=buffer[idx+2];out[idx+3]=255;continue}
 let z=1/iz,px=(x-cx)*z/f,py=(cy-y)*z/f,pr=px*cr-py*sr,pu=py*cr+px*sr;
 const wx=cam.x+F[0]*z+R[0]*pr+U[0]*pu,wy=cam.y+F[1]*z+R[1]*pr+U[1]*pu,wz=cam.z+F[2]*z+U[2]*pu;
 const reflected=materials.reflected(surface[ix],wx,wy,wz,cam);if(reflected>=0){out[idx]=reflected>>16;out[idx+1]=(reflected>>8)&255;out[idx+2]=reflected&255;out[idx+3]=255;continue}let factor=(1+materials.detail(surface[ix],wx,wy,wz,cam))*smoothLight[ix]/128,kind=surface[ix]&3;
 if(kind===1){let shadow=0;for(const [x0,y0,x1,y1] of bounds){let dx=Math.max(0,x0-wx,wx-x1),dy=Math.max(0,y0-wy,wy-y1);let dist=dx*dx+dy*dy;if(dist<1300)shadow=Math.max(shadow,.24/(1+dist*.007))}
 factor*=1-shadow;factor+=.012*Math.sin(wx*.09+wy*.06+Math.sin(wy*.17))+.007*Math.cos(wy*.2+wx*.11);
 }else if(kind===2){factor+=.017*Math.sin(wx*1.3+wy*.12+wz*.8+Math.sin(wz*.09+wx*.07)*3)}
 else if(kind===3){factor+=.009*Math.sin(wx*2.5+wy*.9+wz*3.1)}
 let occ=0;const radius=Math.max(1,Math.min(12,Math.round(f*4*kscale/z)));
 for(let [xx,yy] of [[x-radius,y],[x+radius,y],[x,y-radius],[x,y+radius]])if(xx>=0&&yy>=0&&xx<width&&yy<height){let q=zbuf[yy*width+xx];if(q>iz){const dz=z-1/q;if(dz>1&&dz<23)occ+=.027*(1-dz/23)}}
 factor-=occ+.18*shadow(wx,wy,wz);if(mode==="room"&&kind===0){const strip=Math.min(Math.abs(wy),Math.abs(380-wy));const closest=Math.min(Math.abs(wx-67),Math.abs(wx-158),Math.abs(wx-251));const fall=(260-wz);if(strip<4&&fall>0&&wx<370){const spread=17+fall*.42;factor+=.17/(1+closest*closest/(spread*spread))*(.4+.6*Math.min(1,fall/60))}if(strip<5){for(const [ax,ay,bx,by,bh] of bounds){if((wy<170?ay:380-by)>28)continue;const dx=Math.max(0,ax-wx,wx-bx),dz=Math.max(0,wz-bh);if(dx<22&&dz<20){factor-=.105/(1+(dx*dx+dz*dz)*.018);break}}}factor+=.085/(1+((wx-585)**2+(wy-270)**2+(wz-180)**2)/18000)}if(mode==="room"){factor+=.045*Math.max(0,1-Math.abs(wx)/350);factor-=.035*Math.max(0,1-Math.min(Math.abs(wy),Math.abs(380-wy))/15)*Math.max(0,1-Math.abs(wz)/22)}
 out[idx]=buffer[idx]*factor;out[idx+1]=buffer[idx+1]*factor;out[idx+2]=buffer[idx+2]*factor;out[idx+3]=255
 }return out;
}
function roomScene(items,scheme){
 const raised=items.some(i=>{
   if(i.product!=="refDioraTV"||(i.z||0)!==0)return false;
   const [width,depth]=i.r%180?[i.d,i.w]:[i.w,i.d];
   return i.x<=TV_CENTER-18.7&&i.x+width>=TV_CENTER+18.7&&i.y<=21&&i.y+depth>=35;
 });
 return [{faces:room(raised)},...items.map(i=>part(i,scheme))]
}
function paint(canvas,instances,cam,mode,w,h){displayedSalonFrames.set(canvas,{objects:instances,cam:{...cam},mode,w,h});if(realistic.paint(canvas,instances,cam,mode,w,h)){accelerated=true;return}accelerated=false;const ctx=canvas.getContext("2d",{alpha:false});if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;const frame=ctx.createImageData(w,h);frame.data.set(draw(instances,cam,w,h,mode));ctx.putImageData(frame,0,0)}
return {part,room,draw,paint,roomScene,get fast(){return accelerated},invalidateRoom(){meshes.delete("room");meshes.delete("roomDiora")}};
}
