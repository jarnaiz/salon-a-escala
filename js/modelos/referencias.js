function buildPhotoFurniture(g,item){
  const k=item.product;
  if(!k||!photoFurnitureKeys.has(k))return false;
  const {w,d,h}=item,metal=6,wood=2,glass=13,cane=19;
  const palette={refDioraTV:"#a55f50",refDioraCab:"#a96455",refTayraTV:"#ab6559",refTayraCab:"#ab6559",refTarifa:"#a95842",refSoan:"#eb7445",refNewport:"#813b53",refArkansas:"#272ab0",refLadmakare:"#c3a477"};
  const colour=palette[k], oak=k==="refLadmakare",woven=k==="refTarifa",finish=oak?wood:woven?12:metal;
  function tagged(m,fn){const n=g.faces.length;fn();for(let i=n;i<g.faces.length;i++)g.faces[i].richMaterial=m}
  const box=(x,y,z,a,b,c,col=colour,m=finish)=>tagged(m,()=>g.box(x,y,z,a,b,c,col));
  const face=(points,col,m)=>tagged(m,()=>g.face(points,col));
  const rod=(a,b,r,col,m)=>tagged(m,()=>g.rod(a,b,r,col));
  function front(poly,y,col,m){face(poly.map(([x,z])=>[x,y,z]),col,m)}
  function ring(x,z,rx,rz,power=2){
    return Array.from({length:48},(_,j)=>{const a=j*Math.PI/24,c=Math.cos(a),s=Math.sin(a);return [x+rx*Math.sign(c)*Math.pow(Math.abs(c),2/power),z+rz*Math.sign(s)*Math.pow(Math.abs(s),2/power)]});
  }
  if(k==="refBarcaldine"){
    const burgundy="#86433e",dark="#6a3733",t=2.1,leg=7,stile=3.5;
    box(0,0,h-t,w,d,t,burgundy,12);
    for(const x of [1,w-1-stile])for(const y of [1,d-stile-1])box(x,y,0,stile,stile,h-t,burgundy,12);
    for(const x of [1,w-2.7])box(x,1.8,leg,1.7,d-4.8,h-leg-t,burgundy,12);
    box(2.4,1.8,leg,w-4.8,1.3,h-t-leg,dark,12);box(2,1,leg,w-4,d-3.5,2.6,burgundy,12);
    const inner=w-2*(1+stile),rise=(h-t-leg-3.2)/3;
    box(4.5,d-4.6,leg+2.6,inner,.7,h-t-leg-2.6,dark,12);
    for(let col=0;col<2;col++)for(let row=0;row<3;row++){
      const x=4.5+inner*col/2+.25,z=leg+3.2+row*rise+.25,cx=x+inner/4,cz=z+rise*.49;
      box(x,d-3.75,z,inner/2-.52,1.55,rise-.53,burgundy,12);
      rod([cx,d-2.2,cz],[cx,d-1.0,cz],.47,"#503932",metal);
      front(ring(cx,cz,.79,.79),d-.65,"#433433",metal);
    }
    return true;
  }
  if(k==="refMixer"){
    const red="#a91c42",rib="#af5367",base=18,t=1.4,fy=d-1.8;
    for(const x of [1.2,w-3.4])for(const y of [1.2,d-3.4])box(x,y,0,2.2,2.2,base,red,metal);
    for(const z of [base,h-t])box(0,0,z,w,d,t,red,metal);
    box(1.3,0,base+t,w-2.6,1,h-base-2*t,"#8e2e46",metal);
    for(const z of [base+28,base+53])box(1.3,1.1,z,w-2.6,d-4,1.15,red,metal);
    for(const x of [0,w-t]){
      for(const y of [0,d-2.1])box(x,y,base+t,t,2.1,h-base-2*t,red,metal);
      face([[x+t/2,2,base+t],[x+t/2,d-2,base+t],[x+t/2,d-2,h-t],[x+t/2,2,h-t]],"#c5b2b6",glass);
      for(let y=2.9;y<d-2.4;y+=1.05)box(x+.4,y,base+t,.25,.11,h-base-2*t,rib,metal);
    }
    for(let side=0;side<2;side++){
      const width=(w-2.6)/2,x=1.3+side*width,low=base+t+.2,high=h-t-.2,b=2.35;
      for(const dx of [x+.15,x+width-b-.15])box(dx,fy,low,b,.95,high-low,red,metal);
      for(const z of [low,high-b])box(x+b,fy,z,width-2*b,.95,b,red,metal);
      const pane=[[x+b+.12,low+b],[x+width-b-.12,low+b],[x+width-b-.12,high-b],[x+b+.12,high-b]];
      front(pane,fy-.3,"#bba8b1",glass);
      for(let xx=x+b+.5;xx<x+width-b-.4;xx+=.95)box(xx,fy-.26,low+b,.11,.10,high-low-2*b,rib,metal);
      const hx=x+(side?1.6:width-1.6),hz=base+(h-base)*.48;
      rod([hx,fy+.95,hz],[hx,d-.28,hz],.63,red,metal);front(ring(hx,hz,1.05,1.05),d-.05,"#bd3554",metal);
      if(!side){front(ring(hx,hz-2.5,.63,.63),d-.7,"#5e4350",metal);rod([hx,d-.65,hz-2.5],[hx-.4,d-.5,hz-4.8],.15,"#9e9167",metal)}
    }
    return true;
  }
  if(oak){
    const t=2.1, bay=(w-3*t)/2;
    for(const x of [0,bay+t,w-t])box(x,0,0,t,d,h);
    for(const x of [t,2*t+bay]){
      for(const z of [8,54,103,151,h-12])box(x,.3,z,bay,d-.6,2,colour,wood);
      box(x,.5,10,bay,.8,44,"#ad8f66",wood);
      for(let i=0;i<2;i++){
        const dx=x+i*(bay/2-.4),depth=d-3.5+i*1.1;
        box(dx,depth,10,bay/2+.4,.95,43.6,i?"#c9ab81":"#bd9d70",wood);
        const pos=dx+(i?4:bay/2-4);
        rod([pos,depth+.95,31],[pos,depth+2.2,31],.78,colour,wood);
      }
    }
    return true;
  }
  const soan=k==="refSoan",newport=k==="refNewport",arkansas=k==="refArkansas",dioraTV=k==="refDioraTV",drawers=k==="refDioraCab",tayra=k.startsWith("refTayra");
  const leg=woven?13:soan||newport?10:15, t=woven?1.9:1.35, frontY=d-1.8;
  const legSize=woven?3.4:soan?2.8:1.8;
  for(const x of [1.1,w-legSize-1.1])for(const y of [1,d-legSize-1]){
    if(soan||woven){const delta=(x<w/2?1:-1)*.6;rod([x+legSize/2+delta,y+legSize/2,leg+.3],[x+legSize/2,y+legSize/2,1.3],legSize/2,woven?"#bc9262":colour,woven?wood:metal);box(x+.45,y+.45,0,legSize-.9,legSize-.9,1.6,woven?"#bc9262":colour,woven?wood:metal)}
    else{box(x,y,.35,legSize,legSize,leg);box(x+.16,y+.16,0,legSize-.32,legSize-.32,.45,"#434039",12)}
  }
  box(0,0,h-t,w,d,t);box(0,0,leg,w,d,t);
  box(t,.1,leg+t,w-2*t,.8,h-leg-2*t);
  for(const x of [0,w-t]){
    if(newport){for(const y of [0,d-2.4])box(x,y,leg+t,t,2.4,h-leg-2*t);face([[x+t/2,2,leg+t],[x+t/2,d-2,leg+t],[x+t/2,d-2,h-t],[x+t/2,2,h-t]],"#b4c6c1",glass)}
    else box(x,0,leg+t,t,frontY,h-leg-2*t);
  }
  const z0=leg+t,z1=h-t,center=(z0+z1)/2;
  box(t,1,center-.6,w-2*t,frontY-2.2,1.2);
  function panelDoor(x,width,shape,index){
    const left=x+.23,right=x+width-.23,low=z0+.22,high=z1-.22,cx=(left+right)/2,cz=(low+high)/2;
    const rx=(right-left)/2-2.5,rz=(high-low)/2-2.7;
    let profile;
    if(shape==="arch"){profile=[[cx-rx,low+2.7],[cx+rx,low+2.7]];const spring=high-2.7-Math.min(rx,rz*1.25);
      for(let j=0;j<=28;j++){const a=j*Math.PI/28;profile.push([cx+rx*Math.cos(a),spring+(high-2.7-spring)*Math.sin(a)])}
    }else if(shape==="capsule"){const radius=Math.min(rx,rz);profile=[];
      for(let j=0;j<=20;j++){const a=j*Math.PI/20;profile.push([cx+rx*Math.cos(a),cz+rz-radius+radius*Math.sin(a)])}
      for(let j=0;j<=20;j++){const a=Math.PI+j*Math.PI/20;profile.push([cx+rx*Math.cos(a),cz-rz+radius+radius*Math.sin(a)])}
    }else if(shape==="tayra"){
      profile=ring(cx,cz,rx,rz,2.15);
      // Alternate a square half and a rounded half, as on the manufacturer's four doors.
      profile=profile.map(([px,pz])=>{const u=(px-cx)/rx,v=(pz-cz)/rz;if((index%2?u:-u)<=0)return [px,pz];const s=1/Math.max(.001,Math.abs(u),Math.abs(v));return [cx+rx*u*s,cz+rz*v*s]});
    }else profile=[[left+2.8,low+3],[right-2.8,low+3],[right-2.8,high-3],[left+2.8,high-3]];
    // A door is a frame around a real opening. Add the rectangle's corner rays so no corner is clipped.
    const rect=[[left,low],[right,low],[right,high],[left,high]],angles=[...profile,...rect].map(([xx,zz])=>Math.atan2(zz-cz,xx-cx));
    const dirs=[...new Set(angles.map(a=>a.toFixed(7)))].map(Number).sort((a,b)=>a-b);
    function boundary(poly,dx,dz){let best=Infinity;
      for(let i=0;i<poly.length;i++){const [ax,az]=poly[i],[bx,bz]=poly[(i+1)%poly.length],ex=bx-ax,ez=bz-az,det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;
        const len=((ax-cx)*ez-(az-cz)*ex)/det,along=((ax-cx)*dz-(az-cz)*dx)/det;
        if(len>0&&along>=-1e-6&&along<=1.000001)best=Math.min(best,len)}
      return [cx+dx*best,cz+dz*best];
    }
    const rim=dirs.map(a=>{const dx=Math.cos(a),dz=Math.sin(a);return [boundary(rect,dx,dz),boundary(profile,dx,dz)]});
    for(let i=0;i<rim.length;i++){const [o,p]=rim[i],[on,pn]=rim[(i+1)%rim.length];front([o,on,pn,p],frontY+.08,colour,finish);face([[p[0],frontY+.08,p[1]],[pn[0],frontY+.08,pn[1]],[pn[0],frontY-.7,pn[1]],[p[0],frontY-.7,p[1]]],colour,finish)}
    if(woven){front(profile,frontY-.65,"#cb9d66",cane)}
    else if(arkansas||newport||soan){front(profile,frontY-.65,"#c0cbc7",glass);
      if(soan)for(let xx=left+3.8;xx<right-3;xx+=1.1)front([[xx,low+3],[xx+.12,low+3],[xx+.12,high-3],[xx,high-3]],frontY-.55,"#deb49b",glass);
    }else{
      // Open metal mesh follows the curved outline of each cut-out.
      for(let xx=left+2.6;xx<right-2.6;xx+=1.3){const zs=[];
        for(let j=0;j<profile.length;j++){const [ax,az]=profile[j],[bx,bz]=profile[(j+1)%profile.length];if((ax<=xx&&xx<bx)||(bx<=xx&&xx<ax))zs.push(az+(bz-az)*(xx-ax)/(bx-ax))}
        if(zs.length>=2){const bottom=Math.min(...zs),top=Math.max(...zs);front([[xx,bottom],[xx+.17,bottom],[xx+.17,top],[xx,top]],frontY-.65,colour,metal)}}
    }
    const handleX=soan||arkansas?left+2.1:index%2?left+2.1:right-2.1;
    if(soan){const plate=[[handleX-1.2,cz-3.8],[handleX-1.2,cz+3.8]];for(let j=0;j<=16;j++){const a=Math.PI/2-j*Math.PI/16;plate.push([handleX-1.2+3.8*Math.cos(a),cz+3.8*Math.sin(a)])}front(plate,d,"#2460ac",metal)}
    else if(newport){rod([index===2?left+2.2:handleX,frontY+.1,cz],[index===2?left+2.2:handleX,d-.85,cz],.55,"#ad8452",metal);front(ring(index===2?left+2.2:handleX,cz,1.1,1.1),d,"#d7aa5d",metal)}
    else if(!woven){box(handleX-.48,frontY+.1,cz-3.8,.96,1.6,7.6,colour)}
  }
  const open=w-2*t,doors=drawers?2:dioraTV?2:tayra?4:woven?2:3,span=dioraTV?open*.51:drawers?open*.53:open;
  if(dioraTV||drawers)box(t+span-.6,1,z0,1.2,frontY-1,z1-z0);
  for(let i=0;i<doors;i++)panelDoor(t+i*span/doors,span/doors,woven||dioraTV?"arch":drawers?"capsule":tayra?"tayra":"rect",i);
  if(drawers){const x=t+span+.3,ww=w-t-x,hh=(z1-z0)/3;for(let j=0;j<3;j++){
    const z=z0+j*hh;box(x,frontY-.8,z+.25,ww,1.05,hh-.5);
    box(x+ww*.34,frontY+.3,z+hh*.72,ww*.32,1.4,.85);
  }}
  return true;
}
