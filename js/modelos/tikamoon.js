function buildVarTika(g,item){
  const key=item.product||item.key;
  if(!["tikaSina","tikaArko","tikaPia","tikaVirgile","tikaGeorges","tikaIsaia"].includes(key))return false;
  const {w,d,h}=item;
  const wood=2,stone=4,metal=6,glaze=12,tau=2*Math.PI;
  function tag(mat,draw){const first=g.faces.length;draw();for(let i=first;i<g.faces.length;i++)g.faces[i].richMaterial=mat}
  const face=(p,c,m=wood)=>tag(m,()=>g.face(p,c));
  const box=(x,y,z,a,b,c,col,r=0,mat=wood)=>tag(mat,()=>g.box(x,y,z,a,b,c,col,r));
  const rod=(a,b,r,c,m=wood)=>tag(m,()=>g.rod(a,b,r,c));
  const path=(pts,r,c,m=wood)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,m)};
  const power=(x,k)=>Math.sign(x)*Math.abs(x)**k;
  function ring(cx,cy,z,rx,ry,p=1,n=40){
    return Array.from({length:n},(_,j)=>{const a=tau*j/n;return [cx+rx*power(Math.cos(a),p),cy+ry*power(Math.sin(a),p),z]});
  }
  function shell(rings,col,mat=wood){
    face(rings[0].slice().reverse(),col,mat);
    for(let j=1;j<rings.length;j++){const a=rings[j-1],b=rings[j];for(let i=0;i<a.length;i++){const k=(i+1)%a.length;face([a[i],a[k],b[k],b[i]],col,mat)}}
    face(rings[rings.length-1],col,mat);
  }
  const rounded=(cx,cy,zz,rx,ry,rise,drop,p,col,mat=wood)=>shell([ring(cx,cy,zz,rx-drop,ry-drop,p),ring(cx,cy,zz+drop,rx,ry,p),ring(cx,cy,zz+rise-drop,rx,ry,p),ring(cx,cy,zz+rise,rx-drop,ry-drop,p)],col,mat);
  if(key==="tikaSina"){
    const timber="#b58b64",frame="#bd9770",interior="#987453",cane="#caa977",feet="#373631";
    for(const x of [4.3,w-4.3])for(const y of [3.5,d-3.5])box(x-1.1,y-1.1,0,2.2,2.2,15.2,feet,.2,metal);
    box(0,0,15,w,d,1.8,timber,.25);box(0,0,h-1.8,w,d,1.8,frame,.3);
    for(const x of [0,w/3-1,2*w/3-.5,w-1.7])box(x,0,16.5,1.7,d,h-18.2,timber,.15);
    box(1,0,16.6,w-2,1.3,h-18.1,interior);box(w/3,1,29,w/3-1.3,d-1.4,1.5,timber,.18);
    for(const dx of [.7,2*w/3+.3]){
      const dw=w/3-1, z0=17.1,z1=h-2.1,fy=d-.04;
      box(dx,d-1.55,z0,dw,1.4,z1-z0,cane,.32);
      for(const x of [dx,dx+dw-2.2])box(x,d-1.7,z0,2.2,1.7,z1-z0,frame,.2);
      for(const z of [z0,z1-2.1])box(dx,d-1.7,z,dw,1.7,2.1,frame,.2);
      const x0=dx+2.3,x1=dx+dw-2.3,lo=z0+2.3,hi=z1-2.3;
      for(let z=lo;z<hi-.6;z+=1.32)face([[x0,fy,z],[x0,fy,z+.36],[x1,fy,z+.36],[x1,fy,z]],"#b69265");
      for(let x=x0;x<x1-.6;x+=1.32)face([[x,fy+.01,lo],[x,fy+.01,hi],[x+.3,fy+.01,hi],[x+.3,fy+.01,lo]],"#d1af80");
      for(let x=x0+1;x<x1-1;x+=2.64)for(let z=lo+1;z<hi-1;z+=2.64)
        face([[x,fy+.02,z-.42],[x-.48,fy+.02,z],[x,fy+.02,z+.42],[x+.48,fy+.02,z]],"#927249");
    }
  }else if(key==="tikaArko"){
    const dark="#68452f",edge="#76513a",light="#815c40";
    for(const x of [0,w-6.4])for(const y of [0,d-3.9]){
      box(x,y,0,6.4,3.9,h,dark,.5);
      box(x+.6,y+.4,15.2,5.2,3.1,3.2,edge,.25);
    }
    const base=17, gap=32.3;
    for(let i=0;i<5;i++){const z=base+gap*i;
      box(3.2,1.2,z,w-6.4,d-2.4,3,light,.45);
      box(6.3,2.1,z-1.7,w-12.6,1.6,2.2,edge,.2);
      box(6.3,d-3.7,z-1.7,w-12.6,1.6,2.2,edge,.2);
    }
    for(const x of [1.3,w-4.6])for(const z of [17,49,81,114,146,h-4]){
      box(x,2,z,3.3,d-4,3.1,edge,.3);
    }
  }else if(key==="tikaPia"){
    const cane="#bd915f",rim="#a9794a",pale="#caa375";
    const seat=ring(w/2,28,41.7,28.5,20.5,.78,36);
    path([...seat,seat[0]],1.32,rim);
    for(let j=-10;j<=10;j++){
      const off=j*2.55,span=20.5*Math.sqrt(Math.max(0,1-(off/28.5)**2));
      path([[w/2+off,28-span,42.5],[w/2+off,28,41.9],[w/2+off,28+span,42.5]],.77,pale);
    }
    for(const sx of [-1,1])for(const sy of [-1,1]){
      const x=w/2+sx*23,y=27+sy*16;
      const ends=[[x+sx*3,y+sy*4,0],[x+sx*1.6,y+sy*2.8,16],[x,y,41.8]];
      shell(ends.map(([a,b,z])=>ring(a,b,z,1.25,1.25,1,12)),rim);
    }
    const point=t=>{
      const a=Math.PI*t;
      return [w/2+(w/2-1.3)*Math.cos(a),16+(d-17.3)*Math.sin(a),56+(h-57.3)*Math.sin(a)**1.17];
    };
    const crest=Array.from({length:33},(_,i)=>point(i/32));path(crest,1.3,rim);
    for(let j=0;j<=30;j++){
      const a=j*Math.PI/30,end=point(j/30);
      const root=[w/2+26.4*Math.cos(a),22+23.3*Math.sin(a),41.6];
      path([root,[root[0]*.53+end[0]*.47,root[1]*.54+end[1]*.46,root[2]*.54+end[2]*.46],[...end]],j%3===0?.83:.66,j%3===0?cane:pale);
    }
    for(const sx of [-1,1]){
      path([[w/2+sx*25,8,22],[w/2+sx*26.5,2.6,36],[w/2+sx*29,1.14,47],[w/2+sx*31,4.4,53],[w/2+sx*31.2,16,56]],1.15,rim);
      rod([w/2+sx*23,8,23],[w/2+sx*23,46,22],1.05,cane);
    }
    rod([10,11,20],[w-10,44,23],1.05,cane);rod([w-10,11,20],[10,44,23],1.05,cane);
  }else if(key==="tikaVirgile"){
    const color="#825b41",marble="#d7cbb5";
    rounded(w/2,d/2,h-3,w/2,d/2,3,.6,1,marble,stone);
    for(const x of [27,w-27])for(const y of [21,d-21]){
      const profile=[[0,5.1],[.8,5.55],[3.8,5.15],[10,4.55],[17.5,5.1],[25,5.9],[33,6.25],[h-3,6.2]];
      shell(profile.map(([z,r])=>ring(x,y,z,r,r,1,24)),color);
    }
    for(let j=0;j<11;j++){
      const start=5+j*5.5,x0=18+(j*17)%65,span=10+j%5, y0=start;
      const seg=Array.from({length:6},(_,i)=>[x0+i*span/5,y0+i*1.1+Math.sin(i*1.7+j)*1.3,h]);
      if(seg.every(([x,y])=>((x-w/2)/(w/2-3))**2+((y-d/2)/(d/2-3))**2<1)){
        for(let i=1;i<seg.length;i++){const a=seg[i-1],b=seg[i];face([a,b,[b[0],b[1]+.16,b[2]],[a[0],a[1]+.10,a[2]]],"#b9a78e",stone)}
      }
    }
  }else if(key==="tikaGeorges"){
    const ox=w/2,oy=d/2,clay="#b26142",joint="#d3aa90",oak="#997347";
    const baseW=30,baseD=30.5,height=48.7;
    const contour=(z,rx,ry)=>ring(ox,oy,z,rx,ry,.34,48);
    shell([contour(0,14.6,14.9),contour(.7,baseW/2,baseD/2),contour(height-.8,baseW/2,baseD/2),contour(height,14.8,15)],joint,glaze);
    const closed=contour(0,baseW/2+.06,baseD/2+.06);
    for(let j=0;j<6;j++)for(let i=0;i<closed.length;i+=2){
      const p=closed[i],q=closed[i+1],r=closed[(i+2)%closed.length],mix=(v,s,t)=>[v[0]*(1-t)+s[0]*t,v[1]*(1-t)+s[1]*t];
      const aa=mix(p,q,.13),bb=mix(r,q,.13),lo=.42+j*7.98,hi=lo+7.64;
      for(const [a,b] of [[aa,q],[q,bb]])face([[a[0],a[1],lo],[b[0],b[1],lo],[b[0],b[1],hi],[a[0],a[1],hi]],j%3===1?"#b56547":clay,glaze);
    }
    const tray=(z,r)=>ring(ox,oy,z,r,r,.39,48);
    shell([tray(h-4.3,w/2-1.3),tray(h-3.7,w/2-.7),tray(h-.7,w/2),tray(h,w/2-.25)],oak);
    shell([tray(h-.03,w/2-1.1),tray(h,w/2-1.22)],"#aa8358");
  }else{
    const timber="#ad815a",edge="#9a704d";
    for(const x of [14.8,w-18.2])box(x,0,0,3.4,3.1,h,edge,.24);
    for(const z of [4.4,30.1]){
      box(0,0,z,w,d,2.4,timber,.35);
      for(const x of [14.8,w-18.2])box(x,2.5,z-2.1,3.4,d-4,2.2,edge,.15);
    }
  }
  return true;
}
