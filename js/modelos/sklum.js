function buildVarSk(g,item){
  const key=item.product||item.key;
  if(!["skCocoSalvia","skTreive","skTasmani","skOlea","skIoanis","skTiyiOliva"].includes(key))return false;
  const {w,d,h}=item, wood=2, fabric=3, painted=12;
  function tagged(kind,draw){
    const start=g.faces.length;draw();
    for(let i=start;i<g.faces.length;i++)g.faces[i].richMaterial=kind;
  }
  const box=(x,y,z,sw,sd,sh,col,kind=wood,r=0)=>tagged(kind,()=>g.box(x,y,z,sw,sd,sh,col,r));
  const cylinder=(x,y,z,rx,ry,height,col,kind=wood)=>tagged(kind,()=>g.cylinder(x,y,z,rx,ry,height,col,32));
  const tapered=(n,p)=>Math.sign(n)*Math.pow(Math.abs(n),p);
  function ring(cx,cy,z,rx,ry,power=1){
    return Array.from({length:32},(_,i)=>{
      const t=i*Math.PI/16;
      return [cx+rx*tapered(Math.cos(t),power),cy+ry*tapered(Math.sin(t),power),z];
    });
  }
  function skin(rings,col,kind){
    tagged(kind,()=>{
      g.face(rings[0].slice().reverse(),col);
      for(let i=1;i<rings.length;i++)for(let j=0;j<rings[i].length;j++){
        const next=(j+1)%rings[i].length;
        g.face([rings[i-1][j],rings[i-1][next],rings[i][next],rings[i][j]],col);
      }
      g.face(rings[rings.length-1],col);
    });
  }
  function pad(x,y,z,sw,sd,sh,col,power=.28,lean=0){
    const outline=[[0,.80],[.055,.92],[.18,.985],[.34,1],[.66,1],[.85,.974],[.96,.9],[1,.75]];
    skin(outline.map(([t,r])=>ring(x+sw/2,y+sd/2+lean*t,z+sh*t,sw*.5*r,sd*.5*r,power)),col,fabric);
  }
  function coco(){
    const moss="#879078",sage="#919b82",cushion="#9ba48c";
    for(const x of [13,w-13])for(const y of [12,d-12])cylinder(x,y,0,2.6,2.6,4.7,"#725a40");
    pad(1.5,1,4.5,w-3,d-2,21.5,moss,.21);
    pad(0,0,5,26,d,60,sage,.43);
    pad(w-26,0,5,26,d,60,sage,.43);
    pad(14,d-26,7,w-28,26,h-7,sage,.33);
    pad(23,1,18.5,w-46,d-24,21.5,sage,.23);
    for(const [x,y,sw,sh,col] of [[30,66,41,32,cushion],[96,72,39,31,sage],[158,66,41,32,cushion]]){
      pad(x,y,31,sw,13,sh,col,.38,8);
    }
  }
  function treive(){
    const bamboo="#c89c64",edge="#b58a57",board=2;
    // Stagger the two columns of shelves and leave their backs open.
    const panels=[[0,0,w,2],[0,38,49,2],[30,74,50,2],[0,107,49,2],[30,158,50,2]];
    const sides=[[0,2,105],[w-board,2,72],[w-board,76,82],[48,2,36],[29,39,35],[48,76,31],[29,109,49]];
    for(const [x,z,sw,sz] of panels){
      box(x,0,z,sw,d,sz,bamboo,wood,.14);
      box(x+.4,d-.1,z+.55,sw-.8,.09,.5,"#d1ac76");
    }
    for(const [x,z,sz] of sides)box(x,.1,z,board,d-.2,sz,edge,wood,.12);
  }
  function tasmani(){
    const browns=["#996e4d","#aa7a53","#956b49","#a57550"];
    box(2.5,2.75,0,135,34.5,6,"#815b40",wood,.24);
    box(0,0,6,w,d-1,69,"#78553c",wood,.6);
    box(0,0,h-2.2,w,d,2.2,"#ac805b",wood,.4);
    const fy=d-1;
    function front(x,z,sw,sh,tone,handleX){
      box(x,fy-.94,z,sw,1.81,sh,tone,wood,.27);
      // Flat dark reveal and rounded inner edge of each cut-in finger pull.
      const pullX=x+sw*handleX-6.6,pullZ=z+sh-4.5;
      box(pullX,fy+.882,pullZ,13.2,.065,1.7,"#5b402b",wood,.03);
      box(pullX+.25,fy+.95,pullZ+.04,12.7,.035,.28,"#be8d64",wood);
    }
    front(.85,6.8,67.5,27.3,browns[0],.68);
    front(.85,34.8,67.5,18.25,browns[1],.24);
    front(.85,53.7,67.5,18.55,browns[2],.77);
    front(69.1,6.8,w-69.95,65.45,browns[3],.2);
  }
  function olea(){
    const oak="#a77d53",cream="#dfd0b9",back="#ddcdb5";
    for(const x of [7.8,w-7.8])for(const y of [9,d-9])cylinder(x,y,0,3.5,3.5,8,oak);
    pad(4,1,6,w-8,d-5,34,"#d1c1a9",.62);
    pad(3,0,26,w-6,d-3,17,cream,.68);
    // A curved continuous rail rises from 60 cm at the arms to 70 cm at the back.
    const sections=44, rings=[];
    const angles=Array.from({length:sections+1},(_,i)=>-.26+(Math.PI+.52)*i/sections);angles.push(0,Math.PI);angles.sort((a,b)=>a-b);
    for(const a of angles){
      const s=Math.sin(a),c=Math.cos(a);
      const top=60+10*Math.max(0,s),fork=Math.max(0,s);
      const cx=w/2+(w/2-4.5)*c,cy=22+(d-22-4.5)*s;
      const bottom=25+6*fork;
      const levels=[[-.72,bottom],[-.96,bottom+2],[-1,bottom+5],[-1,top-4],[-.86,top-1.8],[-.42,top-.35],[0,top],[.42,top-.35],[.86,top-1.8],[1,top-4],[1,bottom+5],[.96,bottom+2],[.72,bottom]];
      rings.push(levels.map(([u,z])=>[cx+4.5*c*u,cy+4.5*s*u,z]));
    }
    skin(rings,back,fabric);
    // Low rim in oak remains visible below the upholstered tub.
    skin([ring(w/2,d/2,5.9,w*.444,d*.445,.57),ring(w/2,d/2,8.8,w*.455,d*.456,.57)],oak,wood);
  }
  function ioanis(){
    const planks=["#b98a60","#c39568","#ae7e55","#c99c70","#b88b62"];
    for(const x of [11,w-11])for(const y of [11,d-11]){
      cylinder(x,y,0,4.8,4.8,.46,"#655541",painted);
      cylinder(x,y,.46,5.5,5.5,25.54,"#b88960");
    }
    for(const y of [12,d-14.8])box(7,y,24.8,w-14,2.8,2.7,"#98734f",wood,.18);
    const count=28,gap=.36,slot=w/count;
    for(let i=0;i<count;i++){
      const left=i*slot+(i>0?gap/2:0),right=(i+1)*slot-(i<count-1?gap/2:0);
      box(left,0,26,right-left,d,h-26,planks[i%planks.length],wood,.24);
    }
  }
  function tiyi(){
    const olive="#626536";
    // Three bulging lobes separated by narrow waists, closed by a level ceramic top.
    const profile=[[0,.73],[.45,.78],[2,.86],[4.2,.95],[6.7,.99],[9,.99],[11.2,.94],[13,.83],[14.4,.68],[15.1,.63],[16,.71],[17.9,.87],[20,.96],[22.5,1],[24.3,.985],[26.4,.92],[28.2,.82],[29.9,.66],[30.6,.62],[31.6,.72],[33.8,.86],[36,.95],[39,1],[42.6,.985],[44,.96],[44.65,.94],[45,.92]];
    skin(profile.map(([z,r])=>ring(w/2,d/2,z,w*r/2,d*r/2)),olive,painted);
  }
  if(key==="skCocoSalvia")coco();
  if(key==="skTreive")treive();
  if(key==="skTasmani")tasmani();
  if(key==="skOlea")olea();
  if(key==="skIoanis")ioanis();
  if(key==="skTiyiOliva")tiyi();
  return true;
}
