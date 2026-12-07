const varietyPlanColors={tikaArto:"#845b3c",tikaKilim:"#b89c71",tikaKeesog:"#63514a",kenGlow:"#555c37",kenLunet:"#b87960",kenTides:"#79583e",tylkoArena:"#d6cdb9",tylkoOliva:"#647153",tylkoBiblioteca:"#56443a",tylkoArcilla:"#aa7052",refDioraTV:"#a45e4d",refLadmakare:"#c5a373",refTarifa:"#ab6048",skFoglerRecto:"#9ca994",skFoglerEsquina:"#9ca994","tikaArko":"#805235","tikaSina":"#c3a478","tikaPia":"#c9ab83","tikaVirgile":"#b79d85","tikaGeorges":"#b75b3d","tikaIsaia":"#9d6e45","skCocoSalvia":"#9ba895","skTreive":"#cba97b","skTasmani":"#a67446","skOlea":"#e2dccb","skIoanis":"#a27b55","skTiyiOliva":"#797b48","mdmJulian":"#466779","mdmNono":"#78805b","mdmWayampi":"#9b714e","mdmPerseus":"#b99467","mdmTravertino":"#d0bd9b","mdmAssia":"#865a43"};
function graphics(s,it,iso,selected){
 const svg=[], W=it.w,D=it.d,H=it.h,C=it.existing?(it.id==='2'?['#45656b','#385c65','#b78d64']:['#a68057','#a57e50','#c39464']) :varietyPlanColors[it.product]?[varietyPlanColors[it.product],varietyPlanColors[it.product],"#9c8469"]:s.colors,edge="#4a5144";
 function world(x,y){let a=it.r===0?[x,y]:it.r===90?[D-y,x]:it.r===180?[W-x,D-y]:[y,W-x];return [it.x+a[0],it.y+a[1]]}
 function project(x,y,z){const [a,b]=world(x,y);return iso?[a*.86-b*.66,a*.32+b*.59-z*.84]:[a,b]}
 function poly(pts,fill,stroke=edge,sw=.75){return `<polygon points="${pts.map(p=>p.map(v=>v.toFixed(2)).join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`}
 function tint(hex,v){return "#"+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*v))).toString(16).padStart(2,"0")).join("")}
 function shape(x,y,w,d,z,h,col,rad=1,ell=false){
  let outline=[];
  if(ell){for(let j=0;j<36;j++){let a=j*Math.PI/18;outline.push([x+w/2+w/2*Math.cos(a),y+d/2+d/2*Math.sin(a)])}}
  else{let r=Math.min(rad,w/2,d/2);for(const [cx,cy,ang] of [[x+w-r,y+r,-90],[x+w-r,y+d-r,0],[x+r,y+d-r,90],[x+r,y+r,180]])for(let j=0;j<=4;j++){let t=(ang+90*j/4)*Math.PI/180;outline.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}}
  let hi=outline.map(([a,b])=>project(a,b,z+h));if(iso){let lo=outline.map(([a,b])=>project(a,b,z));let sides=[];for(let j=0;j<lo.length;j++){let k=(j+1)%lo.length;if(hi[k][0]<hi[j][0]-.001)sides.push(poly([hi[j],hi[k],lo[k],lo[j]],tint(col,.79+.08*Math.min(1,Math.abs(hi[k][1]-hi[j][1])/Math.max(1,Math.abs(hi[k][0]-hi[j][0])))),tint(col,.73),.28))}svg.push(sides.join(""))}
  svg.push(poly(hi,col))
 }
 let k=["ikeaStockholm40","tikaGeorges"].includes(it.product)?"round":it.product==="skAitana"?"oval":it.k;
 const screenX=TV_CENTER-it.x,screenY=28-it.y;
 function existingScreen(){shape(screenX-17,screenY-4,34,8,48,2,"#40453e",1);shape(screenX-43,screenY-2,86,4,50,iso?48:1,"#303834",1)}
 if(it.product==="skFoglerEsquina"||it.product==="skFoglerRecto"){const corner=it.product==="skFoglerEsquina";shape(0,0,W,D,5,24,"#87967e",3);shape(1,1,W-(corner?19:0)-2,D-20,25,17,"#b3bda8",4);shape(0,D-19,W,19,27,43,"#9ca991",4);if(corner)shape(W-19,0,19,D-19,27,43,"#96a58b",4)}else if(it.product==="skFoglerRincon"){foglerParts((x,y,z,w,d,h,c,r)=>shape(x,y,w,d,z,h,c,r))}else if(it.product==="sweeekCurv"){svg.push(poly(curvOutline().map(([x,y])=>project(x,y,39)),"#919978"));const back=Array.from({length:64},(_,j)=>{const a=j*Math.PI/32,t=(1+Math.cos(a))/2;return project(34+151*t,68+19*Math.sin(Math.PI*t)-3*t+14*Math.sin(a),69)});svg.push(poly(back,"#788164"))}else if(k==="rug"){shape(0,0,W,D,0,.5,it.product==="ridstigRed"?"#d3b39d":"#849071",.8);if(it.product==="ridstigRed")for(let x=6;x<W;x+=12)shape(x,2,1,D-4,.5,.02,"#a46555",0)}else if(k==="cushion"){shape(0,0,W,D,0,H,({pillowGold:"#c69d41",pillowBlue:"#80989b",pillowGreen:"#526951"})[it.product],4)}else if(k==="lamp"){shape(0,0,W,D,0,1,"#baa481",1,true);shape(W*.22,D*.22,W*.56,D*.56,0,H,"#e2d5b9",1,true)}else if(k==="art"||k==="mirror"||k==="ledge"){shape(0,0,W,D,0,H,k==="art"?"#9c764f":"#a0b2a7",0)}else if(k==="shelf"||k==="shelfTV"){
 const wood=C[1];
 shape(0,0,W,2,0,H,tint(wood,.75));shape(0,0,3,D,0,H,wood);shape(W-3,0,3,D,0,H,wood);
 if(k==="shelfTV")existingScreen();
 for(let z of [0,45,116,151,185,H-3]){shape(0,0,W,D,z,3,wood);
 if(iso&&z<H-24)for(let j=0;j<Math.floor(W/10);j++){let bx=6+j*9;if(k==="shelfTV"&&z===45&&Math.abs(bx-screenX)<56)continue;shape(bx,6,6,17,z+4,14+(j*7)%13,["#af905d","#5e7060","#c5a78b","#875e49"][j%4],1)}}
 }else 
 if(k==="plant"){shape(W*.23,D*.23,W*.54,D*.54,0,H*.26,"#b28866",2,true);for(let j=0;j<8;j++){let ang=j*Math.PI/4;shape(W*.31+Math.cos(ang)*W*.23,D*.31+Math.sin(ang)*D*.23,W*.38,D*.38,H*(.32+(j%3)*.13),H*.16,j%2?"#759064":"#546f4b",2,true)}}else if(k==="sofa"||k==="chaise"||k==="bench"||k==="armchair"){
 let chaise=k==="chaise",bench=k==="bench",body=chaise?88:D,offset=D-body,arm=bench?3:12,base=bench?C[1]:C[0],seat=bench?C[2]:C[0],count=k==="armchair"?1:bench?2:W>230?3:2;
 shape(0,offset,W,body,5,34,base,5);
 if(chaise)shape(W-88,0,88,D,5,34,base,6);
 let parts=[];
 for(let j=0;j<count;j++){let a=arm+j*(W-2*arm)/count,b=arm+(j+1)*(W-2*arm)/count,front=chaise&&j===count-1?1:offset+2;if(chaise&&j===count-1)a=W-88;if(chaise&&j===count-2)b=W-88;parts.push([a,front,b-a-1,D-front-16,38,9,tint(seat,1.09),5])}
 parts.push([0,D-15,W,15,38,H-38,seat,4]);if(!bench){parts.push([0,offset,arm,body-10,35,25,base,5],[W-arm,offset,arm,body-10,35,25,base,5])}
 if(iso)parts.sort((a,b)=>{const dep=u=>{const [x,y]=world(u[0]+u[2]/2,u[1]+u[3]/2);return x*.32+y*.59};return dep(a)-dep(b)});for(const args of parts)shape(...args)
 }else if(k==="tv"||k==="cab"){
 shape(2,2,W-4,D-4,1,5,tint(C[1],.72));shape(0,0,W,D,6,H-6,C[1],2);
 if(k==="tv"){}
 else{for(let j=0;j<3;j++)shape(12+j*5,7,4,18,H,2,"#d9c9ac");shape(W-30,9,14,14,H,8,"#809075",1,true)}
 }else if(k==="chair"){
 if(iso)for(const [x,y] of [[4,4],[W-7,4],[4,D-7],[W-7,D-7]])shape(x,y,3,3,0,45,C[1]);if(iso&&it.existing){for(let n=0;n<5;n++)shape(4+n*(W-10)/4,1,2,3,47,H-51,C[1]);}shape(0,1,W,D-1,43,4,C[2],5);shape(1,0,W-2,5,it.existing?H-5:46,it.existing?5:H-46,C[1],2);
 }else{let ell=k!=="table",col=k==="oval"&&it.id==="C"&&s.n==="Azul y fresno"?"#d9d6cc":C[1];
 if(iso){if(ell)shape(W*.30,D*.30,W*.4,D*.4,0,H-4,tint(col,.82),1,true);else for(const [x,y] of [[5,5],[W-10,5],[5,D-10],[W-10,D-10]])shape(x,y,5,5,0,H-4,C[1])}shape(0,0,W,D,H-4,4,it.id==='M'?'#dfbf78':col,5,ell)}
 const ctr=project(k==="rug"?22:it.product==="skFoglerRincon"?145:W/2,it.product==="skFoglerRincon"?145:k==="chaise"?D*.7:D/2,iso?H+3:0);
 if(!iso)svg.push(`<g transform="translate(${ctr})"><rect x="-12" y="-8" width="24" height="16" rx="8" fill="${selected?"#92472f":"#fffdf4"}" stroke="${selected?"#92472f":"#b7b6a1"}" stroke-width=".6"/><text y="3.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="${selected?"white":"#344735"}">${it.id}</text></g>`)
 return `<g data-id="${it.id}" role="button" tabindex="0" aria-label="${it.n}"><title>${it.n}</title>${svg.join("")}</g>`
}
