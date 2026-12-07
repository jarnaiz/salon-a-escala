function buildMultiShopFurniture(g,item,scheme){
  const id=item.product||item.key, {w,d,h}=item;
  const wood=2,cloth=3,stone=4,metal=6,paint=12;
  const tau=2*Math.PI;
  function material(tag,fn){
    const first=g.faces.length;fn();
    for(let n=first;n<g.faces.length;n++)g.faces[n].richMaterial=tag;
  }
  const face=(p,col,tag=wood)=>material(tag,()=>g.face(p,col));
  const box=(x,y,z,sx,sy,sz,col,tag=wood,r=0)=>material(tag,()=>g.box(x,y,z,sx,sy,sz,col,r));
  const rod=(a,b,r,col,tag=wood)=>material(tag,()=>g.rod(a,b,r,col));
  function bridge(a,b,col,tag=wood){for(let k=0;k<a.length;k++){const n=(k+1)%a.length;face([a[k],a[n],b[n],b[k]],col,tag)}}
  function solid(rings,col,tag=wood){face(rings[0].slice().reverse(),col,tag);for(let k=1;k<rings.length;k++)bridge(rings[k-1],rings[k],col,tag);face(rings[rings.length-1],col,tag)}
  const power=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  function oval(x,y,z,rx,ry,e=1,n=40){return Array.from({length:n},(_,j)=>{const a=tau*j/n;return[x+rx*power(Math.cos(a),e),y+ry*power(Math.sin(a),e),z]})}
  function lathe(x,y,z,profile,col,tag=wood,n=32){solid(profile.map(([zz,rx,ry])=>oval(x,y,z+zz,rx,ry??rx,1,n)),col,tag)}
  function taper(a,b,r0,r1,col,tag=wood,n=12){
    const axis=b.map((s,j)=>s-a[j]),norm=Math.hypot(...axis);if(norm<.001)return;
    const [x,y,z]=axis.map(t=>t/norm),ref=Math.hypot(x,y);
    const u=ref<.00001?[1,0,0]:[-y/ref,x/ref,0],v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]];
    const circle=(p,r)=>Array.from({length:n},(_,i)=>p.map((e,k)=>e+r*(u[k]*Math.cos(i*tau/n)+v[k]*Math.sin(i*tau/n))));
    solid([circle(a,r0),circle(b,r1)],col,tag);
  }
  // A rectangular pillow skin is built from pinched edges and crowned face panels.
  function cushion(x,y,z,sx,sy,sz,col,opt={}){
    const front=opt.back, slope=opt.slope||0,tag=cloth,ex=opt.power||.38;
    const levels=[[0,.68],[.045,.87],[.14,.96],[.27,.995],[.5,1],[.72,.99],[.84,.95],[.945,.81],[1,.50]];
    const ring=(t,size)=>Array.from({length:28},(_,j)=>{
      const a=tau*j/28,u=power(Math.cos(a),ex)*size,v=power(Math.sin(a),ex)*size;
      if(front){const q=.5+v*.497;return[x+sx*(.5+.496*u),y+slope*q+(sy-slope)*(1-t),z+sz*q]}
      return [x+sx*(.5+.497*u),y+sy*(.5+.497*v),z+sz*t];
    });
    solid(levels.map(([t,size])=>ring(t,size)),col,tag);
    if(opt.welt){const outline=ring(.69,.994);for(let j=0;j<outline.length;j++)rod(outline[j],outline[(j+1)%outline.length],.14,opt.welt,cloth)}
  }

  function eve(){
    const teak="#b99567",side="#ae875b",support=4.8;
    box(0,0,h-3.3,w,d,3.3,teak,wood,.32);
    for(const x of [.7,w-support-.7])for(const y of [.7,d-support-.7])box(x,y,0,support,support,h-3.2,side,wood,.26);
    for(const y of [1,d-3.1])box(4.5,y,h-7.5,w-9,2.1,4.3,side);
    for(const x of [1,w-3.1])box(x,4.5,h-7.5,2.1,d-9,4.3,side);
    box(2.3,2.3,8,w-4.6,d-4.6,2.2,"#bd9b70",wood,.3);
    for(const y of [4.1,d-5.8])box(4.3,y,6.5,w-8.6,1.7,1.5,side);
    // Narrow, irregular lines between boards of the lower teak shelf.
    for(let j=1;j<5;j++){const y=2.3+j*(d-4.6)/5;box(4.8,y,10.19,w-9.6,.085,.025,"#a48461",wood)}
  }
  function tay(){
    const cx=w/2,cy=d/2,R=w/2,light="#b89973";
    lathe(cx,cy,32.5,[[0,R-1.35],[.35,R-.6],[1.2,R],[2.8,R],[3.6,R-.36],[4,R-.92]],light,wood,64);
    // Kenay assembly drawing KRE-0005: three wide radial leg panels and three triangular rails.
    const ends=[];
    for(let i=0;i<3;i++){
      const a=tau*i/3+.32,dx=Math.cos(a),dy=Math.sin(a);
      const local=(radius,tangent,z)=>[cx+radius*dx-tangent*dy,cy+radius*dy+tangent*dx,z];
      const rounded=(z,lo,hi,half)=>oval((lo+hi)/2,0,z,(hi-lo)/2,half,.13,32).map(([rr,tt,zz])=>local(rr,tt,zz));
      solid([rounded(0,14.2,40.3,1.97),rounded(.28,14,40.55,2.18),rounded(32.1,14,40.55,2.18),rounded(32.5,14.2,40.3,1.97)],"#af8e67",wood);
      ends.push(local(20.5,0,0));
      for(const radial of [17,37]){const pos=local(radial,0,0);lathe(pos[0],pos[1],0,[[0,.7],[.08,.8]],"#6d5944",0,8)}
    }
    for(let j=0;j<3;j++){
      const a=ends[j],b=ends[(j+1)%3],len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/len*1.35,v=(b[0]-a[0])/len*1.35;
      const corner=(p,z)=>[p[0]+u,p[1]+v,z],other=(p,z)=>[p[0]-u,p[1]-v,z];
      const hoop=z=>[corner(a,z),corner(b,z),other(b,z),other(a,z)];
      solid([hoop(27.8),hoop(32.5)],"#b39470",wood);
    }
  }
  function tileTable(){
    const cx=w/2,cy=d/2,r=w/2,edge="#8a6343",top=h-.06;
    lathe(cx,cy,h-2.5,[[0,r-.6],[.35,r],[2.12,r],[2.48,r-.35],[2.5,r-1.6],[2.18,r-1.6]],edge,wood,72);
    // Clip every tile against the inner timber ring to preserve the circular edge.
    const bound=oval(cx,cy,top,r-1.72,r-1.72,1,64),tones=["#8b9c70","#9da783","#889b70","#93a378","#a4ad86","#86976d"];
    const pitch=9.1,gap=.32;
    function clip(p,axis,v,sign){
      const q=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ia=(a[axis]-v)*sign>=0,ib=(b[axis]-v)*sign>=0;
        if(ia)q.push(a);if(ia!==ib){const f=(v-a[axis])/(b[axis]-a[axis]);q.push(a.map((a0,j)=>a0+f*(b[j]-a0)))}}
      return q;
    }
    face(bound.map(p=>[p[0],p[1],top-.025]),"#c7c1aa",stone);
    for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
      const x=cx+i*pitch,y=cy+j*pitch;
      let p=clip(bound,0,x+gap/2,1);p=clip(p,0,x+pitch-gap/2,-1);p=clip(p,1,y+gap/2,1);p=clip(p,1,y+pitch-gap/2,-1);
      if(p.length>2)face(p,tones[(i*17+j*11+150)%tones.length],stone);
    }
    for(const [px,py,radius,squash,angle] of [[.25,.30,7.2,.70,-.5],[.71,.30,6.1,.76,.7],[.55,.76,9,.58,-.35]]){
      const ring=(z,t)=>oval(0,0,z,radius*t,radius*squash*t,.53,24).map(([a,b,zz])=>[w*px+a*Math.cos(angle)-b*Math.sin(angle),d*py+a*Math.sin(angle)+b*Math.cos(angle),zz]);
      solid([ring(0,.95),ring(.6,1),ring(32.5,1)],"#9c7955",wood);
    }
  }

  function noe(){
    const carcass="#ae7f53",tones=["#b6875c","#bc8e60","#af8157","#b8895d"];
    // The body stands on short solid pads, with pill-shaped ends and a slim overhanging top.
    for(const [cx,cy] of [[12,9],[13,31],[79,30],[146,10],[146,30]])
      solid([oval(cx,cy,0,5.3,3.65,.55,24),oval(cx,cy,8.8,5.8,4.1,.55,24)],"#886344",wood);
    const cap=(z,inset,cy=d/2)=>oval(w/2,cy,z,w/2-inset,d/2-inset,.21,64);
    solid([cap(8.4,1.0),cap(9.1,.3),cap(11.1,0)],carcass,wood);
    solid([cap(11.0,1.2),cap(h-3,1.2)],"#9b704c",wood);
    solid([cap(h-3,.15),cap(h-1.0,0),cap(h,.57)],"#b88a61",wood);
    const bottom=10.9,H=h-13.8,from=14,span=w-28,D=span/4;
    for(let j=0;j<4;j++){
      const x=from+j*D,pw=D-.27,z=bottom,col=tones[j];
      box(x,d-4,z,pw,3.6,H,col,wood,.50);
    }
    // Each pair has a broad lens-shaped finger recess set into a sweeping carved face.
    // Both cavities sit in the top half of the doors, as on the photographed Noé.
    for(const [center,flip] of [[from+D,1],[from+3*D,-1]]){
      const low=bottom+H*.53,high=bottom+H*.75;
      const rows=22,arc=(t,zBias=0)=>[center+flip*(8.3*Math.sin(Math.PI*t)-2.2*t),d-.365,low+(high-low)*t+zBias];
      const line=t=>[center-flip*.42,d-.365,low+(high-low)*t];
      for(let i=0;i<rows;i++){
        const u=i/rows,v=(i+1)/rows,aa=arc(u),bb=arc(v),l=line(u),m=line(v);
        face([l,aa,bb,m],"#59432e",wood);
        const shadow=p=>[p[0]+flip*.60,p[1]+.28,p[2]];
        face([aa,shadow(aa),shadow(bb),bb],"#856142",wood);
      }
      for(const half of [-1,1]){
        const length=D-.65,step=20;
        const spine=(u,t)=>{
          const sign=flip*half,q=half<0?1-u:u,at=half<0?low:high,level=bottom+(at-bottom)+(half<0?12:-16)*Math.sin(q*Math.PI*.5);
          return [center+sign*q*length,d-.37+.29*t,level+.53*t];
        };
        for(let i=0;i<step;i++)face([spine(i/step,0),spine((i+1)/step,0),spine((i+1)/step,1),spine(i/step,1)],"#a47a53",wood);
      }
    }
  }
  function kerala(){
    const ivory="#e2ddcc",aged="#c5bda9",shade="#b8ad95",raised="#e6e0cf";
    box(2,1.4,0,w-4,d-3,8,aged,paint,.55);
    box(.4,.4,6.5,w-.8,d-1,3.1,ivory,paint,.55);
    box(.7,.35,9,w-1.4,d-2.65,h-12.4,"#cfc7b4",paint,.5);
    box(.1,0,h-3.5,w-.2,d,3.5,ivory,paint,.8);
    const outer=2.3,pw=(w-2*outer)/4,zz=10.3,hh=h-14.3;
    for(let j=0;j<4;j++){
      const x=outer+j*pw+.27,cx=x+(pw-.7)/2,cy=d-1.35;
      box(x,cy-1.15,zz,pw-.66,1.22,hh,aged,paint,.26);
      const fx=x+1.85,fw=pw-4.35;
      for(const ex of [fx,fx+fw-1.1])box(ex,cy+.12,zz+1.6,1.1,.52,hh-3.2,ivory,paint);
      for(const z of [zz+1.6,zz+hh-2.8])box(fx,cy+.12,z,fw,.52,1.15,ivory,paint);
      // Alternating concave and convex petals connect the two floral medallions in each carved door.
      function petal(ax,az,angle,len,thick){
        const dir=[Math.cos(angle),Math.sin(angle)],at=(u,v,depth)=>[ax+dir[0]*len*u-dir[1]*thick*v,cy+depth,az+dir[1]*len*u+dir[0]*thick*v];
        const root=at(0,0,.26),tip=at(1,0,.24),l=at(.46,.65,.26),r=at(.53,-.58,.29),m=at(.47,0,.92);
        face([root,l,m],raised,paint);face([l,tip,m],ivory,paint);face([tip,r,m],aged,paint);face([r,root,m],ivory,paint);
      }
      for(const rz of [zz+hh*.29,zz+hh*.71]){
        for(let m=0;m<12;m++){
          const a=m*tau/12+.12;petal(cx+2*Math.cos(a),rz+2*Math.sin(a),a,12.8,3.5);
          const b=a+.23;petal(cx+6.7*Math.cos(b),rz+6.7*Math.sin(b),b,8.1,1.95);
        }
        material(paint,()=>g.ellipsoid(cx,cy+.58,rz,2.4,.58,2.4,raised));
      }
      for(let side of [-1,1])for(let l=0;l<10;l++){
        const zz0=zz+5.5+l*6.9,px=cx+side*(fw*.435-.55*Math.sin(l));
        petal(px,zz0,side>0?2.42:.73,3.3,1.4);
      }
      const hx=x+(j%2?3.8:pw-4.35);
      material(metal,()=>g.ellipsoid(hx,d-.6,zz+hh*.62,.74,.6,.74,"#82755b"));
    }
  }

  function orsay(){
    const tone="#747751",trim="#656b48",pine="#bca17b";
    for(const x of [w*.18,w*.82])for(const y of [d*.20,d*.80]){
      const foot=[x+(x<w/2?-2.2:2.2),y+(y<d/2?-2.7:2.3),.04];
      taper(foot,[x,y,24],1.33,2.3,pine);
    }
    cushion(4,8,20.5,w-8,d-17,15,tone,{power:.29});
    cushion(7,.8,32,w-14,d-17,13,"#82835d",{power:.36,welt:"#787b56"});
    // The top broadens into two ears and narrows toward the seat.
    const stages=[[38,.63,.74,.95],[53,.72,.75,.96],[67,.85,.75,.98],[80,.96,.71,1],[92,1,.67,1],[98,.95,.74,.998],[100,.78,.81,.98]];
    const rings=stages.map(([z,width,front,back])=>{
      const q=oval(w/2,d*(front+back)/2,z,w*(width/2),d*(back-front)/2,.46,32);
      return q.map(([x,y,zz])=>[x,y-3.6*(Math.abs(x-w/2)/(w/2))**3,zz]);
    });
    solid(rings,tone,cloth);
    for(const left of [true,false]){
      const xy=left?1:-1, paths=[[.09,45,3.7],[.15,49,5.1],[.37,58,5.8],[.56,68,6.2],[.68,77,6.6],[.76,88,6.4],[.82,94,4.8]];
      let prev;
      for(const [yf,top,pad] of paths){
        const ring=Array.from({length:16},(_,k)=>{
          const a=k*tau/16,u=power(Math.cos(a),.60),v=power(Math.sin(a),.53),z=28+(top-28)*(.5+.5*v);
          const outer=pad+2.2-(z-28)*.033;
          return [left?outer+pad*u:w-outer+pad*u,yf*d,z];
        });
        if(prev)bridge(prev,ring,tone,cloth);else face(ring,tone,cloth);prev=ring;
      }face(prev,tone,cloth);
      const line=paths.slice(1).map(([yf,z,pad])=>[left?pad+4.4:w-pad-4.4,yf*d-.15,z-.65]);
      for(let j=1;j<line.length;j++)rod(line[j-1],line[j],.15,trim,cloth);
    }
  }
  function kaela(){
    const ash="#b28d66",shadow="#a3815f",boucle="#9daba0";
    // Solid acacia rails have a soft arris; the armrests remain visually separate from the cushions.
    function beam(xa,xb,ay,az,by,bz,depth,col){
      const len=Math.hypot(by-ay,bz-az)||1,dy=-(bz-az)/len*depth/2,dz=(by-ay)/len*depth/2;
      const ring=(y,z)=>[[xa,y-dy,z-dz],[xb,y-dy,z-dz],[xb,y+dy,z+dz],[xa,y+dy,z+dz]];
      solid([ring(ay,az),ring(by,bz)],col,wood);
    }
    for(const x of [1.3,w-4.6]){
      beam(x,x+3.3,8.3,.6,11.7,54.2,3.7,ash);
      beam(x,x+3.3,d-5,.5,d-13,54.1,4,ash);
      beam(x+.2,x+3.1,9.9,26,d-13,23.5,5,shadow);
      beam(x+.5,x+3,d-15,27,d-4.4,72,3.4,ash);
      box(x-1.3,5,52.3,5.9,d-12,3.7,ash,wood,1.35);
    }
    for(const y of [10.8,d-13])box(4.3,y,23.5,w-8.6,4.1,4,shadow,wood,.32);
    box(4.2,7,26.4,w-8.4,d-18,2,shadow);
    cushion(5.7,.5,27.6,w-11.4,d-12,11.4,boucle,{power:.45,welt:"#8d9b8d"});
    cushion(5.1,d-21,37.5,w-10.2,20.5,39.5,"#a4afa1",{back:true,slope:8.2,power:.43,welt:"#8f9b8f"});
  }
  function lilo(){
    const color="#707653",front="#777b56",deep="#5f6548";
    box(15,12,0,w-30,d-24,4,"#4e4d3f",0,1.2);
    // A one-piece upholstered plinth swells under the seat with the same tuft spacing as the crown.
    function tuftBand(x,y,z,bw,bd,bh,col,back=false){
      const levels=[[0,.88],[.08,.94],[.24,.99],[.53,1],[.76,.997],[.92,.965],[1,.88]];
      const rings=levels.map(([t,scale])=>Array.from({length:120},(_,j)=>{
        const a=tau*j/120,co=power(Math.cos(a),.45),si=power(Math.sin(a),.44),X=x+bw*(.5+.5*scale*co),Y=y+bd*(.5+.5*scale*si);
        const seam=(1+Math.cos((X-x)/bw*6*tau))*.5, pinch=seam**7*(back?1.35:1.03);
        return [X,Y-si*pinch*Math.sin(Math.PI*t),z+bh*t-pinch*Math.max(t-.4,0)];
      }));
      solid(rings,col,cloth);
    }
    tuftBand(.45,1.0,3,w-.9,d-2,32.3,deep);
    // Two bench cushions touch across the middle. Dimples create the signature cloud-like quilting.
    function quilt(x,y,z,bw,bd,bh,col){
      const rings=[],nx=24,ny=12,curve=(u,v)=>{
        const ed=Math.min(u,1-u,v,1-v),roll=1-Math.exp(-ed*22);
        const posX=x+bw*u,posY=y+bd*v;
        const seamX=(.5+.5*Math.cos(u*tau*3))**7, seamY=(.5+.5*Math.cos(v*tau*2))**6;
        const zz=z+bh*(.60+.40*roll)-roll*(1.64*seamX+1.15*seamY+1.32*seamX*seamY);
        const inset=Math.max(0,1-v*9)+Math.max(0,1-(1-v)*9);
        return [posX+(u<.5?1:-1)*inset*2.2*(1-4*u*(1-u))**2,posY,zz];
      };
      for(let j=0;j<=ny;j++){const row=[];for(let k=0;k<=nx;k++)row.push(curve(k/nx,j/ny));rings.push(row)}
      for(let j=0;j<ny;j++)for(let k=0;k<nx;k++)face([rings[j][k],rings[j][k+1],rings[j+1][k+1],rings[j+1][k]],col,cloth);
      const boundary=[...rings[0],...rings.slice(1).map(q=>q[nx]),...rings[ny].slice(0,-1).reverse(),...rings.slice(1,-1).reverse().map(q=>q[0])];
      const lowered=boundary.map(([a,b])=>[a,b,z]);bridge(lowered,boundary,col,cloth);
    }
    for(let j=0;j<2;j++)quilt(21+j*(w-42)/2,.5,23.6,(w-42)/2-.45,d-25,21.4,front);
    // Thick quilted arms merge into a rounded back, tapering towards the front corners.
    function arm(side){
      const stations=[[.015,39,9.8,8],[.04,47,13.5,10],[.12,51,15.4,12],[.27,55,15.8,13],[.40,58,16,13.5],[.54,62,16,13.5],[.70,67,15,12.7],[.84,71,13.2,11.6],[.93,70,9.5,9.3],[.97,65,6,6]];
      const rings=stations.map(([v,top,cx,rx])=>Array.from({length:28},(_,j)=>{
        const a=tau*j/28,u=power(Math.cos(a),.69),s=power(Math.sin(a),.53);
        const center=side<0?cx:w-cx;return[center+rx*u,d*v,12+(top-12)*(.5+.5*s)]
      }));solid(rings,color,cloth);
    }arm(-1);arm(1);
    tuftBand(3,d-29,18,w-6,29,58,color,true);
  }

  const models={kenOrsay:orsay,kenTay:tay,tikaNoe:noe,tikaEve:eve,mdmLilo:lilo,mdmKerala:kerala,skAitana:tileTable,skKaela:kaela};
  if(!Object.hasOwn(models,id))return false;
  const first=g.faces.length;models[id]();
  // Bring padded curves and rounded feet precisely to the manufacturer's external box.
  const faces=g.faces.slice(first),points=new Set(faces.flatMap(f=>[f.a,f.b,f.d]));
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(const p of points)for(let k=0;k<3;k++){low[k]=Math.min(low[k],p[k]);high[k]=Math.max(high[k],p[k])}
  const scale=[w,d,h].map((value,k)=>value/(high[k]-low[k]));
  for(const p of points)for(let k=0;k<3;k++)p[k]=(p[k]-low[k])*scale[k];
  for(const f of faces){const n=f.n.map((v,k)=>v/scale[k]),mag=Math.hypot(...n)||1;f.n=n.map(v=>v/mag)}
  return true;
}

