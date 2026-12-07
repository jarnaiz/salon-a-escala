const displayedSalonFrames=new WeakMap();
const photoPickGroups=new WeakMap();
function rayBox(origin,direction,limits,near,far){
 for(let k=0;k<3;k++){
   const d=direction[k],o=origin[k];
   if(Math.abs(d)<1e-10){if(o<limits[k]||o>limits[k+3])return false;continue}
   const a=(limits[k]-o)/d,b=(limits[k+3]-o)/d;
   near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(far<near)return false;
 }
 return true;
}
function meshGroups(faces,floor){
 let sets=photoPickGroups.get(faces);
 if(!sets){sets={};photoPickGroups.set(faces,sets)}
 const kind=floor?"overview":"full";if(sets[kind])return sets[kind];
 const emptyBox=()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
 const all=emptyBox(),groups=[];let chunk=null;
 for(const t of faces){
   if(t.richMaterial===13)continue;
   if(floor&&[t.a,t.b,t.d].some(v=>v[2]>25||v[0]>710||v[0]<-10||v[1]>388||v[1]<-10))continue;
   if(!chunk||chunk.faces.length===32){chunk={limits:emptyBox(),faces:[]};groups.push(chunk)}
   chunk.faces.push(t);
   for(const v of [t.a,t.b,t.d])for(let j=0;j<3;j++){chunk.limits[j]=Math.min(chunk.limits[j],v[j]);chunk.limits[j+3]=Math.max(chunk.limits[j+3],v[j]);}
 }
 for(const c of groups)for(let j=0;j<3;j++){all[j]=Math.min(all[j],c.limits[j]);all[j+3]=Math.max(all[j+3],c.limits[j+3])}
 return sets[kind]={all,groups};
}
function canvasItemAt(frame,u,v){
 if(!frame||u<0||v<0||u>1||v>1)return null;
 const {cam,objects,mode,w,h}=frame,rad=Math.PI/180;
 const yaw=cam.yaw*rad,pitch=cam.pitch*rad,roll=(cam.roll||0)*rad;
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const fov=2*Math.tan(cam.fov*rad/2),x=(u-(cam.cx??.5))*fov,y=((cam.cy??.5)-v)*fov*h/w;
 const right=x*cr-y*sr,up=x*sr+y*cr;
 const ray=[cy*cp-sy*right-cy*sp*up,sy*cp+cy*right-sy*sp*up,sp+cp*up];
 const near=cam.clipDepth??1.5;let nearest=Infinity,chosen=null;
 for(const obj of objects){
   const i=obj.item,angle=(i?.r||0)*rad,c=Math.cos(angle),s=Math.sin(angle);
   const ox=i?i.x-Math.min(0,c*i.w)-Math.min(0,-s*i.d):0;
   const oy=i?i.y-Math.min(0,s*i.w)-Math.min(0,c*i.d):0;
   const ex=cam.x-ox,ey=cam.y-oy;
   const o=[c*ex+s*ey,-s*ex+c*ey,cam.z-(i?.z||0)],r=[c*ray[0]+s*ray[1],-s*ray[0]+c*ray[1],ray[2]];
   const data=meshGroups(obj.faces,!i&&mode==="overview");if(!rayBox(o,r,data.all,near,nearest))continue;
   for(const part of data.groups){
     if(!rayBox(o,r,part.limits,near,nearest))continue;
     for(const t of part.faces){
       const {a,b,d,n}=t,den=n[0]*r[0]+n[1]*r[1]+n[2]*r[2];if(Math.abs(den)<1e-8)continue;
       const dist=(n[0]*(a[0]-o[0])+n[1]*(a[1]-o[1])+n[2]*(a[2]-o[2]))/den;
       if(dist<near||dist>=nearest)continue;
       // Project onto the triangle's most stable coordinate plane for its edge tests.
       const axis=Math.abs(n[2])>Math.abs(n[0])&&Math.abs(n[2])>Math.abs(n[1])?2:Math.abs(n[0])>Math.abs(n[1])?0:1;
       const j=(axis+1)%3,k=(axis+2)%3,px=o[j]+dist*r[j],py=o[k]+dist*r[k];
       const e1=(b[j]-a[j])*(py-a[k])-(b[k]-a[k])*(px-a[j]);
       const e2=(d[j]-b[j])*(py-b[k])-(d[k]-b[k])*(px-b[j]);
       const e3=(a[j]-d[j])*(py-d[k])-(a[k]-d[k])*(px-d[j]);
       if(Math.min(e1,e2,e3)<-.0001&&Math.max(e1,e2,e3)>.0001)continue;
       nearest=dist;chosen=i||null;
     }
   }
 }
 return chosen;
}
