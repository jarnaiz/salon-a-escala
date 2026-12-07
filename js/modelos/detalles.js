function buildFurnitureDetails(g,item,scheme){
  const key=item.product||item.key;
  if(!["tvPale","tvWalnut","sideWalnut","sideOak","shelf40","shelf80","vittsjo"].includes(key))return false;
  const {w,d,h}=item;
  const wood=2,metal=6,paint=12,glass=13,paper=0,ceramic=4;
  const tau=2*Math.PI;
  function tagged(kind,operation){
    const from=g.faces.length;operation();
    for(let i=from;i<g.faces.length;i++)g.faces[i].richMaterial=kind;
  }
  const board=(x,y,z,width,depth,height,c,m=wood,r=0)=>tagged(m,()=>g.box(x,y,z,width,depth,height,c,r));
  const panel=(verts,c,m)=>tagged(m,()=>g.face(verts,c));
  const tube=(a,b,r,c,m)=>tagged(m,()=>g.rod(a,b,r,c));
  function spunY(x,y,z,profile,col){
    const ring=([along,rad])=>Array.from({length:16},(_,i)=>[x+rad*Math.sin(tau*i/16),y+along,z+rad*Math.cos(tau*i/16)]);
    const sections=profile.map(ring);
    panel(sections[0].slice().reverse(),col,wood);
    for(let k=1;k<sections.length;k++){
      for(let i=0;i<16;i++){const j=(i+1)%16;panel([sections[k-1][i],sections[k-1][j],sections[k][j],sections[k][i]],col,wood)}
    }
    panel(sections[sections.length-1],col,wood);
  }
  function carcass(base,depth,colour,insides,television){
    const t=1.8;
    board(0,0,base,t,depth,h-base,colour);
    board(w-t,0,base,t,depth,h-base,colour);
    board(t,0,base,w-2*t,depth,t,colour);
    board(t,.35,base+t,w-2*t,.45,h-base-2*t,insides);
    if(television){
      // Split the rear edge of the top panel at the cable notch instead of marking the surface.
      const notch=12.4,cut=2.8;
      board(t,cut,h-t,w-2*t,depth-cut,t,colour);
      board(t,0,h-t,(w-notch)/2-t,cut,t,colour);
      board((w+notch)/2,0,h-t,(w-notch)/2-t,cut,t,colour);
      board((w-notch)/2+.2,.4,h-1.5,notch-.4,cut-.4,.55,"#44433c",paint);
    }else board(t,0,h-t,w-2*t,depth,t,colour);
  }
  function besta(){
    const high=key==="sideWalnut",pale=key==="tvPale";
    const shell=pale?"#cfc4ad":"#51473c",insides=pale?"#afa48f":"#443c34",legs=pale?"#c7bba2":"#4b4038";
    const colours=pale?["#d9cdb6","#d4c8b3"]:["#896b53","#83654e"];
    const leg=10,t=1.8,gd=1.8;
    for(const x of [2.5,w-6.9])for(const y of [2.1,d-7.5]){
      board(x,y,.24,4.4,4.4,leg-.24,legs,wood,.33);
      board(x+.45,y+.45,0,3.5,3.5,.3,"#59544a",paint);
    }
    tagged(metal,()=>g.cylinder(w/2,6,0,.9,.9,leg,"#6a6960",12));
    carcass(leg,d-gd,shell,insides,!high);
    board(w/2-.8,.55,leg+t,1.6,d-gd-1.2,h-leg-2*t,insides);
    board(.45,d-2.1,leg+.25,w-.9,.27,h-leg-.5,"#514b42",paper);
    const sub=high?48.5:h-leg;
    for(let j=0;j<2;j++){
      const x=.27+w*j/2,width=w/2-.54;
      board(x,d-gd,leg+.23,width,gd,sub-.55,colours[j],wood,.38);
      if(high)board(x,d-gd,leg+sub+.13,width,gd,h-leg-sub-.45,colours[j],wood,.36);
    }
  }
  function tonstad(){
    const oak="#b8956b",light="#c3a179",inner="#93805f",edge="#b68f66";
    const t=2.1,rear=1.25,front=d-2.35,base=7.7,split=h-19.0;
    for(const x of [1.2,w-5.15])for(const y of [1.1,front-4.25])board(x,y,0,3.95,3.9,base+.4,edge,wood,.4);
    board(1.45,1.2,base-1.6,w-2.9,front-1.3,2.1,oak,wood,.4);
    board(.65,rear,base,t,front-rear,h-base-1.75,oak);
    board(w-.65-t,rear,base,t,front-rear,h-base-1.75,oak);
    board(.65,rear,base,w-1.3,front-rear,t,oak);
    board(t,rear,base+t,w-2*t,.5,h-base-2*t,inner);
    board(0,0,h-2.1,w,front+.25,2.1,light,wood,.44);
    board(1.3,front-1.8,base+1.25,w-2.6,.3,h-base-3,"#766347",paper);
    for(let j=0;j<2;j++){
      const x=1.65+j*(w-3.3)/2,pw=(w-3.3)/2-.27;
      board(x,front-1.45,base+1.68,pw,1.5,split-base-1.94,oak,wood,.37);
      board(x,front-1.45,split+.11,pw,1.5,h-2.45-split,light,wood,.37);
      const cap=[[0,.76],[.36,.76],[.59,.57],[1.18,.72],[1.38,1.32],[1.93,1.68],[2.16,1.57],[2.30,1.10]];
      spunY(j?x+4.0:x+pw-4.0,front+.05,split-5.25,cap,"#a78860");
      spunY(x+pw*.5,front+.05,(split+h-2.3)/2,cap,"#ab8b61");
    }
  }
  function bookcase(){
    const t=1.8,plinth=7,walnut="#806449",lip="#907052",side="#806248";
    board(0,0,0,t,d,h,side);board(w-t,0,0,t,d,h,side);
    board(t,.32,plinth,w-2*t,.43,h-plinth-t,"#785e45");
    board(t,d-3.6,0,w-2*t,1.9,plinth,walnut);
    board(t,.1,h-t,w-2*t,d-.1,t,walnut);
    const shelf=(n)=>plinth+n*(h-t-plinth)/6;
    const bookColours=["#3d5751","#746347","#aa8160","#ac8f73","#805e4f","#525e61","#a29a82","#606441","#725345","#927953","#6b7580"];
    function hardcover(x,y,z,bw,bd,bh,tint,seed){
      const cover=.16,endpaper=seed%3===0?"#d0c3a6":"#ddd3bb";
      board(x+cover,y+.14,z+.18,bw-2*cover,bd-.66,bh-.36,endpaper,paper);
      board(x,y,z,cover,bd,bh,tint,paper);board(x+bw-cover,y,z,cover,bd,bh,tint,paper);
      // Rounded spine, shoulders, and separate endpapers distinguish real book boards.
      const outline=[[x,y+bd-.83],[x+.08*bw,y+bd-.26],[x+.26*bw,y+bd],[x+.71*bw,y+bd],[x+.92*bw,y+bd-.19],[x+bw,y+bd-.83]];
      for(let j=1;j<outline.length;j++){
        const [a,b]=[outline[j-1],outline[j]];
        panel([[...a,z],[...a,z+bh],[...b,z+bh],[...b,z]],tint,paper);
      }
      panel(outline.map(p=>[...p,z+bh]),tint,paper);
      const foil=seed%2?"#cbb892":"#bfa47c",front=y+bd+.005;
      for(let line=0;line<(seed%3===0?3:1);line++){
        const width=(line===1?.25:.37)*bw,xx=x+(bw-width)/2,zz=z+bh*(.66+.037*line);
        panel([[xx,front,zz],[xx,front,zz+.18],[xx+width,front,zz+.18],[xx+width,front,zz]],foil,paper);
      }
    }
    for(let n=0;n<6;n++){
      const z=shelf(n);
      board(t,.65,z,w-2*t,d-.65,t,walnut);
      board(t+.01,d-.19,z+.13,w-2*t-.02,.19,t-.26,lip);
      // Four tiny exposed pin sockets per bay, recessed into the inner side panel.
      for(const xx of [t+.012,w-t-.012])for(const yy of [4.5,d-4.5])for(let j=1;j<4;j++){
        const zz=z+6+j*3.2;
        const points=Array.from({length:7},(_,i)=>[xx,yy+.15*Math.cos(i*tau/7),zz+.15*Math.sin(i*tau/7)]);
        panel(xx>w/2?points.slice().reverse():points,"#554431",paper);
      }
      const free=w>50&&(n===1||n===4),end=free?w*.54:w-t-1;
      let x=t+1.35;
      for(let idx=0;;idx++){
        const seed=(w+n*29+idx*17)%73,bw=2.6+seed%6*.54,bh=17+(seed%19)*.62,bd=13+seed%6*1.05;
        if(x+bw>end)break;
        hardcover(x,d-bd-1.45-seed%3*.6,z+t,bw,bd,bh,bookColours[(seed+idx)%bookColours.length],seed);
        x+=bw+.15;
      }
      if(free){
        if(n===4)for(let k=0;k<3;k++){
          const width=20-k*1.6,bx=w*.755-width/2+.52*k,by=d-15-k*.55,bz=z+t+k*2.6;
          board(bx,by,bz,width,13,.22,bookColours[5+k],paper);
          board(bx+.28,by+.2,bz+.22,width-.56,12.65,2.02,"#d9ceb5",paper);
          board(bx,by,bz+2.24,width,13,.22,bookColours[5+k],paper);
        }else{
          const cx=w*.78,cy=d*.55,base=z+t,profile=[[0,3.6],[.5,4.15],[3,5.7],[8,6.45],[11,6.3],[13,5.65],[15.2,4.15],[16.5,3.45],[17,3.62],[17.2,3.5],[17.2,2.95],[15.95,3.0]];
          const rings=profile.map(([sz,rr])=>Array.from({length:24},(_,i)=>[cx+rr*Math.cos(i*tau/24),cy+rr*Math.sin(i*tau/24),base+sz]));
          for(let k=1;k<rings.length;k++)for(let i=0;i<24;i++){let j=(i+1)%24;panel([rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i]],"#799084",ceramic)}
          panel(rings[rings.length-1],"#4c635b",ceramic);
        }
      }
    }
  }
  function vittsjo(){
    const cx=w/2,cy=d/2,R=w/2,frame="#c5bba6";
    const ring=(r,z)=>Array.from({length:64},(_,i)=>[cx+r*Math.cos(tau*i/64),cy+r*Math.sin(tau*i/64),z]);
    function annulus(ro,ri,low,high,c){
      const lists=[ring(ri,low),ring(ro,low),ring(ro,high),ring(ri,high)];
      for(let k=0;k<4;k++){const a=lists[k],b=lists[(k+1)%4];for(let i=0;i<64;i++){const j=(i+1)%64;panel([a[i],a[j],b[j],b[i]],c,metal)}}
    }
    for(const angle of [.125,.375,.625,.875]){
      const x=cx+(R-1.2)*Math.cos(angle*tau),y=cy+(R-1.2)*Math.sin(angle*tau);
      board(x-.76,y-.76,.16,1.52,1.52,h-1.08,frame,metal,.33);
      board(x-.67,y-.67,0,1.34,1.34,.21,"#766f61",paint);
    }
    annulus(R-.34,R-1.85,5.05,6.55,frame);
    tagged(paint,()=>g.cylinder(cx,cy,6.05,R-1.20,R-1.20,.85,"#c9beaa",64));
    annulus(R,R-1.44,h-1.47,h-.02,frame);
    // A separate green cut edge catches light, the interior uses the renderer's transparent glass pass.
    annulus(R-.92,R-1.14,h-.43,h-.04,"#a5b6a6");
    panel(ring(R-1.06,h),"#d2e1d8",glass);
  }
  if(key==="sideOak")tonstad();
  else if(key==="shelf40"||key==="shelf80")bookcase();
  else if(key==="vittsjo")vittsjo();
  else besta();
  return true;
}