function buildStudioA(g,item){
  const key=item.product||item.key;
  if(!["ikeaTolkningBench","ikeaSandaredPouf","sklumTeresia"].includes(key))return false;
  const {w,d,h}=item, start=g.faces.length;
  const tau=2*Math.PI;
  function circle(x,y,z,rx,ry,count){
    return Array.from({length:count},(_,i)=>[x+rx*Math.cos(tau*i/count),y+ry*Math.sin(tau*i/count),z]);
  }
  function skin(rings,color){
    g.face(rings[0].slice().reverse(),color);
    for(let j=1;j<rings.length;j++)for(let i=0;i<rings[j].length;i++){
      const k=(i+1)%rings[j].length;
      g.face([rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],color);
    }
    g.face(rings[rings.length-1],color);
  }
  if(key==="ikeaTolkningBench"){
    const cane="#bb956b",dark="#ac855d",binding="#d1ae7b",sand="#c8a67c";
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const x=sx<0?5.1:w-5.1,y=sy<0?4.4:d-4.4;
      skin([circle(x+sx*.7,y+sy*.5,0,1.35,1.35,10),circle(x,y,h*.48,1.9,1.9,10)],cane);
    }
    const ring=(inset,z)=>{
      const rad=3.2,points=[];
      for(const [x,y,angle] of [[w-inset-rad,inset+rad,-90],[w-inset-rad,d-inset-rad,0],[inset+rad,d-inset-rad,90],[inset+rad,inset+rad,180]]){
        for(let a=0;a<=3;a++){
          const t=(angle+a*30)*Math.PI/180;points.push([x+rad*Math.cos(t),y+rad*Math.sin(t),z]);
        }
      }
      return points;
    };
    skin([ring(2,h*.46),ring(.8,h*.52),ring(.6,h-3)],cane);
    skin([ring(.5,h-3.5),ring(0,h-2.9),ring(0,h-1),ring(.8,h)],sand);
    for(let z=h*.53;z<h-3.6;z+=2.3){
      skin([ring(.51,z),ring(.35,z+.32),ring(.57,z+.72)],binding);
    }
    const lower=h*.53,upper=h-3.6;
    for(const y of [.48,d-.48])for(let x=4.4;x<w-4.1;x+=3){
      const panel=[[x,y,lower],[x+.52,y,lower],[x+.88,y,upper],[x+.35,y,upper]];
      g.face(y<d/2?panel:panel.reverse(),dark);
    }
    for(const x of [.52,w-.52]) for(let y=4.2;y<d-4;y+=2.8){
      const panel=[[x,y,lower],[x,y+.48,lower],[x,y+.65,upper],[x,y+.12,upper]];
      g.face(x>w/2?panel:panel.reverse(),dark);
    }
    // Fine warp and weft of the hinged top, parallel to the edges.
    for(let x=3;x<w-3;x+=2.5){
      g.face([[x,2.5,h],[x+.35,2.5,h],[x+.35,d-2.5,h],[x,d-2.5,h]],binding);
    }
    for(let y=3;y<d-2;y+=2.9){
      g.face([[2.4,y,h],[w-2.4,y,h],[w-2.4,y+.3,h],[2.4,y+.3,h]],dark);
    }
  }else if(key==="ikeaSandaredPouf"){
    // Knit follows the changing profile and gathers around the top of the cushion.
    const profile=[[0,.69],[.022,.79],[.063,.89],[.13,.96],[.23,.99],[.32,1],[.42,.995],[.52,.98],[.62,.955],[.72,.92],[.80,.865],[.865,.79],[.92,.675],[.96,.54],[.982,.39],[.995,.22],[1,.075]];
    const threads=["#c5b39c","#cfbfa6","#c4b39f","#bcae9c","#d1c0a6"];
    const n=40, rings=profile.map(([z,r],j)=>Array.from({length:n},(_,i)=>{
      const a=tau*(i+(r===1?0:(j%2)*.23))/n;
      const relief=r===1&&i%(n/4)===0?1:1-((i+j)%2)*.012;
      return[w*(.5+.5*r*relief*Math.cos(a)),d*(.5+.5*r*relief*Math.sin(a)),z*h];
    }));
    g.face(rings[0].slice().reverse(),threads[3]);
    for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
      const k=(i+1)%n,p=rings[j-1],q=rings[j];
      const col=threads[(i+2*j+Math.floor(i/3))%threads.length];
      g.face([p[i],p[k],q[k],q[i]],col);
    }
    g.face(rings[rings.length-1],threads[0]);
  }else{
    const amber="#b18a65",light="#c19b74",edge="#a17b58",drawer="#b9946e";
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const baseX=sx<0?3.4:w-3.4,baseY=sy<0?3.2:d-3.2;
      const legLevels=[[0,0,1.25],[.04,.28,1.55],[.16,.95,1.32],[.51,2.2,1.45],[.76,1.8,1.95],[.89,.8,2.35],[1,0,2.52]];
      skin(legLevels.map(([t,move,r])=>circle(baseX-sx*move,baseY-sy*move,58*t,r,r*.88,10)),amber);
    }
    g.box(1.5,1.2,61.4,w-3,d-3.1,15.8,amber);
    g.box(0,0,h-2.9,w,d,2.9,light,.48);
    const fy=d-1.6;
    for(let side=0;side<2;side++){
      const x=3.2+side*(w-6.4)/2,sw=(w-6.4)/2-.5;
      g.box(x,fy,63.5,sw,.78,11.9,drawer);
      g.box(x+1.4,fy+.8,64.8,sw-2.8,.15,9.2,light);
      g.ellipsoid(x+sw/2,d-1.02,69.4,1.15,1,1.15,edge);
    }
    for(let i=0;i<24;i++){
      const xx=t=>2.3+(w-4.6)*t;
      const zz=t=>57.8+3.1*Math.sin(Math.PI*t)**.8+1.1*Math.sin(3*Math.PI*t)**2;
      const l=i/24,r=(i+1)/24;
      g.face([[xx(l),fy,zz(l)],[xx(l),fy,64],[xx(r),fy,64],[xx(r),fy,zz(r)]],amber);
    }
  }
  const tag=key==="ikeaSandaredPouf"?3:2;
  for(let j=start;j<g.faces.length;j++)g.faces[j].richMaterial=tag;
  return true;
}
function buildStudioB(g,item){
  const key=item.product||item.key;
  const {w,d,h}=item;
  const cloth=3,wood=2,metal=6;
  function tagged(kind,operation){
    const first=g.faces.length;
    operation();
    for(let i=first;i<g.faces.length;i++)g.faces[i].richMaterial=kind;
  }
  const box=(x,y,z,width,depth,height,color,kind,r=0)=>tagged(kind,()=>g.box(x,y,z,width,depth,height,color,r));
  const face=(points,color,kind)=>tagged(kind,()=>g.face(points,color));
  const cyl=(x,y,z,rx,ry,height,color,kind,n=32)=>tagged(kind,()=>g.cylinder(x,y,z,rx,ry,height,color,n));
  function landskrona(){
    const fern="#929b85",shadow="#818a78",wool="#a2aa96";
    for(const x of [7,w-7])for(const y of [7,d-7]){
      cyl(x,y,0,2.55,2.55,14.4,"#c4a57f",wood,16);
      cyl(x,y,14.4,2.65,2.65,.7,"#696961",metal,16);
    }
    box(2,0,15,w-4,d,16,shadow,cloth,2);
    box(11,d-12,29,w-22,12,42,fern,cloth,3);
    for(const x of [0,w-12]){
      box(x,0,15,12,d,49,fern,cloth,3.4);
      box(x+1.6,2,62.5,8.8,d-4,1.5,wool,cloth,.65);
    }
    function tuftedPanel(x,width,back){
      const len=back?37:61, nx=24, ny=back?8:16, countY=back?2:3;
      const x0=x+.4, span=width-.8;
      const point=(u,v,raised)=>{
        const gx=Math.cos(Math.PI*4*u)**16,gy=Math.cos(Math.PI*countY*v)**16;
        const edge=Math.min(u*span,(1-u)*span,v*len,(1-v)*len);
        const roll=Math.min(1,Math.max(0,edge/3));
        const dip=(gx*.55+gy*.55+gx*gy*1.6)*roll;
        const layer=raised?1.5+roll*2-dip:0;
        return back?[x0+u*span,d-21+v*10-layer,40+v*len]:[x0+u*span,.5+v*len,40.5+layer];
      };
      const grid=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>point(i/nx,j/ny,true)));
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)face([grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],wool,cloth);
      const outline=[...grid[0],...grid.slice(1).map(a=>a[nx]),...grid[ny].slice(0,-1).reverse(),...grid.slice(1,-1).reverse().map(a=>a[0])];
      const underside=outline.map(([px,py,pz])=>back?[px,Math.min(d-1,py+8),pz]:[px,py,30.3]);
      for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;face([outline[i],underside[i],underside[j],outline[j]],fern,cloth)}
      face(underside.slice().reverse(),shadow,cloth);
      if(back)box(x+.7,d-12,h-3,width-1.4,10,3,wool,cloth,1.35);
    }
    for(let i=0;i<2;i++){const width=(w-24)/2;tuftedPanel(12+i*width,width,false);tuftedPanel(12+i*width,width,true)}
  }
  function fjallbo(){
    const steel="#323432",wire="#454742",pine="#a4825e",post=2;
    box(0,0,h-2.5,w,d,2.5,pine,wood,.42);
    const doorTop=30.2,low=9;
    for(const y of [1.2,d-3.2]){
      for(const x of [1.2,w/2-1,w-3.2]){box(x,y,.7,post,post,h-3.2,steel,metal);box(x-.1,y-.1,0,2.2,2.2,1,steel,metal,.2)}
      for(const z of [low,doorTop,h-4.4])box(1.2,y,z,w-2.4,post,1.9,steel,metal);
    }
    box(2,2,low+.7,w-4,d-4,1.1,"#393c39",metal);
    box(2,2,doorTop,w-4,d-4,1.35,pine,wood,.3);
    // Flat ribbons cross inside each door, leaving true openings through the expanded metal.
    function mesh(x0,x1,z0,z1,map){
      const width=x1-x0,height=z1-z0,band=.23,spacing=3.2;
      for(const sign of [1,-1])for(let shift=-height;shift<=width;shift+=spacing){
        const start=Math.max(0,-shift),end=Math.min(height,width-shift);
        if(end-start<.4)continue;
        const a=x0+shift+start,b=x0+shift+end;
        const za=z0+(sign>0?start:height-start),zb=z0+(sign>0?end:height-end);
        face([map(a,za),map(Math.min(x1,a+band),za),map(Math.min(x1,b+band),zb),map(b,zb)],wire,metal);
      }
    }
    const cell=(w-6)/4;
    for(let i=0;i<4;i++){
      const x=3+i*cell+.2,breadth=cell-.4,y=d-2.4;
      for(const z of [low+1,doorTop-1.7])box(x,y,z,breadth,1.35,1.3,steel,metal);
      for(const dx of [x,x+breadth-1.25])box(dx,y,low+1,1.25,1.35,doorTop-low-1.4,steel,metal);
      mesh(x+1.25,x+breadth-1.25,low+2,doorTop-1.7,(u,v)=>[u,y+.77,v]);
      const handle=i%2===0?x+breadth-3.3:x+2.4;
      box(handle,y+.95,doorTop-5,.9,1.40,3.2,"#62615b",metal,.2);
    }
    for(const side of [2.1,w-2.1]){
      for(const z of [low,doorTop,h-4.4])box(side-.85,2,z,1.7,d-4,2,steel,metal);
      mesh(3,d-3,low+2,h-3,(u,v)=>[side,u,v]);
    }
  }
  function stockholm(){
    const top="#d9bb90",end="#c8a87f",stem="#d6b385",cx=w/2,cy=d/2;
    // Revolved bevels at each edge reproduce the layered pine disks.
    function turn(profile,color){
      const rings=profile.map(([z,r])=>Array.from({length:48},(_,j)=>{
        const a=Math.PI*2*j/48;return[cx+r*Math.cos(a),cy+r*Math.sin(a),z];
      }));
      face(rings[0].slice().reverse(),color,wood);
      for(let k=0;k<rings.length-1;k++)for(let j=0;j<48;j++){
        const q=(j+1)%48;face([rings[k][j],rings[k][q],rings[k+1][q],rings[k+1][j]],color,wood);
      }
      face(rings[rings.length-1],color,wood);
    }
    turn([[0,17.5],[.4,18.35],[1,18.5],[2.9,18.5],[3.45,18.1],[3.65,17.6]],end);
    turn([[3.64,4.1],[4,4.2],[h-3,4.2]],stem);
    turn([[h-3,19.4],[h-2.65,19.9],[h-2.1,20],[h-.55,20],[h-.15,19.7],[h,19.25]],top);
  }
  if(key==="ikeaLandskrona")landskrona();
  else if(key==="ikeaFjallbo198")fjallbo();
  else if(key==="ikeaStockholm40")stockholm();
  else return false;
  return true;
}
