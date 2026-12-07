function buildFurniture3D(g, item, scheme) {
  if (buildCatalogAddition(g,item)) return;
  if(buildPhotoFurniture(g,item)||buildTailoredSofa(g,item)||buildFurnitureDetails(g,item,scheme))return;if(item.product==="skFoglerRincon"){buildFogler(g);return}if(item.product==="sweeekCurv"){buildCurv(g);return}if(buildVarTika(g,item)||buildVarSk(g,item)||buildVarMdm(g,item))return; if(buildStudioA(g,item)||buildStudioB(g,item))return; if(buildMultiShopFurniture(g,item,scheme))return; if(buildApplePair(g,item)||buildRichGreen(g,item)||buildRichArt(g,item)||buildRichFurniture(g,item,scheme)||buildRichAccent(g,item))return;
  const w = item.w || 10, d = item.d || 12, h = item.h || 34;
  const key = item.product || item.key || "";
  const tau = 2 * Math.PI;
  const hex = (color, scale) => {
    const code = parseInt(color.slice(1), 16);
    return "#" + [16, 8, 0].map(shift => Math.max(0, Math.min(255, Math.round(((code >> shift) & 255) * scale))).toString(16).padStart(2, "0")).join("");
  };
  const oak = "#B18A61", walnut = "#79573F", honey = "#AB784B", linen = "#C8BAA7";
  function joinRings(lower, upper, color) {
    for (let j = 0; j < lower.length; j++) {
      const n = (j + 1) % lower.length;
      g.face([lower[j], lower[n], upper[n], upper[j]], color);
    }
  }
  function signPower(n, p) { return Math.sign(n) * Math.pow(Math.abs(n), p); }
  function rim(cx, cy, z, rx, ry, power, segments) {
    return Array.from({length:segments}, (_,j) => {
      const a = tau*j/segments;
      return [cx + rx * signPower(Math.cos(a),power), cy + ry * signPower(Math.sin(a),power), z];
    });
  }
  function stack(rings, color, cap = true) {
    if (cap) g.face(rings[0].slice().reverse(), color);
    for (let j = 1; j < rings.length; j++) joinRings(rings[j-1], rings[j], color);
    if (cap) g.face(rings[rings.length-1], color);
  }
  function pad(x,y,z,sx,sy,sz,color,lean=0,power=.31) {
    const levels = [[0,.83],[.085,.97],[.23,1],[.75,1],[.91,.976],[1,.85]];
    const ry = Math.max(.5,(sy-Math.abs(lean))/2);
    const rings = levels.map(([level,scale])=>rim(x+sx/2,y+sy/2+(level-.5)*lean,z+sz*level,sx*.5*scale,ry*scale,power,16));
    stack(rings,color);
  }
  // The cross-section is sewn from two gently crowned panels and a narrow boxing strip.
  // In backrest mode the padded face points into the room and rakes towards the rear.
  function upholstery(x,y,z,sx,sy,sz,color,back,seed) {
    const count=24;
    const loops=[
      [0,.76],[.05,.90],[.16,.977],[.26,.997],[.41,1],[.65,1],
      [.76,.995],[.84,.974],[.93,.89],[.98,.66],[1,.31]
    ];
    function loop(depth,radius) {
      return Array.from({length:count},(_,j)=>{
        const a=tau*j/count, u=signPower(Math.cos(a),.32), v=signPower(Math.sin(a),.35);
        const ripple=Math.sin(5*a+seed)*.002+Math.sin(9*a-seed)*.0014;
        const nx=u*radius*(1+ripple), nv=v*radius*(1+ripple);
        if(back){
          const heightRatio=.5+.495*nv;
          const lean=.23*heightRatio;
          return [x+sx*(.5+.495*nx), y+sy*(lean+.77*(1-depth)), z+sz*heightRatio];
        }
        const subtleDent=depth>.84?.014*(1-Math.abs(nx))*(1-Math.abs(nv)):0;
        return [x+sx*(.5+.495*nx),y+sy*(.5+.495*nv),z+sz*(depth-subtleDent)];
      });
    }
    stack(loops.map(([depth,scale])=>loop(depth,scale)),color);
    // Slim fabric welt near the lip. It follows the cushion contour as one strip.
    const welt=back?.68:.73;
    const piping=[loop(welt-.009,.998),loop(welt,1.008),loop(welt+.012,.999)];
    stack(piping,hex(color,.93),false);
  }
  function skirt(x,y,z,width,depth,height,color) {
    const folds=[0,.025,.044,.057,.078,.28,.47,.487,.50,.518,.537,.71,.90,.931,.946,.97,1];
    const apron=(u,level)=>{
      const pleat=Math.max(0,1-Math.abs(u-.048)/.029)+Math.max(0,1-Math.abs(u-.50)/.023)+Math.max(0,1-Math.abs(u-.946)/.027);
      return [x+u*width,y+1.95*pleat*(1-level)+.45*level,z+height*level+(1-level)*(.42+.30*Math.cos(u*19))];
    };
    for(let n=1;n<folds.length;n++){
      const a=folds[n-1],b=folds[n];
      g.face([apron(a,0),apron(b,0),apron(b,1),apron(a,1)],color);
    }
    for(const side of [0,1]){
      const xx=x+side*width;
      g.face([[xx,y,z+.44],[xx,y+depth,z+.73],[xx,y+depth,z+height],[xx,y,z+height]],color);
    }
  }
  function legs(sx,sy,z,wood,edge=5,r=2) {
    [[edge,edge],[sx-edge,edge],[edge,sy-edge],[sx-edge,sy-edge]].forEach(([x,y])=>g.rod([x,y,0],[x+(sx/2-x)*.065,y+(sy/2-y)*.06,z],r,wood));
  }
  function sofa() {
    const kivik = !["sofa_biblioteca","sofa_arcilla"].includes(key);
    const bodyDepth = item.k === "chaise" ? 88 : d;
    const front = d-bodyDepth;
    const fabric = ({sofa_patio:"#C8BAA4",sofa_umbria:"#40584A",sofa_olivo:"#93A285",sofa_arcilla:"#AB634D",sofa_azul:"#728A9C",sofa_biblioteca:"#889184"})[key] || linen;
    const arm = kivik ? 25 : 18, seatBottom=kivik?28:30, seatTop=kivik?45:46;
    const count = kivik ? 2 : 3, slot = (w-2*arm)/count;
    const chaise = item.k==="chaise";
    g.box(7,front+7,0,w-14,bodyDepth-14,8,"#413E36");
    pad(0,front,4,w,bodyDepth,seatBottom-2,hex(fabric,.86),0,.22);
    pad(4,d-22,seatBottom-4,w-8,22,h-seatBottom-6,hex(fabric,.89),3);
    if (chaise) {
      pad(w-arm-slot,0,4,slot+arm,d,seatBottom-2,hex(fabric,.91),0,.24);
    }
    if (!kivik) {
      if(chaise){
        skirt(.7,front+.2,2.2,w-arm-slot-1,bodyDepth-1.8,20,hex(fabric,.94));
        skirt(w-arm-slot+.7,.1,2.2,slot+arm-1.4,d-1,20,hex(fabric,.94));
      }else skirt(.7,.1,2.2,w-1.4,d-1,20,hex(fabric,.94));
    }
    for (let n=0;n<count;n++) {
      const x=arm+slot*n, f=chaise&&n===count-1 ? 0 : front;
      upholstery(x+.22,f+.4,seatBottom-.6,slot-.44,d-f-17,seatTop-seatBottom+1,hex(fabric,1.035),false,n+1);
      upholstery(x+.05,d-(kivik?27:32),seatTop-1.5,slot-.1,kivik?26:31,h-seatTop+1.5,hex(fabric,1.01),true,.5+n*1.7);
    }
    for(const x of [0,w-arm]) {
      const y=front+1;
      if(kivik) pad(x,y,18,arm,bodyDepth-1,40,hex(fabric,.97),0,.24);
      else {
        pad(x+1,y+1,13,arm-2,bodyDepth-2,45,hex(fabric,.95),0,.29);
        const head = [];
        for(const [depth,scale] of [[.0,.77],[.025,.97],[.08,1],[.91,1],[.98,.9],[1,.72]]) {
          const ring=Array.from({length:12},(_,i)=>{
            const a=tau*i/12;
            return [x+arm*.5+Math.cos(a)*arm*.5*scale,y+(bodyDepth-1)*depth,55+Math.sin(a)*8.5*scale];
          });
          head.push(ring.reverse());
        }
        stack(head,hex(fabric,1.025));
      }
    }
  }
  function strandmon() {
    const textile="#BA923F", dark="#5E4939";
    legs(w,d,20,dark,11,2.5);
    pad(4,5,16,w-8,d-12,24,hex(textile,.88),0,.36);
    upholstery(9,3,32,w-18,d-25,14,hex(textile,1.055),false,3);
    pad(9,d-33,32,w-18,32,h-32,textile,10,.40);
    for(const left of [true,false]){
      const x=left?0:w-13;
      pad(x,5,30,13,d-16,27,textile,0,.45);
      pad(x+1,d-42,46,11,37,h-49,hex(textile,1.02),13,.53);
    }
    for(const [xx,zz] of [[w*.38,h*.76],[w*.62,h*.76],[w*.5,h*.65]]) g.ellipsoid(xx,d-28+(zz-h*.62)*.14,zz,1.5,.8,1.5,hex(textile,.67));
  }
  function buskbo() {
    const rattan="#C99D62",dark="#A47743";
    legs(w,d,37,dark,8,2.4);
    const outer = [], inner=[];
    for(let i=0;i<=18;i++){
      const a=Math.PI*i/18;
      const cx=w/2-Math.cos(a)*(w/2-2.5), cy=9+Math.sin(a)*(d-12);
      const cz=55+Math.sin(a)*17.5;
      outer.push([cx,cy,cz]);inner.push([w*.5-Math.cos(a)*(w*.42),9+Math.sin(a)*(d*.62),36]);
      if(i){g.rod(outer[i-1],outer[i],2.3,rattan);g.rod(inner[i-1],inner[i],1.4,dark);}
      g.rod(inner[i],outer[i],.8,rattan);
    }
    for(const level of [.17,.32,.47,.62,.77,.91]){
      let last=null;
      for(let i=0;i<outer.length;i++){
        const p=outer[i].map((v,n)=>inner[i][n]+(v-inner[i][n])*level);
        if(last)g.rod(last,p,.53,i%2?rattan:dark);last=p;
      }
    }
    pad(5,2,34,w-10,d-13,5,dark,0,.55);
    for(let i=0;i<8;i++)g.box(10+i*6.5,7,38,.9,d-23,.45,rattan);
  }
  function cabinet() {
    const dark=key==="tvWalnut"||key==="sideWalnut";
    const side=key==="sideOak";
    const wood=dark?walnut:side?oak:"#CEC2A9";
    const base=side?8:7;
    const plinth=hex(wood,.67);
    for(const xx of [4,w-8])for(const yy of [4,d-8])g.box(xx,yy,0,4,4,base,plinth);
    g.box(0,0,base,w,d-2,h-base,wood);
    g.box(1,d-2.25,base+1,w-2,1.1,h-base-2,plinth);
    for(let i=0;i<2;i++) {
      const start=.7+i*w/2, dw=w/2-1.4;
      g.box(start,d-1.6,base+.7,dw,1.6,h-base-1.8,hex(wood,i?.99:1.025));
      if(side) {
        g.box(start+1.8,d-.75,base+2,1.3,.75,h-base-4,hex(wood,.85));
        g.box(start+dw-6,d-1.1,h-9,4,1.1,.6,hex(wood,.62));
      }
      // Long, quiet variations suggest a veneer grain instead of grooves.
      for(let j=0;j<4;j++) {
        const xx=start+dw*(.14+j*.21);
        g.face([[xx,d+.005,base+4],[xx+.17,d+.005,base+4],[xx+.7,d+.005,h-3],[xx+.53,d+.005,h-3]].reverse(),hex(wood,.944+j*.009));
      }
    }
    g.box(0,0,h-1.8,w,d,1.8,hex(wood,1.05));
  }
  function bookcase() {
    const wood=walnut, t=1.8, lip=7;
    g.box(0,0,0,w,1.1,h,hex(wood,.79));
    g.box(0,0,0,t,d,h,wood);g.box(w-t,0,0,t,d,h,wood);
    g.box(t,d-3.2,0,w-2*t,2,lip,hex(wood,.83));
    g.box(0,0,h-t,w,d,t,wood);
    const bookTints=["#314F48","#A78055","#B1A189","#98624E","#626E7E","#C7B793","#4E5142","#7E7150","#88543D"];
    for(let shelf=0;shelf<6;shelf++){
      const z=lip+shelf*(h-lip)/6;
      g.box(t,1,z,w-2*t,d-1,t,hex(wood,1.02));
      let x=t+1.4, n=0;
      while(x<w-5){
        const seed=(shelf*47+n*23+(w>50?7:11))%31;
        const bw=2.1+seed%5*.65, bh=16+(seed%13);
        if(x+bw>w-t-1)break;
        if((shelf===1||shelf===4)&&x>w*.58)break;
        const yd=d-4-(seed%4)*.65, col=bookTints[(shelf*3+n*2+seed)%bookTints.length];
        const depth=13.2+(seed%4)*.88,bottom=z+t;
        // Page block and slightly oversize boards are visible from above or at the end of a row.
        if(n%4===0){
          g.box(x,yd-depth,bottom,bw,depth,bh,col);
          g.face([[x+.25,yd-depth+.23,bottom+bh+.02],[x+bw-.23,yd-depth+.23,bottom+bh+.02],[x+bw-.23,yd-.45,bottom+bh+.02],[x+.25,yd-.45,bottom+bh+.02]],seed%2?"#D3C9AD":"#DDD2BB");
        } else g.box(x,yd-depth,bottom,bw,depth,bh,col);
        if(n%3!==1)g.face([[x+.24,yd+.012,bottom+bh-3],[x+bw-.24,yd+.012,bottom+bh-3],[x+bw-.24,yd+.012,bottom+bh-2.56],[x+.24,yd+.012,bottom+bh-2.56]],"#C8AD80");
        x+=bw+.28;n++;
      }
      if(w>50&&(shelf===1||shelf===4)) {
        const cx=w*.80,cy=d*.52,zz=z+t,vase=shelf===1?"#69867A":"#C19065";
        if(shelf===4){
          for(let n=0;n<3;n++){
            const width=15+n%2*3, bx=cx-width*.5+n*.45;
            const by=d-16-n*.55, bz=zz+n*2.5;
            g.box(bx,by,bz,width,13,2.35,bookTints[(n+4)%bookTints.length]);
            g.box(bx+.20,by+12.99,bz+.27,width-.42,.08,1.73,"#D5C8AF");
          }
        }else{
          const profile=[[0,.50],[1,.61],[3,.77],[8,1],[11,.96],[14,.73],[16,.48],[17,.46],[17.25,.52]];
          stack(profile.map(([az,scale])=>rim(cx,cy,zz+az,7*scale,7*scale,1,18)),vase,false);
          g.face(rim(cx,cy,zz+17.1,3.4,3.4,1,18),hex(vase,.53));
        }
      }
    }
  }
  function holTable() {
    const wood="#A37D54", slat=2.65;
    for(const xx of [0,w-4])for(const yy of [0,d-4])g.box(xx,yy,0,4,4,h-2,wood);
    for(const yy of [1,d-3]){
      for(const zz of [4,h-7])g.box(2,yy,zz,w-4,2,3.5,hex(wood,.91));
      for(let x=5;x<w-6;x+=6.1)g.box(x,yy,8,slat,1.6,h-15,hex(wood,1.03));
      for(let z=10;z<h-7;z+=6.1)g.box(3,yy+.25,z,w-6,1.65,slat,wood);
    }
    for(const xx of [1,w-3]){
      for(const zz of [4,h-7])g.box(xx,2,zz,2,d-4,3.5,hex(wood,.91));
      for(let y=5;y<d-6;y+=6.1)g.box(xx,y,8,1.6,slat,h-15,hex(wood,.98));
      for(let zz=10;zz<h-7;zz+=6.1)g.box(xx+.25,3,zz,1.65,d-6,slat,wood);
    }
    g.box(0,0,h-3,w,4,3,wood);g.box(0,d-4,h-3,w,4,3,wood);
    g.box(0,4,h-3,4,d-8,3,wood);g.box(w-4,4,h-3,4,d-8,3,wood);
    for(let x=5;x<w-6;x+=6.1)g.box(x,3,h-2.5,slat,d-6,2.5,hex(wood,1.05));
    for(let y=5;y<d-6;y+=6.1)g.box(3,y,h-2.6,w-6,slat,2.3,wood);
  }
  function centreTable() {
    if(key==="hol"){holTable();return;}
    if(key==="borgeby"){
      const col="#D5B88C",rx=w/2,ry=d/2;
      g.cylinder(rx,ry,3,rx-1,ry-1,2.3,col,28);
      g.cylinder(rx,ry,h-2.4,rx,ry,2.4,col,32);
      for(let j=0;j<4;j++){
        const a=Math.PI*j/2+Math.PI/4;
        const x=rx+(rx-5)*Math.cos(a),y=ry+(ry-5)*Math.sin(a);
        g.cylinder(x,y,0,2.3,2.3,h-2.4,col,8);
      }
      const a0=tau*.06,a1=tau*.52;
      for(let i=0;i<14;i++){
        const a=a0+(a1-a0)*i/14,b=a0+(a1-a0)*(i+1)/14;
        const x1=rx+(rx-1)*Math.cos(a),y1=ry+(ry-1)*Math.sin(a),x2=rx+(rx-1)*Math.cos(b),y2=ry+(ry-1)*Math.sin(b);
        g.face([[x1,y1,5],[x2,y2,5],[x2,y2,h-2],[x1,y1,h-2]],col);
      }
      return;
    }
    if(key==="vittsjo"){
      const col="#BFAF95";
      for(const z of [3,h-1.6]){
        let prior=null;for(let j=0;j<=24;j++){
          const a=tau*j/24,p=[w/2+(w/2-1)*Math.cos(a),d/2+(d/2-1)*Math.sin(a),z];
          if(prior)g.rod(prior,p,.9,col);prior=p;
        }
      }
      for(let j=0;j<4;j++){
        const a=tau*j/4+Math.PI/4,x=w/2+(w/2-1.5)*Math.cos(a),y=d/2+(d/2-1.5)*Math.sin(a);
        g.box(x-.7,y-.7,0,1.4,1.4,h-1,col);
      }
      g.cylinder(w/2,d/2,3,w/2-1,d/2-1,1.8,hex(col,.95),28);
      // A narrow glass edge and two soft highlights leave the shelf visible in solid rendering.
      for(const a of [.15,1.9]) {
        const p=[w/2+(w*.45)*Math.cos(a),d/2+d*.45*Math.sin(a),h-.2];
        const q=[w/2+w*.45*Math.cos(a+.28),d/2+d*.45*Math.sin(a+.28),h-.2];
        g.rod(p,q,.32,"#C8D5CC");
      }
      return;
    }
    const col="#78583F";
    const rimPts=[];for(let i=0;i<32;i++){
      const a=tau*i/32;
      rimPts.push([w/2+w*.5*Math.cos(a),d/2+d*.5*Math.sin(a)*(1-.18*Math.cos(a)),h-3]);
    }
    // Normalize the asymmetric outline to the manufacturer's overall dimensions.
    let ymin=Math.min(...rimPts.map(p=>p[1])),ymax=Math.max(...rimPts.map(p=>p[1]));
    rimPts.forEach(p=>{p[1]=(p[1]-ymin)*d/(ymax-ymin)});
    stack([rimPts,rimPts.map(p=>[p[0],p[1],h])],col);
    for(const [x,y] of [[w*.24,d*.28],[w*.26,d*.77],[w*.78,d*.48]])g.rod([x,y,0],[w*.5+(x-w*.5)*.89,d*.5+(y-d*.5)*.90,h-3],3.6,hex(col,.9));
  }
  function diningTable() {
    const rx=w/2,ry=d/2,col="#B88853", mustard="#D3AD63", ivory="#E9DFC5";
    for(const xx of [-1,1])for(const yy of [-1,1])g.rod([rx+xx*rx*.63,ry+yy*ry*.63,0],[rx+xx*rx*.53,ry+yy*ry*.53,h-2],2.65,col);
    g.cylinder(rx,ry,h-3,rx-.9,ry-.9,2,col,48);
    const strip=5.2, left=0;
    for(let j=0;j<Math.ceil(w/strip);j++){
      const a=left+j*strip,b=Math.min(w,left+(j+1)*strip);
      const chord=x=>ry*Math.sqrt(Math.max(0,1-((x-rx)/rx)**2));
      const hi=[],lo=[];
      for(let n=0;n<=3;n++){let x=a+(b-a)*n/3;hi.push([x,ry+chord(x),h]);lo.push([x,ry-chord(x),h])}
      const tint=j%2?ivory:mustard;
      g.face([...lo,...hi.reverse()],tint);
      for(const s of [-1,1])for(let n=0;n<3;n++){
        const x=a+(b-a)*n/3,xx=a+(b-a)*(n+1)/3;
        const silk=(p,drop)=>{
          const t=Math.atan2(s*chord(p)/ry,(p-rx)/rx);
          const wave=1-.012*drop-.048*drop**2*(.50+.50*Math.cos(14*t+.35*Math.sin(5*t)));
          const fall=13+4*Math.cos(4*t+.4)+1.25*Math.sin(13*t);
          return [rx+(p-rx)*wave,ry+s*chord(p)*wave,h-fall*drop];
        };
        for(const [top,bottom] of [[0,.35],[.35,.92],[.92,1]]){
          const pts=[silk(x,bottom),silk(xx,bottom),silk(xx,top),silk(x,top)];
          g.face(s>0?pts.reverse():pts,bottom===1?hex(tint,.975):tint);
        }
      }
    }
  }
  function diningChair() {
    const isChild=item.id==="2", col=isChild?"#416971":"#B78754", timber="#BC9766";
    if(isChild){
      for(const xx of [3,w-3]){
        g.rod([xx,d-3,0],[xx,6,h-2],2.6,col);
        g.rod([xx,3,0],[xx,d*.63,h*.54],2.4,col);
      }
      g.box(3,7,h*.54,w-6,d*.61,3,timber,1.2);
      g.box(3,d*.44,h*.29,w-6,d*.48,2.6,timber,1.2);
      g.box(3,3,h-14,w-6,5,13,col,2);
      g.rod([3,d*.57,h*.63],[w-3,d*.57,h*.63],1.7,timber);
      return;
    }
    for(const [xx,yy] of [[4,3],[w-4,3],[4,d-3],[w-4,d-3]]) {
      g.rod([xx,yy,0],[w*.5+(xx-w*.5)*.76,d*.5+(yy-d*.5)*.79,h*.55],1.75,col);
    }
    const seat=rim(w/2,d*.54,h*.515,w*.50,d*.46,.57,26);
    const lip=seat.map(([x,y,z])=>[x,y,z+1.0]);
    joinRings(seat.map(([x,y,z])=>[w*.5+(x-w*.5)*.958,d*.5+(y-d*.5)*.96,z-1.9]),lip,col);
    const depression=rim(w/2,d*.51,h*.514,w*.31,d*.32,.58,26);
    joinRings(lip,depression,hex(col,1.035));g.face(depression,hex(col,1.035));
    const rail=(u,edge,z)=>[w*u,1.05+4.0*(2*u-1)**2+edge,h+z-2.2*(2*u-1)**2];
    for(let j=0;j<7;j++) {
      const u=.09+j*.82/6, x=w*u;
      g.rod([w*.5+(x-w*.5)*.77,9,h*.514],rail(u,2.1,-4.8),1.0,col);
    }
    const sections=12;
    for(let n=0;n<sections;n++){
      const u=n/sections,v=(n+1)/sections;
      const profile=t=>[rail(t,.25,-1),rail(t,1.1,0),rail(t,3.7,-.4),rail(t,4.6,-1.4),rail(t,4.5,-6),rail(t,3.1,-7.1),rail(t,.40,-6.8)];
      const a=profile(u),b=profile(v);joinRings(a,b,col);
      if(n===0)g.face(a,col);if(n===sections-1)g.face(b,col);
    }
  }
  function basket() {
    const c="#B6976A", r=Math.min(w,d)/2;
    for(const [z0,z1,r0,r1] of [[0,h*.1,.76,.85],[h*.1,h*.6,.85,1],[h*.6,h,.995,.95]]){
      joinRings(rim(w/2,d/2,z0,r*r0,r*r0,1,24),rim(w/2,d/2,z1,r*r1,r*r1,1,24),c);
    }
    for(let z=2;z<h;z+=3.4){
      const t=z/h, rr=r*(t<.6?.81+t*.30:1-(t-.6)*.125);
      g.cylinder(w/2,d/2,z,rr,rr,.5,hex(c,.86),20);
    }
    g.cylinder(w/2,d/2,h-1,r*.94,r*.94,1,"#534535",24);
  }
  function kentia() {
    const cx=w/2, cy=d/2, radius=Math.min(12,Math.min(w,d)*.48), potHeight=24;
    const wall="#80644E";
    stack([[0,.70],[1,.75],[potHeight-3,.97],[potHeight-2,1],[potHeight,1]]
      .map(([z,r])=>rim(cx,cy,z,radius*r,radius*r,1,24)),wall,false);
    g.cylinder(cx,cy,potHeight-1.3,radius*.95,radius*.95,.85,"#484235",20);
    const shades=["#496945","#54784B","#567343","#647D49","#406446","#6D824B"];
    // Several stems emerge separately from the nursery pot. Leaflets taper along each pinna.
    for(let j=0;j<12;j++) {
      const a=j*2.39996+.13*Math.sin(j*3), ca=Math.cos(a),sa=Math.sin(a);
      const low=j%3===0, extent=low?35+(j%4)*1.2:16+(j%5)*3;
      const rise=low?h*.67: h-3*(j%5);
      const root=3.4*Math.sin(j+1);
      function spine(t) {
        const bend=extent*(.13*t+.87*t*t), sideBend=2.1*Math.sin(t*Math.PI)*Math.cos(j);
        const vertical=low?Math.sin(t*2.17)/1:Math.sin(t*1.74);
        return [cx+ca*(root+bend)-sa*sideBend,cy+sa*(root+bend)+ca*sideBend,potHeight+(rise-potHeight)*vertical];
      }
      const steps=13;
      const stemRing=(t,r)=>{
        const p=spine(t),a=spine(Math.max(0,t-.005)),b=spine(Math.min(1,t+.005));
        const length=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;
        const dz=(b[2]-a[2])/length, dr=((b[0]-a[0])*ca+(b[1]-a[1])*sa)/length;
        return Array.from({length:5},(_,k)=>{
          const c=r*Math.cos(tau*k/5),s=r*Math.sin(tau*k/5);
          return [p[0]-sa*c+ca*dz*s,p[1]+ca*c+sa*dz*s,p[2]-dr*s];
        });
      };
      let previousRing=stemRing(0,.81);
      for(let n=1;n<=steps;n++) {
        const t=n/steps;
        const nextRing=stemRing(t,.14+.65*(1-t));
        joinRings(previousRing,nextRing,t<.38?"#817F4C":"#647747");
        if(n>=4 && n<steps) {
          for(const side of [-1,1]) {
            const u=(n-3)/10, reach=(low?14:12)*Math.sin(Math.PI*(.10+.81*u))+1.4;
            const drift=(Math.sin(j+n)*.06+.10)*side;
            const rootPoint=spine(t+drift/steps);
            const dx=ca*.59-sa*side,dy=sa*.59+ca*side;
            const blade=(u,lateral)=>{
              const width=(.68+.13*Math.cos(n))*Math.sin(Math.PI*u)*lateral;
              return [rootPoint[0]+dx*reach*u-dy*width,rootPoint[1]+dy*reach*u+dx*width,
                rootPoint[2]+reach*(.14*Math.sin(Math.PI*u)-.59*u*u)-.33*Math.abs(lateral)*Math.sin(Math.PI*u)];
            };
            const shade=shades[(n+j*3+(side===1?1:0))%shades.length];
            const tip=blade(1,0), ridge=blade(.50,0);
            for(const sideEdge of [-1,1]) {
              const shoulder=blade(.23,sideEdge), outer=blade(.67,sideEdge);
              g.face([rootPoint,shoulder,ridge],shade);
              g.face([shoulder,outer,ridge],shade);
              g.face([ridge,outer,tip],shade);
            }
          }
        }
        previousRing=nextRing;
      }
    }
  }
  function bowl() {
    const rx=w/2,ry=d/2,c="#568780";
    const shell=[[0,.38],[h*.11,.49],[h*.44,.74],[h*.85,.96],[h,1]];
    stack(shell.map(([z,r])=>rim(rx,ry,z,rx*r,ry*r,1,28)),c,false);
    const inside=shell.map(([z,r])=>rim(rx,ry,Math.min(h,z+1.25),rx*r*.96,ry*r*.96,1,28)).reverse();
    stack(inside,hex(c,.9),false);g.face(inside[inside.length-1],hex(c,.86));
    joinRings(rim(rx,ry,h,rx,ry,1,28),inside[0],c);
  }
  function lamp() {
    const white="#DEDED4";
    g.box(0,0,0,4,5,1,white);g.box(0,0,0,4,1,4.8,white);g.box(0,0,4,4,5,.8,white);
    g.rod([2,2,4.5],[2,3,14],.52,white);
    g.rod([2,3,14],[2,13,27],.52,white);
    g.rod([2,13,27],[2,21,28],.52,white);
    g.rod([2,21,28],[2,23,24],1.4,white);
    g.ellipsoid(2,23,24,1.4,1.1,.35,"#FFF1CA");
  }
  if(key.startsWith("sofa_")||item.k==="sofa"||item.k==="chaise") sofa();
  else if(key==="butaca_lectura") strandmon();
  else if(key==="butaca_ratan") buskbo();
  else if(item.k==="tv"||item.k==="cab") cabinet();
  else if(item.k==="shelf") bookcase();
  else if(key==="kentia"||item.k==="plant") kentia();
  else if(key==="ragkorn") basket();
  else if(key==="bowl") bowl();
  else if(key==="navlinge") lamp();
  else if(item.k==="chair") diningChair();
  else if(item.k==="round"&&item.existing) diningTable();
  else centreTable();
}
