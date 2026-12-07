// Las dimensiones exteriores proceden de cada ficha, en centímetros.
// Las divisiones interiores de los configurables interpretan la galería del fabricante.
const tylkoShelving = {
  tylkoArena: { finish: "#d4ccbb", inside: "#c5bca8", plinth: 2, rows: [
    ["door", "door", "drawer", "door", "door"], ["open", "open", "drawer", "open", "open"]
  ] },
  tylkoOliva: { finish: "#657356", inside: "#536449", plinth: 2, rows: [
    ["door","open","door","open","door"], ["open","door","open","door","open"],
    ["open","open","door","open","open"], ["door","open","door","open","door"],
    ["void","open","void","open","open"]
  ] },
  tylkoBiblioteca: { finish: "#554239", inside: "#43332c", plinth: 3, rows: [
    ["door","door","door"], ["open","door","open"], ["open","open","open"],
    ["door","open","open"], ["open","open","open"], ["open","open","open"]
  ] },
  tylkoArcilla: { finish: "#ac7252", inside: "#a16b4b", edge: "#c59976", plinth: 5, rows: [
    ["drawer","open","drawer","open","open","door"], ["open","back","drawer","open","back","door"]
  ] }
};

function buildCatalogAddition(g, item) {
  const key = item.product;
  const shelf = tylkoShelving[key];
  if (!shelf && !["tikaArto","tikaKilim","tikaKeesog","kenGlow","kenLunet","kenTides"].includes(key)) return false;
  const {w,d,h} = item;
  const wood = 2, stone = 4, lacquer = 12;
  function material(type, draw) {
    const start = g.faces.length;
    draw();
    for (let i=start; i<g.faces.length; i++) g.faces[i].richMaterial = type;
  }
  function box(x,y,z,width,depth,height,color,bevel=.35,type=wood) {
    material(type, () => g.box(x,y,z,width,depth,height,color,bevel));
  }
  function face(points,color,type) { material(type, () => g.face(points,color)); }
  function rod(a,b,r,color,type=wood) { material(type, () => g.rod(a,b,r,color)); }
  function disk(z,rx,ry,height,color,type) {
    material(type, () => g.cylinder(w/2,d/2,z,rx,ry,height,color,64));
  }
  function ringSurface(profile,color,type) {
    const rings = profile.map(([z,rx,ry]) => Array.from({length:64}, (_,i) => {
      const t = i*Math.PI/32;
      return [w/2+rx*Math.cos(t),d/2+ry*Math.sin(t),z];
    }));
    face(rings[0].slice().reverse(),color,type);
    for (let n=1; n<rings.length; n++) for (let i=0; i<64; i++) {
      const next = (i+1)%64;
      face([rings[n-1][i],rings[n-1][next],rings[n][next],rings[n][i]],color,type);
    }
    face(rings.at(-1),color,type);
  }
  if (shelf) {
    const {finish,inside,rows,plinth} = shelf, t=2.2;
    const cols=rows[0].length, span=(w-t)/cols, rise=(h-plinth-t)/rows.length;
    const panel=(x,y,z,ww,dd,hh,color=finish)=>box(x,y,z,ww,dd,hh,color,.12,shelf.edge?wood:lacquer);
    panel(3,2,0,w-6,d-5,plinth,inside);
    rows.forEach((row,level) => row.forEach((kind,c) => {
      if (kind==="void") return;
      const x=c*span, z=plinth+level*rise, width=span-t;
      panel(x,0,z,span+t,d,t);
      panel(x,0,z+t,t,d,rise-t);
      if (c===cols-1 || row[c+1]==="void") panel(x+span,0,z+t,t,d,rise-t);
      if (level===rows.length-1 || rows[level+1][c]==="void") panel(x,0,z+rise,span+t,d,t);
      if (kind!=="open") panel(x+t,.3,z+t,width,1,rise-t,inside);
      if (kind==="door" || kind==="drawer") {
        panel(x+t+.18,d-1.6,z+t+.2,width-.36,1.6,rise-t-.45);
        if (kind==="drawer") panel(x+span*.25,d-1.8,z+rise-1.3,span*.48,1.9,.55,inside);
      }
      if (shelf.edge) panel(x,d-.12,z,span+t,.12,t,shelf.edge);
    }));
  } else if (key==="tikaArto") {
    box(0,0,36,w,d,h-36,"#865e43",1.3);
    for (const x of [1.4,w-5.8]) for (const y of [1.4,d-5.8]) {
      box(x,y,0,4.4,4.4,36,"#75513a",.55);
    }
    for (const y of [2,d-3.8]) box(4,y,31,w-8,1.8,5,"#7d563c");
  } else if (key==="tikaKilim") {
    box(0,0,h-4,w,d,4,"#bfa17e",1);
    for (const x of [5,w-5]) for (const y of [4,d-4])
      rod([x,y,1.8],[x+(x<w/2?1:-1),y,h-3],2.65,"#af9474");
    for (const y of [4,d-4]) rod([5,y,8],[w-5,y,8],1.6,"#b59977");
    for (const x of [5,w-5]) rod([x,4,8],[x,d-4,8],1.6,"#b59977");
    for (const x of [5,w-5]) for (const y of [4,d-4]) box(x-1.8,y-1.8,0,3.6,3.6,2,"#ac9170");
  } else if (key==="tikaKeesog") {
    box(0,0,47.5,w,d,2.5,"#735e53",.7,stone);
    const lower=[[12.5,5,0],[47.5,5,0],[47.5,30,0],[12.5,30,0]];
    const upper=[[17,8,47.5],[43,8,47.5],[43,27,47.5],[17,27,47.5]];
    for (let i=0;i<4;i++) face([lower[i],lower[(i+1)%4],upper[(i+1)%4],upper[i]],"#64534a",stone);
    for (const [x,y,length] of [[5,28,16],[19,22,13],[27,14,18],[42,26,10]]) {
      face([[x,y,50],[x+length*.6,y-3,50],[x+length,y-7,50],[x+length*.6,y-2.7,50]],"#c5afa1",stone);
    }
  } else if (key==="kenGlow") {
    ringSurface([[0,14.2,14.2],[1,14.5,14.5],[16,10.8,10.8],[24,8.4,8.4],
      [25,9,9],[26.5,11.8,11.8],[30,14.5,14.5],[34.5,16.3,16.3],[38.3,17,17],[h,16.5,16.5]],"#515b38",lacquer);
  } else if (key==="kenLunet") {
    const clay="#b47e68";
    disk(h-1.5,w/2,d/2,1.5,clay,stone);
    for (const angle of [0,Math.PI]) {
      for (let i=0;i<20;i++) {
        const point=(step,r,z)=>[w/2+r*Math.cos(angle+(step/20-.5)*1.24),d/2+r*Math.sin(angle+(step/20-.5)*1.24),z];
        face([point(i,27,0),point(i+1,27,0),point(i+1,27,h-1.5),point(i,27,h-1.5)],clay,stone);
        face([point(i+1,24,0),point(i,24,0),point(i,24,h-1.5),point(i+1,24,h-1.5)],clay,stone);
        if (i===0 || i===19) {const j=i===0?0:20;face([point(j,24,0),point(j,27,0),point(j,27,h-1.5),point(j,24,h-1.5)],clay,stone);}
      }
    }
  } else if (key==="kenTides") {
    const dark="#644a39",walnut="#82614a",base=12,t=2.4;
    for (const x of [11,w-14]) box(x,4,0,3,d-8,base,dark);
    box(10,6,9,w-20,d-12,3,dark);
    box(0,0,base,w,d-.8,h-base,walnut,1);
    const width=(w-2*t)/4;
    for(let i=0;i<4;i++) {
      const x=t+i*width;
      box(x+.25,d-2,base+t,width-.5,1.7,h-base-2*t,dark);
      for(const f of [.07,.24,.31,.78]) box(x+f*width,d-.45,base+t+.5,1.1,.45,h-base-2*t-1,walnut,.13);
    }
    box(0,0,h-t,w,d,t,walnut,.55);
  }
  return true;
}
