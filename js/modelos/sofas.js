function curvOutline(){
 const points=[];
 for(let j=0;j<96;j++){
   const t=j*Math.PI/48,c=Math.cos(t),s=Math.sin(t);
   const x=Math.sign(c)*Math.pow(Math.abs(c),.78);
   const y=(.83+.19*x)*Math.sign(s)*Math.pow(Math.abs(s),.74)+.34*(1-x*x)-.14*x;
   points.push([x,y]);
 }
 const low=Math.min(...points.map(p=>p[1])),high=Math.max(...points.map(p=>p[1]));
 return points.map(([x,y])=>[(x+1)*113.5,(y-low)*102/(high-low)]);
}
function buildCurv(g){
 const outline=curvOutline(),start=g.faces.length;
 const layers=[[0,.88,"#62694b"],[3,.94,"#6c7457"],[9,.99,"#788061"],[18,1,"#88906f"],[29,.997,"#8c9472"],[35,.978,"#959b7b"],[38,.932,"#909874"],[39,.86,"#919978"]];
 let last=null;
 for(const [z,scale,color] of layers){
   const ring=outline.map(([x,y])=>[113.5+(x-113.5)*scale,54+(y-54)*scale,z]);
   if(last)for(let j=0;j<ring.length;j++){const k=(j+1)%ring.length;g.face([last[j],last[k],ring[k],ring[j]],color)}
   last=ring;
 }
 for(let j=0;j<last.length;j++)g.face([[113.5,54,39],last[j],last[(j+1)%last.length]],"#929a76");
 let prev=null;
 for(let j=0;j<=48;j++){
   const t=j/48,x=34+151*t,y=68+19*Math.sin(Math.PI*t)-3*t;
   const width=Math.min(1,Math.sqrt(Math.max(.001,1-((t-.5)/.5)**2))*2.5);
   const ring=[];
   for(let k=0;k<24;k++){
     const a=k*Math.PI/12,c=Math.cos(a),s=Math.sin(a);
     ring.push([x,y+Math.sign(c)*Math.abs(c)**.78*14*width,38+(16+15*Math.sign(s)*Math.abs(s)**.7)*width]);
   }
   if(prev)for(let k=0;k<24;k++){let n=(k+1)%24;g.face([prev[k],prev[n],ring[n],ring[k]],"#818969")}
   if(j===0||j===48)g.face(j?ring:ring.slice().reverse(),"#818969");
   prev=ring;
 }
 for(let f=start;f<g.faces.length;f++)g.faces[f].richMaterial=3;
}
function foglerParts(draw){
 const modules=[[0,97,"left","back"],[97,97,"right","back"],[97,0,"right","front"]];
 for(const [x,y,side,end] of modules){
   for(const px of [7,86])for(const py of [7,86])draw(x+px,y+py,0,4,4,5,"#544f40",1,2);
   draw(x,y,5,97,97,22,"#82917b",3,3);
   const sx=side==="left"?19:0,sy=end==="front"?19:0;
   draw(x+sx+.6,y+sy+.6,24,76.8,76.8,18,"#a8b19c",4.5,3);
   draw(x+(side==="left"?0:78),y,25,19,97,45,"#9da992",4.4,3);
   draw(x+(side==="left"?19:0),y+(end==="front"?0:78),25,78,19,45,"#a2ac97",4.4,3);
 }
}
function buildFogler(g){
 foglerParts((x,y,z,w,d,h,c,r,mat)=>{const first=g.faces.length;g.box(x,y,z,w,d,h,c,r);for(let n=first;n<g.faces.length;n++)g.faces[n].richMaterial=mat});
}
function buildTailoredSofa(g,item){
  const fogler=["skFoglerRincon","skFoglerEsquina","skFoglerRecto"].includes(item.product);
  if(!fogler && item.product!=="sweeekCurv")return false;
  const tau=2*Math.PI, fabric=3;
  let materialStart=g.faces.length;
  function material(id){for(let i=materialStart;i<g.faces.length;i++)g.faces[i].richMaterial=id; materialStart=g.faces.length}
  function skin(rings,colour){
    for(let j=1;j<rings.length;j++){
      const lower=rings[j-1],upper=rings[j];
      for(let i=0;i<lower.length;i++){
        const k=(i+1)%lower.length;
        g.face([lower[i],lower[k],upper[k],upper[i]],colour);
      }
    }
    g.face(rings[0].slice().reverse(),colour);
    g.face(rings[rings.length-1],colour);
  }
  // A continuous fabric-covered line follows the rounded panel rather than its bounding box.
  function piping(path,centre,radius,colour){
    const tube=path.map(p=>{
      const vx=p[0]-centre[0],vy=p[1]-centre[1],m=Math.hypot(vx,vy)||1;
      return Array.from({length:5},(_,i)=>{
        const a=tau*i/5,n=radius*Math.cos(a);
        return [p[0]+vx/m*n,p[1]+vy/m*n,p[2]+radius*Math.sin(a)];
      });
    });
    for(let i=0;i<tube.length;i++){
      const l=tube[i],r=tube[(i+1)%tube.length];
      for(let j=0;j<l.length;j++){const k=(j+1)%l.length;g.face([l[j],r[j],r[k],l[k]],colour)}
    }
  }
  // Each layer models foam swelling away from its sewn edge. A smaller final ring crowns the seat.
  function padded(x,y,z,w,d,h,r,col,opts={}){
    const cx=x+w/2,cy=y+d/2;
    const shape=[[0,.89],[.045,.95],[.14,.99],[.31,1],[.59,1],[.78,.99],[.89,.955],[.956,.85],[.987,.56],[1,.15]];
    const outline=[];
    for(const [ax,ay,start] of [[w-r,r,-90],[w-r,d-r,0],[r,d-r,90],[r,r,180]]){
      for(let j=0;j<=4;j++){const a=(start+j*22.5)*Math.PI/180;outline.push([ax+r*Math.cos(a)-w/2,ay+r*Math.sin(a)-d/2])}
    }
    // Subdivide the long straight edges so seam tension can gently draw in the fabric.
    const edge=[];
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));
      for(let j=0;j<steps;j++)edge.push([a[0]+(b[0]-a[0])*j/steps,a[1]+(b[1]-a[1])*j/steps]);
    }
    const section=(t,size)=>edge.map(([u,v])=>{
      const along=Math.abs(u/w)>Math.abs(v/d)?v:u;
      const stress=.5+.5*Math.sin(along*.19+Math.sin(along*.11)+t*2.8);
      const pinch=.45*Math.pow(stress,5)*Math.sin(t*Math.PI)**2;
      return [cx+u*(size-pinch*2/w)+(opts.shiftX||0)*(t-.5),cy+v*(size-pinch*2/d)+(opts.shiftY||0)*(t-.5),z+h*t];
    });
    skin(shape.map(([t,s])=>section(t,s)),col);
    if(opts.seam){
      const n=shape.findIndex(([t])=>t>=opts.seam),[t1,s1]=shape[n],[t0,s0]=shape[n-1];
      const size=s0+(s1-s0)*(opts.seam-t0)/(t1-t0);
      piping(section(opts.seam,size),[cx,cy],.14,opts.thread||col);
    }
  }
  // Pinched corners and splayed lower edges give the supplied cushion a soft, resting silhouette.
  function scatter(cx,cy,base,yaw,lean,phase){
    const c=Math.cos(yaw),s=Math.sin(yaw),width=37,height=27;
    function point(u,v,side){
      const bell=Math.max(0,1-u*u)*Math.max(0,1-v*v);
      const body=.8+5.2*Math.pow(bell,.55);
      const ripple=.38*Math.sin(u*11+phase)*Math.pow(Math.abs(v),3)*Math.max(0,1-u*u);
      const lx=u*width*.5*(1-.055*(1-v*v))+.9*v;
      const ly=(v+1)*lean*.5+side*(body+ripple);
      const zz=base+height*(v+1)*.5+.65*Math.cos(u*4+phase)*Math.pow(Math.abs(v),3);
      return [cx+lx*c-ly*s,cy+lx*s+ly*c,zz];
    }
    const n=10,grids=[-1,1].map(side=>Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>point(2*i/n-1,2*j/n-1,side))));
    for(const [side,grid] of grids.entries())for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const verts=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];
      g.face(side?verts.slice().reverse():verts,"#9da88f");
    }
    const edge=grid=>[...grid[0],...grid.slice(1).map(row=>row[n]),...grid[n].slice(0,n).reverse(),...grid.slice(1,n).reverse().map(row=>row[0])];
    const front=edge(grids[0]),back=edge(grids[1]);
    for(let i=0;i<front.length;i++){const j=(i+1)%front.length;g.face([front[i],back[i],back[j],front[j]],"#919d85")}
  }
  if(fogler){
    const modules=item.product==="skFoglerRincon"?[[0,97,0,1],[97,97,1,1],[97,0,1,0]]:[[0,0,1,1]];
    const straight=item.product==="skFoglerRecto",width=straight?78:97;
    for(const [mx,my,right,back] of modules){
      for(const px of [8,width-8])for(const py of [8,89])g.cylinder(mx+px,my+py,0,2.2,2.2,5.5,"#47473e",10);
      material(12);
      padded(mx,my,5,width,97,21,5.1,"#919e87",{seam:.78,thread:"#88967f"});
      const sx=mx+(right?.7:20),sy=my+(back?.7:20);
      padded(sx,sy,24.7,straight?width-1.4:76.3,76.3,17.3,7.3,"#a5b099",{seam:.78,thread:"#99a58e"});
      if(!straight)padded(mx+(right?77.2:0),my+.25,22.8,19.8,96.5,47.2,6.8,"#9ba68f",{seam:.89,thread:"#95a18b"});
      padded(mx+(straight?0:right?.45:19.9),my+(back?77.2:0),23,straight?width:76.6,19.8,47,6.8,"#9ca791",{seam:.89,thread:"#96a08b"});
      if(back)scatter(mx+(straight?39:right?51:43),my+63,41,.08*(right?-1:1),9,right?.8:.15);
      else scatter(mx+63,my+47,40.8,-Math.PI/2+.04,9,1.4);
      material(fabric);
    }
  }else{
    const outline=curvOutline();
    const centre=[113.5,55];
    function section(z,width,depth){
      return outline.map(([x,y])=>[centre[0]+(x-centre[0])*width,centre[1]+(y-centre[1])*depth,z]);
    }
    const sections=[[0,.915,.875],[1.5,.944,.915],[3.7,.969,.943],[7.2,.987,.969],[12,.997,.991],[18,1,1],[24,.999,.998],[29,.994,.986],[33,.982,.961],[35.8,.963,.928],[37.5,.932,.872],[38.5,.87,.78],[39,.71,.62]];
    skin(sections.map(v=>section(...v)),"#8e9774");
    piping(section(33.4,.979,.956),centre,.16,"#85906c");
    // The backrest is an upholstered crescent with rounded tips; its crown rises from the seat.
    const rings=[];
    for(let i=0;i<=48;i++){
      const v=i/48,phi=Math.PI*v,t=(1-Math.cos(phi))/2,spread=Math.sin(phi),tip=Math.max(.015,Math.min(1.0,spread*2.0));
      const x=33.5+154*t,y=67+20*Math.sin(Math.PI*t)-3.5*t,slope=(20*Math.PI*Math.cos(Math.PI*t)-3.5)/154;
      const scale=1/Math.hypot(1,slope),ring=[];
      for(let j=0;j<32;j++){
        const a=tau*j/32,c=Math.cos(a),s=Math.sin(a);
        const across=Math.sign(c)*Math.pow(Math.abs(c),.83)*13.7*tip;
        const zz=38+tip*(13.7+17.3*Math.sign(s)*Math.pow(Math.abs(s),.77));
        ring.push([x-across*slope*scale,y+across*scale,zz]);
      }
      rings.push(ring);
    }
    skin(rings,"#89926f");
    material(fabric);
  }
  return true;
}
