// Centimetres measured along the facade, in order from the TV-wall corner (y = 0).
// The two visible jambs and shutter boxes constrain the centre and head in two camera views.
// The curtains cover the outside jambs. Equal leaf widths are a working estimate.
const WINDOW_WALL = {tvGap:53, first:92, pier:29, second:92, head:199, curtainsOpen:false};
function buildRoom3D(g,tvLift=0){
  const ceiling = 260;
  const plaster = "#eeeae1", ceilingPaint = "#f2eee6", trim = "#dfd3bc";
  const frame = "#f4f2e8", metal = "#c6c5ba";
  const box = (...v)=>g.box(...v), face = (points,color)=>g.face(points,color);
  function vwall(x1,y1,x2,y2,z0,z1,color){
    face([[x1,y1,z0],[x1,y1,z1],[x2,y2,z1],[x2,y2,z0]],color);
  }
  function random(seed){
    let n=seed>>>0;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  }
  const rand=random(170219);
  function tint(hex,factor){return "#"+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*factor)).toString(16).padStart(2,"0")).join("");}
  function tile(x,y,w,d){
    const tones=["#e4d8c2","#e2d3b8","#ece4d4","#e7ddc8","#ded0b8","#efe7d6","#e5dac4","#e9e0cf"];
    const color=tones[Math.floor(rand()*tones.length)];
    const z=0.03;
    face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],color);
    // Each stone has a different tone and short irregular mineral veins.
    const patches=Math.round(w*d/900);
    for(let j=0;j<patches;j++){
      const x0=x+w*(.13+.53*rand()),y0=y+d*(.2+.44*rand());
      const sx=w*(.03+.09*rand()),sy=d*(.018+.056*rand());
      face([[x0-sx,y0,.047],[x0,y0-sy,.047],[x0+sx*1.65,y0+sy*.4,.047],[x0+sx*.45,y0+sy,.047]],tint(color,.984+rand()*.031));
    }
    if(w>23&&d>25&&rand()>.12){
      const x0=x+w*(.08+rand()*.2), y0=y+d*(.15+rand()*.65), size=w*(.25+rand()*.32);
      const offset=(rand()-.5)*d*.22, vColor=tint(color,.92+rand()*.052);
      let px=x0,py=y0;
      for(let seg=1;seg<=4;seg++){const nx=x0+size*seg/4,ny=y0+offset*seg/4+(rand()-.5)*d*.04;
        face([[px,py,.067],[nx,ny,.067],[nx,ny+.10,.067],[px,py+.105,.067]],vColor);px=nx;py=ny;}
    }
  }
  box(-3,-3,-4,707,387,4,"#d2c6af");
  for(let row=0;row<8;row++){
    const y=row*50,d=Math.min(49.86,380-y);
    for(let start=row%2?-29:0;start<700;start+=62){let x=Math.max(0,start),right=Math.min(700,start+61.86);if(right>x)tile(x,y,right-x,d);}
  }
  // The long TV wall, the two solid portions around the side door, and the kitchen wall.
  box(-4,-4,0,704,4,ceiling,plaster);
  box(278,0,0,42,15,ceiling,"#ede8de");
  box(0,380,0,445,5,ceiling,plaster);
  box(520,380,0,180,5,ceiling,plaster);
  box(445,380,208,75,5,ceiling-208,plaster);
  box(700,160,0,5,224,ceiling,plaster);
  box(700,0,218,5,160,ceiling-218,plaster);
  box(-4,-4,ceiling,709,389,4,ceilingPaint);
  box(0,0,0,278,1.15,7.4,trim);box(320,0,0,380,1.15,7.4,trim);
  box(277,0,0,1,16,7.4,trim);box(278,15,0,42,1,7.4,trim);box(320,0,0,1,16,7.4,trim);
  box(0,378.9,0,445,1.1,7.4,trim);box(520,378.9,0,180,1.1,7.4,trim);
  box(698.9,160,0,1.1,220,7.4,trim);
  // A single source for the window wall, both frame assemblies, and the curtain rail.
  const fw=WINDOW_WALL, firstStart=fw.tvGap, firstEnd=firstStart+fw.first;
  const secondStart=firstEnd+fw.pier, secondEnd=secondStart+fw.second;
  const head=fw.head, shutterHeight=Math.min(20,ceiling-head-.3);
  const clipY=y=>Math.max(1,Math.min(379,y));
  for(const [a,b] of [[0,firstStart],[firstEnd,secondStart],[secondEnd,380]]){
    if(b<=a)continue;
    box(-7,a,0,7,b-a,ceiling,plaster);box(0,a,0,1.2,b-a,7.4,trim);
  }
  for(const [a,b] of [[firstStart,firstEnd],[secondStart,secondEnd]]){
    const width=b-a,frameWidth=Math.min(4.3,width*.075),m=(a+b)/2;
    box(-7,a,head,7,width,ceiling-head,plaster);
    box(-5.8,a+.25,.25,1,width-.5,head-.5,"#333a39");
    for(const jamb of [a,b-frameWidth])box(-3,jamb,0,3.2,frameWidth,head,frame);
    box(-3,a,0,3.2,width,4.2,frame);
    box(-3,a,head-4.5,3.2,width,4.5,frame);
    box(-2.5,m-1.9,4.2,2.8,3.8,head-8.7,frame);
    box(-2.3,a+frameWidth+.3,5,.45,m-a-frameWidth-2.4,Math.min(118,head*.59),"#3e4542");
    box(-2.3,m+2.1,5,.45,b-m-frameWidth-2.4,Math.min(118,head*.59),"#414644");
    box(-1.5,a+frameWidth+.4,5.6,.5,width-2*frameWidth-.8,1.35,metal);
    box(.25,m+.34,95,1.6,1.5,13.2,"#dcded5");
    box(1.6,m+.58,105,1.35,6.8,1.8,"#e4e2d6");
    box(.3,a-.8,head,5.1,width+1.6,shutterHeight,"#e5e4d9");
    box(4.75,a-.6,head+.3,.8,width+1.2,.65,"#c6c4b8");
    const cordY=b===firstEnd?b-1.5:a+1.5;
    g.rod([1.15,cordY,head-.7],[1.15,cordY,Math.max(60,head-97)],.28,"#b0a798");
    box(.8,cordY-.68,head-99,1.15,1.35,3.4,"#d1c9b8");
  }
  const railZ=Math.min(254,head+55),railNear=clipY(firstStart-22),railFar=clipY(secondEnd+32);
  g.rod([7,railNear,railZ],[7,railFar,railZ],.8,metal);
  function curtain(y0,y1,phase){
    const widths=y1-y0,steps=Math.ceil(widths/2.2);
    const zs=[1.3,15,railZ*.30,railZ*.62,railZ*.90,railZ-.25];
    function point(i,j){const t=i/steps,h=j/(zs.length-1),wave=t*widths/10*Math.PI*2+phase;
      return [8.2+(1.9+.95*(1-h))*Math.sin(wave+.23*(1-h))+.45*Math.sin(3*wave),y0+t*widths+(1-h)*1.45*Math.sin(Math.PI*t*2+phase),zs[j]+(j===0?1.25*Math.sin(wave+.7):0)];}
    for(let i=0;i<steps;i++){let light=.952+.055*Math.cos((i+.5)/steps*widths*Math.PI/5+phase+.5);
      for(let j=0;j<zs.length-1;j++)face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],tint("#e9dfcc",light));}
  }
  if(!fw.curtainsOpen){
    curtain(clipY(firstStart-18),clipY(firstEnd-Math.min(12,fw.first*.15)),.6);
    curtain(clipY(secondStart+Math.min(35,fw.second*.40)),clipY(secondEnd+5),1.3);
  }
  // The door on the sofa wall swings away into the adjoining room.
  box(440,379,0,5,3,212,frame);box(520,379,0,5,3,212,frame);box(440,379,207,85,3,5,frame);
  box(517,384,0,3.2,72,207,"#e4e3dc");
  box(515.8,446,96,1.8,6.7,2,"#acaaa1");
  box(400,384,-3,182,127,3,"#d5c9b5");box(400,505,0,182,3,218,"#d3cfc2");
  box(397,384,0,3,124,218,"#dbd8cd");box(581,384,0,3,124,218,"#d9d5c9");box(399,384,218,185,124,3,"#ded9cf");
  // Context behind the broad opening to the entrance. Its depth is inferred from photographs.
  box(700,-4,-3,281,167,3,"#d3c6b0");box(700,-4,0,281,4,231,"#dedacd");
  box(700,0,229,281,163,3,"#ddd8ce");
  vwall(700,160,980,125,0,230,"#ddd8ce");
  vwall(980,125,980,0,0,230,"#d5d0c3");
  vwall(700,159.2,980,124.1,0,7.2,"#c7bba5");
  box(977.5,0,0,1,125,7.2,"#c8bba7");
  box(976,42,105,2,37,49,"#645139");box(975.6,44,107,.42,33,45,"#648181");
  box(975.12,47,110,.45,15,25,"#997b54");
  // Lowered strip and AC outlets over the hall/kitchen end.
  box(679,242,223,21,138,37,"#e9e6de");box(511,329,223,189,51,37,"#eae7de");
  function grilleX(x,y,z,width,height){box(x-.7,y-.8,z-.8,1,width+1.6,height+1.6,frame);box(x-1.05,y,z,.48,width,height,"#504f46");
    for(let i=2;i<width;i+=3.25)box(x-1.25,y+i,z,.4,.49,height,"#9d9b8d");
    for(let j=1.3;j<height;j+=2.65)box(x-1.3,y,z+j,.43,width,.48,"#b4b2a5");}
  grilleX(700,45,226,71,12);
  function grilleY(x,y,z,w,h){box(x-.6,y-.6,z-.7,w+1.2,.9,h+1.4,frame);box(x,y-.85,z,w,.48,h,"#4f5047");
    for(let i=1.7;i<w;i+=3.5)box(x+i,y-1.12,z,.55,.42,h,"#a4a394");
    for(let j=1.2;j<h;j+=2.5)box(x,y-1.2,z+j,w,.48,.5,"#b6b6aa");}
  grilleY(647,329,230,33,13);
  const ring="#ebe7d8",lit="#fff9dd";
  for(let x of [67,158,251])for(let y of [50,303]){
    g.cylinder(x,y,259.4,4.1,4.1,.48,ring,16);g.cylinder(x,y,259.19,3,3,.22,lit,16);
  }
  // The dining lamp is fixed to the ceiling at the same centre as the existing round table.
  const px=593,py=270,copper="#af7549";
  g.cylinder(px,py,258.2,6.3,6.3,1.8,copper,20);
  g.rod([px,py,258.2],[px,py,219],.27,"#806c56");
  g.cylinder(px,py,216.4,1.9,1.9,3,copper,12);
  g.rod([px,py,217],[px,py,196.4],1.15,copper);
  g.ellipsoid(px,py,192.3,2.5,2.5,4,"#fff3ce");
  function wirePoint(i,r,z,phase=0){const a=i*2*Math.PI/8+phase;return [px+r*Math.cos(a),py+r*Math.sin(a),z];}
  for(let i=0;i<8;i++){
    const waist=wirePoint(i,21,186),bottom=wirePoint(i,17.3,177,.04),waist2=wirePoint(i+1,21,186),bottom2=wirePoint(i+1,17.3,177,.04);
    g.rod([px,py,219],waist,.34,copper);g.rod(waist,waist2,.36,copper);g.rod(waist,bottom,.34,copper);
    g.rod(waist,bottom2,.3,copper);g.rod(bottom,bottom2,.43,copper);
  }
  // Thermostat, switches, access panels and the clock are mounted to the room.
  box(698.7,185,141,1.3,11.5,9.2,"#e4ded0");
  box(698.35,186.5,143.6,.4,8.6,4.1,"#59605a");
  box(698.8,172,112,1.2,17,8,"#f2ede3");
  for(let y=173.3;y<189;y+=5.1)box(698.45,y,113,.38,4,6,"#e5dfd1");
  box(531,378.85,105,12,1.15,7.7,"#e7e1d4");
  box(532.4,378.45,105.8,4.4,.4,6,"#f1ecdf");
  box(537.5,378.45,105.8,4.4,.4,6,"#f1ecdf");
  g.rod([605,378.7,167],[605,379.95,167],12.6,"#d8d2c5");
  g.rod([605,378.5,167],[605,378.75,167],11.7,"#cda860");
  g.rod([605,378.37,167],[603,378.37,173.3],.24,"#ae8d4e");
  g.rod([605,378.36,167],[609.1,378.36,167.4],.29,"#ae8d4e");
  for(const x of [254,368]){
    box(x,.01,223,23,.11,15,"#dcd7cc");
    box(x+.45,.15,223.45,22.1,.11,14.1,"#eeeae1");
  }
  // A single screen at the estimated photogrammetric anchor for all proposals.
  const tvX=TV_CENTER,tvY=28;
  box(tvX-18.7,tvY-7,48+tvLift,37.4,14,1.15,"#343732");
  box(tvX-2.4,tvY-1.6,49.1+tvLift,4.8,3,5.2,"#383b37");
  box(tvX-43,tvY-1.6,50+tvLift,86,3.2,48.5,"#282d2d",.7);
  box(tvX-41.8,tvY+1.61,51.3+tvLift,83.6,.18,45.75,"#252a2b");
  box(tvX-41.8,tvY+1.81,96.5+tvLift,83.6,.08,.31,"#6f7773");
}
// The cabinet sits against the lounge TV wall, on the room side of the entrance grille.
// Local +y faces (shelves) look towards the room; x-min is the broad side seen from the sofa.
const ENTRY_SHELF={id:"estanteriaOriginal",n:"Estantería de madera actual",k:"shelf",x:625,y:3,z:0,w:71,d:40,h:187,r:0,existing:true};
function buildEntryShelf3D(g){
  const x=0,y=0,{w,d,h}=ENTRY_SHELF,t=2.1;
  const board=(a,b,c,l,m,n,colour,r=0)=>g.box(x+a,y+b,c,l,m,n,colour,r);
  const oak="#785338",edge="#8a6244",grain="#715037",inner="#5b432f",recess="#504435";
  board(2,2,.1,w-4,d-4,4.7,inner);
  board(0,0,4.8,t,d,h-4.8,oak);
  board(w-t,0,4.8,t,d,h-4.8,oak);
  board(t,0,5,w-2*t,1.4,h-7,recess);
  const shelfHeights=[5,40.1,76.4,112.7,149,185];
  for(const bottom of shelfHeights){
    board(t,1.4,bottom,w-2*t,d-1.4,t,oak);
    board(t,d-.46,bottom,w-2*t,.47,t,edge);
  }
  board(34.5,1.4,7.1,t,d-1.5,177.9,oak);
  // Boards share a longitudinal grain; the end panel is visible in the view towards the dining area.
  for(let i=0;i<11;i++){
    const ps=[];
    for(let k=0;k<=6;k++){const z=7+k*29.4;ps.push([x-.025,y+3.82+i*3.15+.25*Math.sin(i*1.7+k*.7),z]);}
    for(let k=1;k<ps.length;k++){
      const a=ps[k-1],b=ps[k];
      g.face([a,b,[b[0],b[1]+.19,b[2]],[a[0],a[1]+.19,a[2]]],grain);
    }
  }
  const doors=[[2.3,42.4,32.0,33.5,"#927c5f"],[36.8,78.8,31.7,33.3,"#b0a395"],[2.3,115,32.0,33.3,"#a49b89"]];
  for(const [a,z,l,n,col] of doors){
    board(a,d-2.3,z,l,1.7,n,col,.3);
    board(a+l/2-2.1,d-.55,z+n-3.3,4.2,.5,1.3,inner,.4);
  }
  const spines=["#46514c","#9c7050","#a49a82","#614c41","#b7a383","#495c5c","#815e55"];
  function books(a,z,count){
    for(let i=0;i<count;i++){const width=2.15+(i%3)*.55,hy=19+(i*7)%10;
      board(a,13+(i%4),z,width,21+(i%3),hy,spines[i%spines.length],.2);
      board(a+.26,34.25+(i%4)+(i%3),z+hy-3.2,width-.5,.22,.66,"#beb29b");
      a+=width+.4;
    }
  }
  books(38,151.2,8);books(4,78.7,7);books(39,7.3,7);
  // Small woven planter, with the heart-shaped foliage that appears above this cabinet in both photographs.
  const px=x+25,py=y+20;
  g.cylinder(px,py,h+.2,10.3,9.1,13.2,"#98754d",18);
  for(let k=0;k<4;k++)g.cylinder(px,py,h+1.3+k*3.3,10.45,9.25,.63,"#a48259",18);
  g.cylinder(px,py,h+13.4,9.8,8.9,.3,"#554631",18);
  for(let s=0;s<7;s++){
    const theta=(s*2.399)+.3, reach=8+(s%3)*3.6;
    let last=[px,py,h+13.5];
    for(let i=1;i<=3;i++){
      const t=i/3,a=theta+t*.3,sc=Math.sin(t*1.45);
      const p=[px+Math.cos(a)*reach*sc,py+Math.sin(a)*reach*sc,h+13.7+(7+s%4)*Math.sin(t*1.9)-t*t*(s%2?1.5:4)];
      g.rod(last,p,.20,"#65754a");
      const dir=a+(i%2?-.7:.8),len=4.4+(s+i)%4;
      const tip=[p[0]+len*Math.cos(dir),p[1]+len*Math.sin(dir),p[2]-len*.83];
      const mid=[(tip[0]+p[0])*.5,(tip[1]+p[1])*.5,(tip[2]+p[2])*.5+1.9];
      const left=[mid[0]-2.15*Math.sin(dir),mid[1]+2.15*Math.cos(dir),mid[2]-.74],right=[mid[0]+2.15*Math.sin(dir),mid[1]-2.15*Math.cos(dir),mid[2]-.74];
      g.face([p,left,tip,mid],s%2?"#496541":"#567346");
      g.face([p,mid,tip,right],s%2?"#58734b":"#638154");
      last=p;
    }
  }
}
