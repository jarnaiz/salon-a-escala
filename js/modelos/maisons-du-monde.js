function buildVarMdm(g,item){
  const key=item.product||item.key,{w,d,h}=item;
  const wood=2,cloth=3,stone=4,metal=6,glaze=12,tau=Math.PI*2;
  if(!["mdmJulian","mdmNono","mdmWayampi","mdmPerseus","mdmTravertino","mdmAssia"].includes(key))return false;
  function tagged(kind,fn){
    const first=g.faces.length;fn();
    for(let t=first;t<g.faces.length;t++)g.faces[t].richMaterial=kind;
  }
  const face=(points,c,k)=>tagged(k,()=>g.face(points,c));
  const box=(x,y,z,sx,sy,sz,c,k,r=0)=>tagged(k,()=>g.box(x,y,z,sx,sy,sz,c,r));
  const power=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
  function oval(cx,cy,z,rx,ry,p=1,n=32){
    return Array.from({length:n},(_,j)=>{const a=tau*j/n;return [cx+rx*power(Math.cos(a),p),cy+ry*power(Math.sin(a),p),z]});
  }
  function join(a,b,c,k){
    for(let j=0;j<a.length;j++){const n=(j+1)%a.length;face([a[j],a[n],b[n],b[j]],c,k)}
  }
  function shell(rings,c,k){
    face(rings[0].slice().reverse(),c,k);
    for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i],c,k);
    face(rings[rings.length-1],c,k);
  }
  function cushion(x,y,z,sx,sy,sz,color,p=.4,slope=0){
    const profile=[[0,.83],[.035,.90],[.12,.965],[.27,1],[.55,1],[.79,.982],[.91,.938],[.98,.78],[1,.43]];
    shell(profile.map(([t,s])=>oval(x+sx/2,y+sy/2+slope*(t-.5),z+sz*t,sx*s/2,sy*s/2,p,28)),color,cloth);
  }
  function julian(){
    const field="#21515c",dark="#1c4650",seat="#2d5963",edging="#42717b";
    for(const x of [7.5,w-7.5])for(const y of [8,d-8]){
      shell([oval(x,y,0,2.1,2.1,.6,12),oval(x+(x<w/2?1:-1),y+(y<d/2?1:-1),9.2,2.8,2.8,.6,12)],"#ac8666",wood);
    }
    box(1.2,1,9,w-2.4,d-2,24,dark,cloth,2.5);
    box(9,d-16,21,w-18,16,53,field,cloth,3);
    for(const x of [0,w-11.5])box(x,0,9.2,11.5,d,51.5,field,cloth,3.2);
    const sw=(w-23)/2;
    for(let j=0;j<2;j++){
      const x=11.5+j*sw;
      cushion(x+.22,1.5,30.6,sw-.44,72,13.7,seat,.31);
      cushion(x+.5,68,39,sw-1,21,47,field,.33,8.2);
      const piping=oval(x+sw/2,37.5,34.3,(sw-.46)/2,36,.31,28);
      join(piping,piping.map(([a,b,c])=>[a,b,c+.23]),edging,cloth);
    }
  }
  function nono(){
    const olive="#767741",shade="#63653a",highlight="#85854c",cx=w/2,cy=37;
    shell([[0,19,19],[1.1,22,22],[3,22,22]].map(([z,rx,ry])=>oval(cx,cy,z,rx,ry)),"#33322c",metal);
    shell([[2.4,19.8,19.8],[4,23.4,23],[10,25.5,24.7],[25,31,30],[34,31.7,30.7]]
      .map(([z,rx,ry])=>oval(cx,cy,z,rx,ry)),shade,cloth);
    cushion(3,0,26,w-6,65,16,olive,.72);
    // Each section rounds the upholstery continuously from arm tip through the backrest.
    const sections=[];
    for(let deg=-130;deg<=130;deg+=5){
      const a=deg*Math.PI/180, t=Math.abs(deg)/130;
      const top=h-26*t*t, low=22-3*t, sx=Math.sin(a), sy=Math.cos(a);
      const cross=[[.88,low],[.977,low+2],[1,low+7],[1,top-5],[.977,top-1.6],[.924,top],[.865,top-.9],[.808,top-4.2],[.775,top-9],[.745,low+5]];
      sections.push(cross.map(([r,z])=>[cx+sx*(w/2)*r,cy+sy*(d-cy)*r,z]));
    }
    face(sections[0].slice().reverse(),olive,cloth);
    for(let i=1;i<sections.length;i++)join(sections[i-1],sections[i],olive,cloth);
    face(sections.at(-1),olive,cloth);
    const rim=oval(cx,32.5,34.4,(w-6)/2,32.5,.72);
    join(rim,rim.map(([a,b,c])=>[a,b,c+.18]),highlight,cloth);
  }
  function wayampi(){
    const iron="#373938",oak="#996e4b",grain="#b58b65",inside="#795b44",dark="#654e3b",t=1.8;
    for(const x of [0,w-t])for(const y of [0,d-t])box(x,y,0,t,t,h,iron,metal);
    const rails=(x,y,z,sx,sy)=>box(x,y,z,sx,sy,t,iron,metal);
    for(const z of [10,h-t]){
      for(const y of [0,d-t])rails(0,y,z,w,t);
      rails(0,0,z,t,d);rails(w-t,0,z,t,d);
    }
    for(const [z,x,end] of [[12,1.8,140.2],[49,1.8,140.2],[86,1.8,140.2],[123,1.8,140.2],[159,1.8,140.2]]){
      box(x,1,z,end-x,d-2,1.55,iron,metal);
    }
    for(const [x,z,top] of [[89,13.5,49],[53,50.5,86],[91,87.5,123],[54,124.5,159],[89,160.5,188.2]]){
      for(const y of [.25,d-2])box(x,y,z,1.65,1.65,top-z,iron,metal);
      rails(x,0,top-1.4,1.65,d);
    }
    function insetCab(x,z,cw,ch,drawer){
      box(x,1,z,cw,1.6,ch,inside,wood);
      for(const xx of [x,x+cw-1.8])box(xx,.9,z,1.8,d-2,ch,oak,wood);
      box(x,.9,z,cw,d-2,1.7,grain,wood);
      box(x,.9,z+ch-1.7,cw,d-2,1.7,grain,wood);
      if(drawer){
        for(let j=0;j<2;j++){
          box(x+1.9,d-3.6,z+2+j*(ch-4)/2,cw-3.8,2,(ch-4)/2-.55,j?oak:grain,wood,.32);
          box(x+cw/2-4,d-1.58,z+8+j*(ch-4)/2,8,.7,.8,dark,metal,.30);
        }
      }else{
        box(x+2,d-3.2,z+1.9,cw*.51,1.7,ch-3.8,grain,wood,.36);
        box(x+cw*.46,d-1.3,z+ch*.42,1,.72,5.7,iron,metal);
      }
    }
    insetCab(2,13.6,86,35.4,false);
    insetCab(92.5,87.6,47.5,35.4,true);
  }
  function perseus(){
    const mango="#8e6346",front="#976c4d",shadow="#674933",cane="#b9946b",weft="#c9aa82",warp="#a7825e",brass="#a8946a";
    for(const x of [8,w-8])for(const y of [6.8,d-6.8]){
      shell([oval(x,y,0,2.4,2.4,.7,12),oval(x,y,7.4,3.1,3.1,.7,12)],mango,wood);
    }
    box(0,0,h-2.3,w,d,2.3,mango,wood,1);
    box(.4,.3,7,w-.8,d-.7,2.1,mango,wood,.55);
    box(1.2,1.1,9,w-2.4,1.15,h-11.4,shadow,wood);
    const door=49.5;
    for(const x of [.4,door,w-door-1.65,w-2.1])box(x,.85,9,1.65,d-2,h-11.3,mango,wood);
    box(2,1,27.9,w-4,d-3,1.8,front,wood,.38);
    for(const x of [2,w-door+1]){
      const width=door-3.2, z=9.4, height=h-z-2.9, near=d-2.6;
      box(x,near-1,z,width,2.15,height,front,wood,.45);
      const px=x+3.3,pz=z+3.1,pw=width-6.6,ph=height-6.2;
      box(px,d-1.40,pz,pw,.36,ph,cane,wood,.3);
      for(let u=.7;u<pw-.5;u+=2.1)face([[px+u,d-1.01,pz],[px+u,d-1.01,pz+ph],[px+u+.46,d-1.01,pz+ph],[px+u+.46,d-1.01,pz]],warp,wood);
      for(let v=.6;v<ph-.45;v+=2.25)face([[px,d-.98,pz+v],[px,d-.98,pz+v+.39],[px+pw,d-.98,pz+v+.39],[px+pw,d-.98,pz+v]],weft,wood);
      const hx=x<w/2?x+width-3:x+2;
      box(hx,d-1.15,z+height*.43,1.1,1.14,5.4,brass,metal,.3);
    }
  }
  function travertino(){
    const ivory="#ddd2bd",line="#c4b79f",honey="#946948";
    // Paired curved mango supports. Closed arc sections keep their open middles visible.
    for(const [cx,dir] of [[w*.27,1],[w*.73,-1]]){
      const slices=[];
      for(let j=0;j<=24;j++){
        const a=(-77+j*154/24)*Math.PI/180;
        const edge=(r,z)=>[cx+dir*r*Math.cos(a),d/2+r*Math.sin(a),z];
        slices.push([edge(19.4,0),edge(22.8,0),edge(22.8,h-3),edge(19.4,h-3)]);
      }
      face(slices[0],honey,wood);for(let i=1;i<slices.length;i++)join(slices[i-1],slices[i],honey,wood);face(slices.at(-1),honey,wood);
    }
    const topShape=(z,inset)=>oval(w/2,d/2,z,w/2-inset,d/2-inset,.65,64);
    shell([topShape(h-3,.75),topShape(h-2.5,0),topShape(h-.4,0),topShape(h,.55)],ivory,stone);
    // Break up the satin top with short, faint mineral bands that stay within the perimeter.
    for(let i=0;i<24;i++){
      const x=14+(i*19%93), y=10+(i*23%38), len=1.6+(i*7%5);
      face([[x,y,h],[x+len,y+.20,h],[x+len*.64,y+.45,h],[x+.4,y+.24,h]],line,stone);
    }
  }
  function assia(){
    const warm="#876042",deep="#775137",rim="#966c4d",cx=w/2,cy=d/2;
    const coords=[[0,12.5],[.35,13.3],[1,13.65],[3,13.9],[8,14],[16,13.6],[25,13.35],[32,13.8],[37.8,15.55],[40.2,17.2],[41.8,17.9],[43.1,18],[44.4,17.9],[45.3,17.55],[46,16.8]];
    const rings=coords.map(([z,r])=>oval(cx,cy,z,r,r,1,48));
    face(rings[0].slice().reverse(),deep,glaze);
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      for(let i=0;i<a.length;i++){
        const n=(i+1)%a.length,v=Math.sin(i*tau/48*7+.2*Math.sin(j*.6))+Math.cos(i*tau/48*11+j*.15);
        const c=j>10?rim:v>1.55?"#8b6447":v< -1.65?"#805a3f":warm;
        face([a[i],a[n],b[n],b[i]],c,glaze);
      }
    }
    face(rings.at(-1),warm,glaze);
  }
  ({mdmJulian:julian,mdmNono:nono,mdmWayampi:wayampi,mdmPerseus:perseus,mdmTravertino:travertino,mdmAssia:assia})[key]();
  return true;
}
