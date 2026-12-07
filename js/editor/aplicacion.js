(function(){
let dismissRealPhoto=()=>{};
const {schemes,walls}=config(), $=id=>document.getElementById(id);
let index=photoVariantIndex,selected="TV",iso=false,metric=false,ruler=false,marks=[];
const fmt=(n,approx=false)=>(approx?"≈ ":"")+(metric?(n/100).toLocaleString("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2}):n.toLocaleString("es-ES",{maximumFractionDigits:1}))+(metric?" m":" cm")
const rawSize=i=>i.k==="round"?`Ø ${fmt(i.w)} · alto ${fmt(i.h)}`:[i.w,i.d,i.h].map(v=>metric?(v/100).toLocaleString("es-ES",{minimumFractionDigits:2}):v).join(" × ")+(metric?" m":" cm")
const size=i=>i.k==="cushion"?"Talla 50 × 50 cm · "+rawSize(i)+" apoyado":i.product?.startsWith("vine")?"≈ "+rawSize(i):i.product==="navlinge"?"Brazo de 34 cm · envolvente 3D aproximada":i.existing?(i.id==="M"?(i.known?"":"≈ " )+"Ø "+fmt(i.w)+" · alto ≈ "+fmt(i.h):"≈ "+rawSize(i)):rawSize(i);
const ln=(x1,y1,x2,y2,col="#34483a",width=1,extra="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${width}" ${extra}/>`
const tx=(x,y,str,style="")=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#425447" font-size="11" ${style}>${str}</text>`
function dim(x1,y1,x2,y2,label,col="#536557"){
 const v=x1===x2,dx=v?3:0,dy=v?0:3;let cx=(x1+x2)/2,cy=(y1+y2)/2;
 return ln(x1,y1,x2,y2,col,.8)+ln(x1-dx,y1-dy,x1+dx,y1+dy,col)+ln(x2-dx,y2-dy,x2+dx,y2+dy,col)+`<g transform="translate(${cx},${cy}) rotate(${v?-90:0})"><rect x="${-label.length*3.1-4}" y="-8" width="${label.length*6.2+8}" height="16" rx="2" fill="#eeefe6"/>${tx(0,3.6,label)}</g>`
}
function wallHit(w,highlight=false){
 const [id,n,,,,x,y,xx,yy]=w;
 return `<g data-id="${id}" tabindex="0" role="button" aria-label="${n}"><title>${n} · ${fmt(w[2],w[3])}</title>${ln(x,y,xx,yy,highlight?"#ad5439":"transparent",highlight?4:10)}</g>`
}
function renderPlan(){
 $("overview3").hidden=!iso;$("plan").style.display=iso?"none":"block";if(iso){overview();$("hint").textContent="Vista 3D de la distribución actual.";return}

 let s=schemes[index],svg=$("plan"),item=s.items.find(i=>i.id===selected),wall=walls.find(w=>w[0]===selected);
 let a=[];
 {
 svg.setAttribute("viewBox","-56 -76 834 520");
 a.push(`<defs><pattern id="stone" width="58" height="48" patternUnits="userSpaceOnUse"><rect width="58" height="48" fill="#f6f1e4"/><path d="M0 0H58M0 0V48" stroke="#dad8c9" stroke-width=".7"/></pattern></defs><rect width="700" height="380" fill="url(#stone)"/>`);
 a.push(dim(0,-55,700,-55,fmt(700)),dim(0,-28,278,-28,fmt(278)),dim(320,-28,700,-28,fmt(380)),dim(-28,0,-28,380,fmt(380)),dim(725,160,725,380,fmt(220)),dim(520,401,700,401,fmt(180)),dim(5,401,435,401,fmt(430)));
 a.push(`<path d="M0 0H278V15H320V0H700 M0 0V380H445 M520 380H700V160" fill="none" stroke="#314538" stroke-width="4.4" stroke-linecap="square"/>`);
 a.push(ln(700,0,700,160,"#8a9c89",1.4,'stroke-dasharray="5 5"'),`<text transform="translate(719 80) rotate(-90)" text-anchor="middle" fill="#607360" font-size="10">Hacia la entrada</text>`);
 for(let [lo,hi] of windowIntervals())a.push(`<rect x="-3" y="${lo}" width="6" height="${hi-lo}" fill="#cee1df" stroke="#497477" stroke-width="1"/>`,ln(-3,(lo+hi)/2,3,(lo+hi)/2,"#497477",1));
 a.push(ln(445,380,520,380,"#9ba695",1,'stroke-dasharray="4 3"'),tx(482,395,"Paso",`font-size-adjust=".43"`));
 for(let w of walls.filter(w=>["t1","pier","t2","left","low1","door","low2","k","open","w1","w2"].includes(w[0])))a.push(wallHit(w));
 const diningPieces = s.items.filter(i => i.existing && (i.k === "round" || i.k === "chair"));
 const left = Math.min(...diningPieces.map(i => i.x)), top = Math.min(...diningPieces.map(i => i.y));
 const right = Math.max(...diningPieces.map(i => i.x + dims(i)[0])), bottom = Math.max(...diningPieces.map(i => i.y + dims(i)[1]));
 a.push('<rect pointer-events="none" x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" rx="3" fill="#d4e0c7" fill-opacity=".28" stroke="#70846a" stroke-width="1.2" stroke-dasharray="5 4"/>',tx((left+right)/2,top-7,fmt(right-left)+" × "+fmt(bottom-top)));
 for(let i of [...s.items].sort((a,b)=>(a.k==="rug"?-5:a.z||0)-(b.k==="rug"?-5:b.z||0)))a.push(graphics(s,i,false,i.id===selected));
 a.push(ln(TV_CENTER-43,28,TV_CENTER+43,28,"#24302c",3));if(wall)a.push(wallHit(wall,true));
 if(item&&!ruler){let swap=item.r%180!==0,w=swap?item.d:item.w,d=swap?item.w:item.d;let y=item.y+d+9,x=item.x-9;a.push(`<g pointer-events="none"><rect x="${item.x-2}" y="${item.y-2}" width="${w+4}" height="${d+4}" fill="none" stroke="#a44e33" stroke-width="1.5" stroke-dasharray="4 3"/>${dim(item.x,y,item.x+w,y,fmt(w,item.existing&&!(item.id==="M"&&item.known)),"#a44e33")}${dim(x,item.y,x,item.y+d,fmt(d,item.existing&&!(item.id==="M"&&item.known)),"#a44e33")}</g>`)}
 a.push(ln(8,430,108,430,"#536657",2),ln(8,426,8,433),ln(58,427,58,433),ln(108,426,108,433),tx(130,434,"1 m"));
 if(ruler&&marks.length){for(let p of marks)a.push(`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#a33922" stroke="white" stroke-width="1.3"/>`);if(marks.length===2){const [u,v]=marks;a.push(ln(u.x,u.y,v.x,v.y,"#a33922",2,'stroke-dasharray="5 2"'))}}
 }
 svg.innerHTML=a.join("")+'<g data-studio-ghost="" pointer-events="none"></g>';svg.style.cursor=(ruler||placing)?"crosshair":"";
 $("hint").textContent=ruler?(marks.length===0?"Marca el primer punto en la planta.":marks.length===1?"Marca el segundo punto.":`Distancia: ${fmt(Math.hypot(marks[1].x-marks[0].x,marks[1].y-marks[0].y))}. Pulsa para volver a medir.`):iso?"Vista axonométrica · Elige una pieza.":"Escala común · Pulsa un mueble o una pared.";
}
let angle=0; const reference=$("refs").querySelectorAll("img"); const titleList=schemes.map(s=>s.n);

const viewNames=["Desde el comedor","Pared de la tele","Hacia el comedor","Desde la entrada"];
const originalIndexes=[1,4,2,3];

const panel=$("photoPanel"),home=panel.parentNode, zoom=$("compareZoom");
$("zoomPhoto").onclick=()=>{if(zoom.open){zoom.close();return}zoom.appendChild(panel);zoom.showModal();photo3();$("zoomPhoto").textContent="Cerrar ampliación"};
zoom.onclose=()=>{home.insertBefore(panel,home.firstChild);photo3();$("zoomPhoto").textContent="Ampliar";$("zoomPhoto").focus({preventScroll:true})};
const cmp=$("comparison"),slide=$("split");
function setSplit(value){dismissRealPhoto();let n=Math.min(100,Math.max(0,Number(value)));slide.value=n;cmp.style.setProperty("--split",n+"%");slide.setAttribute("aria-valuetext",Math.round(n)+" % de la foto original");cmp.dataset.edge=n===0?"after":n===100?"before":"both"}
slide.oninput=()=>setSplit(slide.value);
function drag(e){const box=cmp.getBoundingClientRect();setSplit(Math.round((e.clientX-box.left)*100/box.width))}
slide.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();slide.focus({preventScroll:true});slide.setPointerCapture(e.pointerId);drag(e)};
slide.onpointermove=e=>{if(slide.hasPointerCapture(e.pointerId))drag(e)};
slide.onpointerup=e=>{if(slide.hasPointerCapture(e.pointerId)){drag(e);slide.releasePointerCapture(e.pointerId)}};
$("onlyBefore").onclick=()=>setSplit(100);$("onlyAfter").onclick=()=>setSplit(0);
$("views").onclick=e=>{let b=e.target.closest("button");if(b){angle=Number(b.dataset.v);updatePhoto();$("views").children[angle].focus({preventScroll:true})}};
function updatePhoto(){photo3()}
setSplit(15);
function openImage(im){$("large").src=im.src;$("large").alt=im.alt;$("caption").textContent=im.alt;$("lightbox").showModal()}


$("diningPhoto").src=reference[2].src;$("diningZoom").onclick=()=>openImage($("diningPhoto"));
function tableOrigin(x, y, previous, diameter) {
 const offset = (previous - diameter) / 2;
 const left = clampOrigin(x + offset, diameter, 700);
 let top = clampOrigin(y + offset, diameter, 380);
 if (left < 320 && left + diameter > 278) top = Math.max(15, top);
 return {x: left, y: top};
}
function applyDiameter(cm, known) {
 for (const scheme of schemes) {
   const table = scheme.items.find(item => item.id === "M");
   const definition = dining(cm, known)[0];
   Object.assign(table, definition, tableOrigin(table.x, table.y, table.w, cm), {r: table.r});
 }
 $("diameter").value = cm;
 $("diameterState").textContent = known ? "Diámetro introducido." : "Diámetro provisional del tablero.";
}
let localValue;try{localValue=Number(localStorage.getItem("salon-table-diameter-v1"))}catch{}
if(localValue>0&&localValue<=210)applyDiameter(localValue,true);else applyDiameter(120,false);
$("diningForm").onsubmit=e=>{e.preventDefault();let cm=$("diameter").valueAsNumber;if(!Number.isFinite(cm)||cm<=0||cm>210)return;applyDiameter(cm,true);persist();try{localStorage.setItem("salon-table-diameter-v1",cm)}catch{}selected="M";iso=false;render()};

function freightControls(b){
 $("freightList").innerHTML=b.shipments.map((g,j)=>'<div class="freightGroup"><div><strong>'+g.name+'</strong><span>Productos '+euro(g.eligible)+(g.local?' · Provisión local '+euro(g.local):'')+' · Porte '+(g.pending?'por confirmar':euro(g.rate))+'</span><small>'+g.note+' '+(deliverySources[g.name]?billLink(deliverySources[g.name],"Condiciones de entrega"):"")+'</small></div><label '+(g.onlyPickup?'hidden':'')+'>Porte confirmado (€)<input type="number" min="0" max="9999" step=".01" data-freight="'+j+'" aria-label="Porte confirmado de '+g.name+'" placeholder="'+(g.pending?'Pendiente':g.published.toFixed(2)).replace(".",",")+'" value="'+(g.manual?g.rate:"")+'"></label></div>').join("");
}
$("freightList").onchange=e=>{const t=e.target;if(!t.matches("input[data-freight]"))return;const g=budget(schemes[index]).shipments[Number(t.dataset.freight)];if(!g)return;
 if(!t.checkValidity()){t.reportValidity();return}
 if(t.value===""){delete freightQuotes[g.sig]}else{const v=t.valueAsNumber;if(!Number.isFinite(v)||v<0||v>9999)return;freightQuotes[g.sig]=moneyRound(v)}
 try{localStorage.setItem(quotesKey,JSON.stringify(freightQuotes))}catch{}budgetIndex=-1;updateBudget();
};

let budgetIndex=-1;
function updateBudget(){
 if(budgetIndex===index)return;budgetIndex=index;
 const s=schemes[index],b=budget(s);
 const sofa=catalog[(s.items.find(i=>i.product===s.hero)||s.items.find(i=>i.k==="sofa"||i.k==="chaise")||s.items.find(i=>i.product)||{}).product];if(!sofa)$("shopLead").innerHTML='<a href="#workspace3">Abrir editor 3D</a>';else $("shopLead").innerHTML='<div class="eyebrow">'+escapeText(shop(sofa))+'</div><a class="leadPhoto" href="'+sofa.url+'" target="_blank" rel="noopener noreferrer"><img data-key="'+sofa.key+'" src="'+sofa.img+'" alt="'+sofa.name+'" referrerpolicy="no-referrer"></a><b>'+sofa.name+' · '+euro(sofa.price)+'</b><span>'+dimensions(sofa)+'</span><a class="budgetJump" href="#presupuesto">Ver muebles y los dos totales</a>';
 $("budgetName").textContent=s.n;thumbnailErrors($("shopLead"));freightControls(b);$("quoteNote").textContent=b.provisional?"Incluye una provisión de portes Tikamoon. Puedes introducir el importe de la cesta en «Portes por tienda».":"";
 if(b.pending)$("quoteNote").textContent+=" Los importes son subtotales. Porte pendiente para 41010: "+b.shipments.filter(g=>g.pending).map(g=>g.name).join(", ")+ ".";
 if(s.bill.skFoglerRecto&&catalog.skFoglerRecto.priceEstimated)$("quoteNote").textContent+=" El subtotal incluye un precio estimado para el módulo recto Fogler verde salvia."; $("foglerQuote").hidden=!s.bill.skFoglerRecto;const pickupList=b.shipments.flatMap(g=>g.pickup);if(pickupList.length)$("quoteNote").textContent+=($("quoteNote").textContent?" ":"")+"Recogida en tienda pendiente de disponibilidad para "+pickupList.join(", ")+". El porte presupuestado solo cubre los artículos con envío.";$("costsum").innerHTML='<div><small>Lo montas tú</small><strong>'+euro(b.own)+(b.pending?' + porte':'')+'</strong></div><div><small>Montaje profesional estimado</small><strong>≈ '+euro(b.pro)+(b.pending?' + porte':'')+'</strong></div>';
 $("billRows").innerHTML=Object.entries(s.bill).map(([key,qty])=>{let p=catalog[key];return '<tr><td>'+billLink(p.url,p.name)+'<small class="shipSuffix">'+shop(p)+(p.pickupOnly?' · Recogida en tienda':'')+'</small></td><td>'+qty+'</td><td>'+productPrice(p)+'</td><td>'+euro(moneyRound(p.price*qty))+'</td></tr>'}).join("");
 $("billExtras").innerHTML='<tr><th colspan="3">Productos</th><td>'+euro(b.goods)+'</td></tr>'+b.shipments.map(g=>'<tr><td colspan="3">'+(g.onlyPickup?'Recogida en tienda · ':'Entrega en Sevilla · ')+g.name+(g.provisional?' (provisión)':g.manual?' (importe introducido)':'')+'</td><td>'+(g.pending?'Pendiente':euro(g.rate))+'</td></tr>').join("")+'<tr><td colspan="3">Reserva para fijaciones adecuadas a tu pared</td><td>'+euro(s.fixings)+'</td></tr><tr><td colspan="3">Tele, mesa, cuatro sillas, libros, cortinas y decoración que reutilizas</td><td>'+euro(0)+'</td></tr><tr><th colspan="3">Productos y portes · montaje propio</th><th>'+euro(b.own)+(b.pending?' + porte':'')+'</th></tr><tr><td colspan="3">Mano de obra estimada · '+hoursFormat(s.laborHours)+' h × '+euro(laborRate)+'/h</td><td>'+euro(b.labor)+'</td></tr><tr><th colspan="3">Productos y portes · montaje profesional estimado</th><th>≈ '+euro(b.pro)+(b.pending?' + porte':'')+'</th></tr>';
 $("shopcards").innerHTML=Object.entries(s.bill).map(([key,qty])=>{let p=catalog[key];return '<article class="shopitem"><a class="shopimg" href="'+p.url+'" target="_blank" rel="noopener noreferrer"><img data-key="'+p.key+'" alt="Foto oficial de '+p.name+'" src="'+p.img+'" loading="lazy" referrerpolicy="no-referrer"><span hidden>Ver fotografía en la tienda</span></a><div><small class="storeName">'+shop(p)+'</small><h3>'+p.name+'</h3><p>'+dimensions(p)+'</p><p><strong>'+productPrice(p)+'</strong> por unidad'+(qty>1?' · '+qty+' unidades':'')+'</p>'+billLink(p.url,'Ficha de '+shop(p))+costDetails(p)+'</div></article>'}).join("");
 thumbnailErrors($("shopcards"));
 $("allCosts").innerHTML=schemes.map((opt,j)=>{const c=budget(opt);return '<tr><td><button class="rowbtn" data-pick="'+j+'">'+opt.n+'</button></td><td>'+euro(c.own)+(c.pending?' + porte':'')+(c.provisional?'<small class="shipSuffix">Portes provisionales</small>':'')+'</td><td>≈ '+euro(c.pro)+(c.pending?' + porte':'')+'</td></tr>'}).join("");
}
$("allCosts").onclick=e=>{const btn=e.target.closest("[data-pick]");if(btn){index=Number(btn.dataset.pick);selected=schemes[index].items.find(i=>i.id==="S")?.id||schemes[index].items[0].id;ruler=false;marks=[];render();$("presupuesto").scrollIntoView({block:"start"})}};
$("printBill").onclick=()=>window.print();
$("fullOriginal").onclick=()=>openImage(reference[originalIndexes[angle]]);


const engine=createSceneEngine();
const cameras=CALIBRATION.map(c=>({...c}));
const edited=schemes.map(()=>false);
const storeKey="salon-3d-layout-olivo-v3";

function vineAt(key,host){
 const template=templates[key];
 if(key==="vineClimb"||key==="vineHang")return {...template,id:"EN",x:278,y:16,z:key==="vineHang"?260-template.h:0,r:0};
 if(!host)return null;
 return {...template,id:"EN",parentId:host.id,dx:-33,dy:1,dz:host.h-72,r:host.r,x:host.x-33,y:host.y+1,z:(host.z||0)+host.h-72};
}
function besidePier(items){return items.find(i=>!i.existing&&i.k==="shelf"&&i.r===0&&i.x>=320&&i.x<=339&&i.y<=10&&i.d>=25&&i.h>=140&&i.h<=229)}
function plantControl(){
 const active=schemes[index].items.find(i=>i.id==="EN");
 const second=schemes[index].items.find(i=>i.id==="EN2"),two=active?.product==="vineDrape"&&second?.product==="vineClimb";
 for(const b of $("plantMix").querySelectorAll("[data-vine]"))b.setAttribute("aria-pressed",String(b.dataset.vine===(two?"duo":active?.product)));
 $("schemeStory3").textContent=(edited[index]?"Diseño de partida. ":"")+schemes[index].story;
 $("plantNow").textContent=two?"Poto trepador y cascada desde el mueble · "+euro(catalog.vineClimb.price+catalog.vineDrape.price):active?active.n+" · "+euro(catalog[active.product].price):"Sin planta en el resalte";
}
$("plantMix").onclick=e=>{
 const b=e.target.closest("[data-vine]");if(!b)return;
 const s=schemes[index],k=b.dataset.vine,old=s.items.find(i=>i.id==="EN"),v=vineAt(k==="duo"?"vineDrape":k,besidePier(s.items));
 if(!v){$("plantNow").textContent="Para la caída lateral, sitúa una librería alta pegada al lado derecho del resalte.";return}
 if(!s.items.some(i=>i.id==="EN2")&&old?.product===k&&old.x===v.x&&old.y===v.y&&old.z===v.z)return;
 checkpoint();s.items=s.items.filter(i=>i.id!=="EN"&&i.id!=="EN2");s.items.push(v);if(k==="duo")s.items.push({...vineAt("vineClimb"),id:"EN2"});selected="EN";finish("Planta cambiada. El presupuesto incluye la opción elegida.");
};
$("columnView").onclick=()=>{angle=1;empty=false;updatePhoto();setSplit(0);$("comparison").scrollIntoView({block:"center"})};
function costDetails(p){
 if(!p.components?.length&&p.key!=="azulejoDuo")return "";
 const rows=[];
 if(p.basePrice!==undefined)rows.push('<li>Artículo principal · '+euro(p.basePrice)+'</li>');
 for(const c of p.components){
   const name=c.url?billLink(c.url,c.name):c.name;
   rows.push('<li>'+name+' · '+euro(c.price)+(c.estimated?' (estimación)':'')+'</li>');
 }
 return '<details class="kitRich"><summary>Desglose del conjunto</summary><p>'+p.note+'</p><ul>'+rows.join("")+'</ul></details>';
}
function validTallHost(i){return i&&!i.existing&&i.k==="shelf"&&i.w>=37&&i.d>=25&&i.h>=130&&(i.z||0)+i.h+26<=260}
function addStyled(p){
 const s=schemes[index],host=selectedItem(),key=p.product;
 if(!["vineDrape","vineHang","art","mirror","cushion","rug"].includes(key)&&!["art","mirror","ledge","cushion","rug"].includes(p.k))return false;
 let id=1;while(s.items.some(a=>a.id==="N"+id))id++;
 let i={...p,id:"N"+id,r:0,x:50,y:130,z:0};
 if(key==="vineDrape"){
   const support=validTallHost(host)?host:besidePier(s.items);
   if(!support){$("editStatus").textContent="Selecciona una vitrina o librería alta para apoyar la maceta.";return true}
   Object.assign(i,vineAt(key,support),{id:"N"+id});syncChildren([support,i]);
 }else if(key==="vineHang"){
   i.z=260-i.h;i.x=278;i.y=16;
   if(overlaps(i).length){i.x=326;i.y=72}
 }else if(p.k==="art"||p.k==="mirror"||p.k==="ledge"){
   i.z=p.k==="ledge"?154:132;
   let found=false;
   for(const r of [180,0]){i.r=r;i.y=r===0?.3:379.7-i.d;
     for(let x=16;x<=687-i.w;x+=12){i.x=x;if(r===180&&x+i.w>439&&x<527)continue;if(contained(i)&&!overlaps(i).length){found=true;break}}if(found)break}
   if(!found){$("editStatus").textContent="No hay un tramo libre para esta pieza de pared.";return true}
 }else if(p.k==="cushion"){
   const sofa=host&&["sofa","chaise"].includes(host.k)?host:s.items.find(a=>["sofa","chaise"].includes(a.k));
   if(!sofa){$("editStatus").textContent="Añade un sofá para apoyar el cojín.";return true}
   const siblings=s.items.filter(a=>a.parentId===sofa.id&&a.k==="cushion");
   let dx=28;while(dx+p.w<sofa.w-12&&siblings.some(a=>a.dx<dx+p.w&&a.dx+a.w>dx))dx+=5;
   if(dx+p.w>sofa.w-12){$("editStatus").textContent="El asiento ya está ocupado por otros cojines.";return true}
   Object.assign(i,{parentId:sofa.id,dx,dy:sofa.d-50,dz:44});syncChildren([sofa,i]);
 }
 if(!contained(i)){$("editStatus").textContent="La pieza sobresaldría de la estancia en este punto.";return true}
 checkpoint();s.items.push(i);selected=i.id;finish("Pieza añadida a la distribución y al presupuesto.");return true
}

function syncChildren(items){for(const a of items){if(!a.parentId)continue;const p=items.find(i=>i.id===a.parentId);if(!p){delete a.parentId;continue}let xx=a.dx||0,yy=a.dy||0,ww=(a.dr||0)%180?a.d:a.w,dd=(a.dr||0)%180?a.w:a.d;const r=p.r||0;let q=r===0?[xx,yy]:r===90?[p.d-yy-dd,xx]:r===180?[p.w-xx-ww,p.d-yy-dd]:[yy,p.w-xx-ww];a.r=(r+(a.dr||0))%360;a.x=p.x+q[0];a.y=p.y+q[1];a.z=(p.z||0)+(a.dz||0)}}
function furnishPhotoVariant(){
 const s=schemes[photoVariantIndex];
 const piece=(product,id,x,y,r=0,z=0)=>({...templates[product],id,x,y,r,z});
 const shelf=piece("refLadmakare","L",326,3),buffet=piece("refTarifa","A",505,3);
 s.items.unshift(
   piece("refDioraTV","TV",TV_CENTER-80,2),shelf,buffet,
   piece("skFoglerEsquina","S",80,276,90),piece("skFoglerRecto","S2",177,276),
   piece("skFoglerEsquina","S3",255,276),piece("skFoglerEsquina","S4",255,179,270),
   piece("borgeby","C",144,163),piece("morumGreen","R",87,134),
   vineAt("vineDrape",shelf),piece("kentia","P",15,10),
   {...piece("ragkorn","MC",15,10),parentId:"P",dx:0,dy:0,dz:0},
   {...piece("bowl","CU",0,0),parentId:"A",dx:33,dy:5,dz:buffet.h},
   piece("walnutMirror","ES",515,.25,0,112),piece("azulejoDuo","AR",110,376.7,180,136)
 );
}
furnishPhotoVariant();
for(const s of schemes){syncChildren(s.items);tally(s)}
const pack = scheme => scheme.items.map(({id, product, existing, w, x, y, z, r, parentId, dx, dy, dz, dr}) => ({
 id, ...(existing ? {existing: true} : {product}), x, y, z: z || 0, r: r || 0,
 ...(id === "M" ? {diameter: w} : {}),
 ...(parentId ? {parentId, dx, dy, dz, ...(dr ? {dr} : {})} : {})
}));
const defaults=schemes.map(pack),undo=schemes.map(()=>[]),redo=schemes.map(()=>[]);
function tally(s){s.bill={};for(const i of s.items)if(i.product)s.bill[i.product]=(s.bill[i.product]||0)+1;s.fixings=Math.min(40,5*s.items.filter(i=>i.product&&["tv","cab","shelf","mirror","ledge"].includes(i.k)).length);s.laborHours=Object.entries(s.bill).reduce((t,[k,n])=>t+n*(laborBySku[k]||0),0)}
function restore(j, rows) {
 const scheme = schemes[j];
 const owned = new Map(scheme.items.filter(i => i.existing).map(i => [i.id, {...i}]));
 if (!Array.isArray(rows) || rows.length > 150 + owned.size) return;
 const items = [], ids = new Set();
 for (const row of rows) {
   if (!row || ids.has(row.id) || !/^[-a-zA-Z0-9]{1,18}$/.test(row.id) ||
       ![row.x, row.y, row.z ?? 0].every(Number.isFinite) || ![0,90,180,270].includes(row.r)) return;
   ids.add(row.id);
   const pose = {x:row.x, y:row.y, z:row.z ?? 0, r:row.r};
   if (owned.has(row.id)) {
     if (!row.existing || row.product) return;
     const item = owned.get(row.id);
     if (item.id === "M" && Number.isFinite(row.diameter)) Object.assign(pose, tableOrigin(row.x, row.y, row.diameter, item.w));
     Object.assign(item, pose);
     continue;
   }
   if (row.existing || !Object.hasOwn(templates, row.product)) return;
   const item = {...templates[row.product], id:row.id, ...pose};
   if (row.parentId && [row.dx,row.dy,row.dz].every(Number.isFinite)) {
     Object.assign(item, {parentId:row.parentId, dx:row.dx, dy:row.dy, dz:row.dz});
     if ([90,180,270].includes(row.dr)) item.dr = row.dr;
   }
   items.push(item);
 }
 scheme.items = [...items, ...owned.values()];
 syncChildren(scheme.items);
 tally(scheme);
}
const priorDefaults=[[{"id":"S","product":"sofa_patio","x":82,"y":281,"z":0,"r":0},{"id":"C","product":"hol","x":142,"y":186,"z":0,"r":0},{"id":"TV","product":"tvPale","x":64,"y":2,"z":0,"r":0},{"id":"A","product":"sideOak","x":340,"y":3,"z":0,"r":0},{"id":"F","product":"butaca_ratan","x":334,"y":313,"z":0,"r":0},{"id":"P","product":"kentia","x":24,"y":16,"z":0,"r":0},{"id":"MC","product":"ragkorn","x":24,"y":16,"z":0,"r":0,"parentId":"P","dx":0,"dy":0,"dz":0},{"id":"CU","product":"bowl","x":383.3,"y":9.600000000000001,"z":89.9,"r":0,"parentId":"A","dx":43.3,"dy":6.600000000000001,"dz":89.9}],[{"id":"S","product":"sofa_umbria","x":82,"y":281,"z":0,"r":0},{"id":"C","product":"ortrask","x":142,"y":168,"z":0,"r":0},{"id":"TV","product":"tvWalnut","x":64,"y":2,"z":0,"r":0},{"id":"A","product":"sideWalnut","x":340,"y":3,"z":0,"r":0},{"id":"P","product":"kentia","x":24,"y":16,"z":0,"r":0},{"id":"MC","product":"ragkorn","x":24,"y":16,"z":0,"r":0,"parentId":"P","dx":0,"dy":0,"dz":0},{"id":"CU","product":"bowl","x":383,"y":7,"z":74,"r":0,"parentId":"A","dx":43,"dy":4,"dz":74}],[{"id":"S","product":"sofa_olivo","x":82,"y":281,"z":0,"r":0},{"id":"C","product":"borgeby","x":142,"y":166,"z":0,"r":0},{"id":"TV","product":"tvPale","x":64,"y":2,"z":0,"r":0},{"id":"A","product":"sideOak","x":340,"y":3,"z":0,"r":0}],[{"id":"S","product":"sofa_arcilla","x":82,"y":213,"z":0,"r":0},{"id":"C","product":"vittsjo","x":132,"y":166,"z":0,"r":0},{"id":"TV","product":"tvWalnut","x":64,"y":2,"z":0,"r":0},{"id":"A","product":"sideWalnut","x":340,"y":3,"z":0,"r":0}],[{"id":"S","product":"sofa_azul","x":82,"y":267,"z":0,"r":0},{"id":"C","product":"borgeby","x":142,"y":152,"z":0,"r":0},{"id":"TV","product":"tvPale","x":64,"y":2,"z":0,"r":0},{"id":"A","product":"sideOak","x":340,"y":3,"z":0,"r":0}],[{"id":"S","product":"sofa_biblioteca","x":80,"y":288,"z":0,"r":0},{"id":"C","product":"hol","x":142,"y":193,"z":0,"r":0},{"id":"TV","product":"tvWalnut","x":64,"y":2,"z":0,"r":0},{"id":"F","product":"butaca_lectura","x":326,"y":280,"z":0,"r":0},{"id":"L1","product":"shelf40","x":24,"y":2,"z":0,"r":0},{"id":"L2","product":"shelf40","x":184,"y":2,"z":0,"r":0},{"id":"B1","product":"shelf80","x":332,"y":3,"z":0,"r":0},{"id":"B2","product":"shelf80","x":412,"y":3,"z":0,"r":0},{"id":"LED","product":"navlinge","x":368.5,"y":6,"z":177,"r":0,"parentId":"B1","dx":36.5,"dy":3,"dz":177},{"id":"LED2","product":"navlinge","x":448.5,"y":6,"z":177,"r":0,"parentId":"B2","dx":36.5,"dy":3,"dz":177}]];
function migrateLayouts(oldLayouts){
 return defaults.map((design,j)=>{
    const saved=oldLayouts?.[j],before=priorDefaults[j];
    if(!Array.isArray(before)||!Array.isArray(saved)||saved.length>150)return design;
    const byId=rows=>new Map(rows.map(i=>[i.id,i]));
    const old=byId(before),modified=byId(saved),result=byId(design);
    for(const previous of before){
       const next=modified.get(previous.id),baseline=result.get(previous.id);
       if(!next){result.delete(previous.id);continue}
       if(!baseline){if(JSON.stringify(next)!==JSON.stringify(previous))result.set(next.id,{...next});continue}
       const merged={...baseline};
       for(const key of ["product","x","y","z","r","parentId","dx","dy","dz"]){
          if(next[key]!==previous[key]){if(next[key]===undefined)delete merged[key];else merged[key]=next[key]}
       }
       result.set(merged.id,merged);
    }
    for(const extra of saved)if(!old.has(extra.id))result.set(extra.id,{...extra});
    return Array.from(result.values()).filter(i=>!i.parentId||result.has(i.parentId));
 });
}
try{
 const current=JSON.parse(localStorage.getItem(storeKey)),previous=current?null:JSON.parse(localStorage.getItem("salon-3d-layout-v1")),saved=current||previous;
 if(saved?.v===1){
   const layouts=current?saved.layouts:migrateLayouts(saved.layouts);
   layouts?.forEach((l,position)=>{
     // Previous releases stored Mi salón immediately after the ninth proposal.
     let j=position;
     if(current&&Array.isArray(saved.schemeNames))j=schemes.findIndex(s=>s.n===saved.schemeNames[position]);
     else if(current&&layouts.length===schemes.length-1&&position===photoVariantIndex)j=schemes.length-1;
     if(schemes[j]){restore(j,l);edited[j]=JSON.stringify(pack(schemes[j]))!==JSON.stringify(defaults[j])}
   });
   saved.cameras?.forEach((c,j)=>{if(cameras[j]&&["x","y","z","yaw","pitch","fov"].every(k=>Number.isFinite(c[k])))Object.assign(cameras[j],c)});
 }
}catch{}

function persist(){try{localStorage.setItem(storeKey,JSON.stringify({v:1,schemeNames:schemes.map(s=>s.n),layouts:schemes.map(pack),cameras}))}catch{$("editStatus").textContent="El navegador conserva esta edición durante la sesión."}}
function checkpoint(){undo[index].push(pack(schemes[index]));if(undo[index].length>35)undo[index].shift();redo[index].length=0}
function applyUndo(from,to){if(!from[index].length)return;to[index].push(pack(schemes[index]));restore(index,from[index].pop());selected=schemes[index].items.find(i=>i.product)?.id||"M";finish("Distribución actualizada.")}
function finish(msg){$("pieceFeedback").textContent=msg;if(index===studioIndex){releasePlacement();studioNotice=msg}empty=false;edited[index]=true;syncChildren(schemes[index].items);tally(schemes[index]);budgetIndex=-1;persist();render();$("editStatus").textContent=msg}
function selectedItem(){return schemes[index].items.find(i=>i.id===selected)}

function overlaps(i){
 if(!i||i.parentId||i.existing||i.k==="rug")return [];
 const z=i.z||0,shapes=footprints(i);
 return schemes[index].items.filter(a=>{
   if(a.k==="rug"||a.id===i.id||a.parentId===i.id||a.id===i.parentId)return false;
   const az=a.z||0;if(Math.min(z+i.h,az+a.h)-Math.max(z,az)<=2)return false;
   return footprints(a).some(q=>shapes.some(p=>Math.min(p.x+p.w,q.x+q.w)-Math.max(q.x,p.x)>1&&Math.min(p.y+p.d,q.y+q.d)-Math.max(p.y,q.y)>1));
 }).map(a=>a.n);
}

function canMove(i,x,y,z,r){
 const next={...i,x,y,z,r};if(!contained(next))return false;
 if(next.product==="vineHang"&&Math.abs(z+next.h-260)>.1)return false;
 const children=schemes[index].items.filter(a=>a.parentId===i.id).map(a=>({...a}));
 syncChildren([next,...children]);return children.every(contained);
}
function drapeSupport(next){
 const rot=next.r;
 const coords=rot===0?[47,13]:rot===90?[next.d-13,47]:rot===180?[next.w-47,next.d-13]:[13,next.w-47];
 const x=next.x+coords[0],y=next.y+coords[1];
 return schemes[index].items.find(a=>{if(!validTallHost(a))return false;const [w,d]=dims(a);return Math.abs(next.z+72-((a.z||0)+a.h))<.6&&x-11.5>=a.x-.1&&x+11.5<=a.x+w+.1&&y-11.5>=a.y-.1&&y+11.5<=a.y+d+.1});
}
function moveTo(i,x,y,z,r){
 if(!i)return false;
 if(i.product==="vineHang"&&Math.abs(z+i.h-260)>.1){$("editStatus").textContent="La suspensión llega al techo. Mantén Z en 140 cm.";return false}
 if(!canMove(i,x,y,z,r)){$("editStatus").textContent="La pieza o uno de sus accesorios entraría en la pared o saldría de la estancia.";return false}
 let attachment;
 if(i.product==="vineDrape"){
   const a=drapeSupport({...i,x,y,z,r});
   if(!a){$("editStatus").textContent="La maceta necesita una balda alta debajo. Elige una vitrina en el editor y añade la cascada desde el catálogo.";return false}
   const px=x-a.x,py=y-a.y;
   const off=r===0?[px,py]:r===90?[py,a.d-px-i.d]:r===180?[a.w-px-i.w,a.d-py-i.d]:[a.w-py-i.w,px];
   attachment={parentId:a.id,...attachedOffset(a,i,x,y,r),dz:a.h-72};
 }
 checkpoint();if(x!==i.x||y!==i.y||z!==(i.z||0)||r!==i.r)delete i.parentId;
 Object.assign(i,{x,y,z,r},attachment||{});finish("Posición guardada para los cuatro ángulos y el recorrido.");return true;
}

function v3inputs(){const i=selectedItem(),items=schemes[index].items;
 $("objectPick").innerHTML=items.map(t=>'<option value="'+t.id+'" '+(t.id===selected?"selected":"")+'>'+t.id+' · '+t.n+'</option>').join("");
 for (const id of ["px3","py3","rot3","apply3"]) $(id).disabled = !i;
 $("pz3").disabled = !i || i.existing;
 $("remove3").disabled = !i || i.existing;
 if(i){$("px3").value=Math.round(i.x*10)/10;$("py3").value=Math.round(i.y*10)/10;$("pz3").value=Math.round((i.z||0)*10)/10;$("rot3").value=i.r}
 $("undo3").disabled=!undo[index].length;$("redo3").disabled=!redo[index].length;
 const hit=overlaps(i);const tvWarning=!items.some(a=>{if(a.k!=="tv")return false;const [w,d]=dims(a);return a.x<=TV_CENTER-18.7&&a.x+w>=TV_CENTER+18.7&&a.y<27&&a.y+d>=32&&Math.abs((a.z||0)+a.h-48)<4});$("overlap3").textContent=hit.length?"Revisa el solape con "+hit.join(", ")+".":tvWarning?"La pantalla está centrada a 139 cm. Revisa el apoyo del banco a 48 cm del suelo.":i?.existing?"Mueble propio. Puedes arrastrarlo en la planta o ajustar su posición y giro.":"";
}
$("objectPick").onchange=e=>select(e.target.value,false);
$("apply3").onclick=()=>{const i=selectedItem(),x=$("px3").valueAsNumber,y=$("py3").valueAsNumber,z=$("pz3").valueAsNumber,r=Number($("rot3").value);if(i&&x===i.x&&y===i.y&&z===(i.z||0)&&r!==i.r)turnPiece(r);else moveTo(i,x,y,z,r)};
$("remove3").onclick=()=>{const i=selectedItem();if(!i||i.existing)return;checkpoint();const s=schemes[index];s.items=s.items.filter(a=>a!==i&&!(a.parentId===i.id&&a.product==="vineDrape")); for(const a of s.items)if(a.parentId===i.id){delete a.parentId;a.z=0}if(!s.items.some(a=>a.id==="EN")){const ground=s.items.find(a=>a.id==="EN2");if(ground)ground.id="EN"}selected="M";finish(i.n+" eliminado. Puedes deshacerlo.")};
$("undo3").onclick=()=>applyUndo(undo,redo);$("redo3").onclick=()=>applyUndo(redo,undo);
$("default3").onclick=()=>{checkpoint();restore(index,defaults[index]);selected="S";finish("Distribución inicial recuperada.")};
function productPrice(p){return (p.priceEstimated?"≈ ":"")+euro(p.price)}
const shopNames=[...new Set(["Tikamoon","Kenay Home","Maisons du Monde","Sklum","IKEA",...studioProducts.map(p=>p.store)])];
const escapeText=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shop(p){return p.store||"IKEA"}
let catalogFilter="Últimas incorporaciones",visibleCards=10;
const kindNames=["Sofás","Butacas, bancos y pufs","Mesas de centro y auxiliares","Muebles de TV","Librerías y estantes","Aparadores y consolas","Iluminación","Plantas y decoración","Alfombras y textiles"];
function furnitureGroup(p){
 const k=templates[p.key]?.k||p.k;
 if(["sofa","chaise"].includes(k))return kindNames[0];
 if(["armchair","bench","chair","pouf"].includes(k)||/puf|banco arcón|banco con almacenaje/i.test(p.name))return kindNames[1];
 if(["oval","table","round"].includes(k))return kindNames[2];
 if(k==="tv"||k==="shelfTV")return kindNames[3];
 if(["shelf","ledge"].includes(k))return kindNames[4];
 if(k==="cab")return kindNames[5];
 if(k==="lamp"||p.key==="navlinge")return kindNames[6];
 if(["rug","cushion"].includes(k))return kindNames[8];
 return kindNames[7];
}
function setupKindFilter(id){
 $(id).innerHTML='<option value="">Cualquier tipo de pieza</option>'+kindNames.map(k=>'<option>'+escapeText(k)+'</option>').join("");
}
function varietyOrder(a,b){return (a.varietyRank??999)-(b.varietyRank??999)||Number(!!b.studioNew)-Number(!!a.studioNew)}

function matchingProducts(){
 return Object.values(catalog).filter(p=>p.key!=="skFoglerRincon"&&(!$("libraryKind").value||furnitureGroup(p)===$("libraryKind").value)&&(catalogFilter==="Todas"||(catalogFilter==="Tus fotos"?p.fromPhoto:catalogFilter==="Últimas incorporaciones"?Number.isInteger(p.varietyRank):catalogFilter==="Nuevas tiendas"?shop(p)!=="IKEA":shop(p)===catalogFilter))).sort(varietyOrder);
}
function thumbnailErrors(root){
 for(const im of root.querySelectorAll("img[data-key]")){
   const fallback=()=>{const p=catalog[im.dataset.key];
     if(p?.thumb&&!im.dataset.fallback){im.dataset.fallback="1";im.src=p.thumb;im.alt="Modelo 3D de "+p.name}
     else if(!p?.thumb){im.hidden=true;if(im.nextElementSibling)im.nextElementSibling.hidden=false}};
   im.onerror=fallback;if(im.complete&&im.naturalWidth===0)fallback();
 }
}
function drawCatalog(){
 const all=matchingProducts(),list=$("catalog3");let choice=list.value;
 if(!all.some(p=>p.key===choice))choice=all[0]?.key;
 list.innerHTML=all.map(p=>'<option value="'+p.key+'">'+escapeText(shop(p)+" · "+p.name)+'</option>').join("");list.value=choice;
 $("shopFilters").innerHTML=["Tus fotos","Últimas incorporaciones",...shopNames,"Todas"].map(v=>'<button class="tool" data-store="'+v+'" aria-pressed="'+(v===catalogFilter)+'">'+v+'</button>').join("");
 $("storeCards").innerHTML=all.slice(0,visibleCards).map(p=>'<button type="button" class="storeTile" data-model="'+p.key+'" aria-pressed="'+(p.key===choice)+'"><span class="storeImage"><img loading="lazy" referrerpolicy="no-referrer" data-key="'+p.key+'" src="'+escapeText(p.img)+'" alt="'+escapeText(p.name)+'"><small hidden>Ver modelo 3D</small></span><span class="storeCopy"><small>'+escapeText(shop(p))+'</small><b>'+escapeText(p.shortName||p.name)+'</b><span>'+escapeText(dimensions(p))+'</span><strong>'+productPrice(p)+'</strong></span></button>').join("");
 if(!all.length)$("storeCards").innerHTML="<p>Esta tienda no tiene piezas de este tipo en el catálogo.</p>";$("catalogViewer").hidden=!all.length;$("moreModels").hidden=all.length<=visibleCards;thumbnailErrors($("storeCards"));
}
function showProductInfo(k){
 const p=catalog[k];$("retailSource").href=p.url;$("retailSource").textContent="Ver en "+shop(p);
 $( "modelDetail" ).textContent=p.store?p.material+(p.note?" · "+p.note:""):"";if(p.priceURL)$("modelDetail").insertAdjacentHTML("beforeend"," "+billLink(p.priceURL,"Precio del vendedor"));
 for(const b of $("storeCards").querySelectorAll("[data-model]"))b.setAttribute("aria-pressed",String(b.dataset.model===k));
}
$("shopFilters").onclick=e=>{const b=e.target.closest("[data-store]");if(!b)return;catalogFilter=b.dataset.store;visibleCards=catalogFilter==="Tus fotos"?photoFurniture.length:catalogFilter==="Últimas incorporaciones"?10:8;drawCatalog();preview();$("shopFilters").querySelector('[data-store="'+catalogFilter+'"]')?.focus({preventScroll:true})};
$("storeCards").onclick=e=>{const b=e.target.closest("[data-model]");if(!b)return;$("catalog3").value=b.dataset.model;preview();$("catalogViewer").scrollIntoView({block:"nearest"});$("catalog3").focus({preventScroll:true})};
$("moreModels").onclick=()=>{visibleCards+=12;drawCatalog()};

const studioBounds=new WeakMap();
function productCamera(part,angle,aspect,elevation){
 let frame=studioBounds.get(part.faces);
 if(!frame){
   const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const t of part.faces)for(const v of [t.a,t.b,t.d])for(let i=0;i<3;i++){if(v[i]<lo[i])lo[i]=v[i];if(v[i]>hi[i])hi[i]=v[i]}
   const corners=[];for(const x of [lo[0],hi[0]])for(const y of [lo[1],hi[1]])for(const z of [lo[2],hi[2]])corners.push([x,y,z]);
   frame={corners,center:lo.map((v,i)=>(v+hi[i])/2),size:Math.max(...hi.map((v,i)=>v-lo[i]))};studioBounds.set(part.faces,frame)
 }
 const a=angle*Math.PI/180,dist=frame.size*2.7+8,c=frame.center,table=["table","oval"].includes(part.item.k);
 const eye=[c[0]+dist*Math.cos(a),c[1]+dist*Math.sin(a),c[2]+dist*(elevation===undefined?(table ? .64 : .34):Math.tan(elevation*Math.PI/180))];
 return fitCamera(c,eye,frame.corners,aspect);
}
let previewYaw=58,lastModelKey="";
function preview(){
 const key=$("catalog3").value,p=templates[key];if(!p)return;
 if(key!==lastModelKey){previewYaw=key==="skFoglerEsquina"?-128:["sofa","chaise","armchair","chair"].includes(p.k)?-64:52;$("spin3").value=previewYaw;lastModelKey=key}
 showProductInfo(key);const s=schemes[index],i={...p,x:0,y:0,z:0,r:0},part=engine.part(i,s);
 const w=engine.fast?900:600;
 engine.paint($("model3"),[part],productCamera(part,previewYaw,1.5),"model",w,w*2/3);
 $("modelSummary").textContent=catalog[key].name+" · "+dimensions(catalog[key])+" · "+productPrice(catalog[key]);
}
setupKindFilter("libraryKind");$("libraryKind").onchange=()=>{visibleCards=8;drawCatalog();preview()};drawCatalog();$("catalog3").onchange=preview;$("spin3").oninput=e=>{previewYaw=Number(e.target.value);preview()};
$("add3").onclick=()=>{if(index===studioIndex){chooseFurniture($("catalog3").value);$("editorDeck").scrollIntoView({block:"start"});return}const p=templates[$("catalog3").value];if(!p||addStyled(p))return;let i={...p,id:"N1",x:0,y:0,z:0,r:0};const items=schemes[index].items;let id=1;while(items.some(q=>q.id==="N"+id))id++;i.id="N"+id;let found=false;
 const host=selectedItem();if(i.k==="accessory"&&host&&host.product&&host.w>=i.w&&host.d>=i.d&&host.product!=="kentia"&&host.k!=="accessory"&&host.h+i.h<260){Object.assign(i,{parentId:host.id,dx:(host.w-i.w)/2,dy:(host.d-i.d)/2,dz:host.h});syncChildren([host,i]);found=contained(i)}
 for(let y=45;y<=380-i.d&&!found;y+=12)for(let x=18;x<=700-i.w;x+=12){i.x=x;i.y=y;if(contained(i)&&!overlaps(i).length){found=true;break}}
 if(!found){$("editStatus").textContent="No queda un hueco libre suficiente. Recoloca otra pieza antes de añadir esta.";return}
 checkpoint();items.push(i);selected=i.id;finish("Pieza añadida al plano, a las cámaras y al presupuesto.")};
let dragging=null,skipClick=false;
const planPoint=e=>{const p=$("plan").createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform($("plan").getScreenCTM().inverse())};
$("plan").onpointerdown=e=>{if(placing||ruler||iso||e.button!==0)return;const id=e.target.closest("[data-id]")?.dataset.id;const i=schemes[index].items.find(a=>a.id===id);if(!i)return;const p=planPoint(e);
 dragging={i,start:p,x:i.x,y:i.y,nx:i.x,ny:i.y,changed:false};$("plan").setPointerCapture(e.pointerId)};
$("plan").onpointermove=e=>{if(placing){studioGhost(planPoint(e));return}if(!dragging)return;const t=dragging,p=planPoint(e),rawX=Math.round(t.x+p.x-t.start.x),rawY=Math.round(t.y+p.y-t.start.y);const {x,y}=foglerDock(t.i,rawX,rawY);if(Math.abs(x-t.x)+Math.abs(y-t.y)<2&&!t.changed)return;
 if(canMove(t.i,x,y,t.i.z||0,t.i.r)){t.nx=x;t.ny=y;t.changed=true;const el=$("plan").querySelector('[data-id="'+t.i.id+'"]');if(el)el.setAttribute("transform","translate("+(x-t.x)+" "+(y-t.y)+")");$("editStatus").textContent="X "+x+" cm · Y "+y+" cm"}};
$("plan").onpointerup=e=>{if(!dragging)return;const t=dragging;dragging=null;if($("plan").hasPointerCapture(e.pointerId))$("plan").releasePointerCapture(e.pointerId);skipClick=true;selected=t.i.id;if(t.changed){if(!moveTo(t.i,t.nx,t.ny,t.i.z||0,t.i.r))renderPlan()}else select(t.i.id,false);setTimeout(()=>skipClick=false,0)};
$("plan").onpointercancel=()=>{dragging=null;renderPlan()};
let frameKey="",currentObjects=[],overviewKey="",empty=false;
function sceneObjects(){return empty?[{faces:engine.room()}]:engine.roomScene(schemes[index].items,schemes[index])}
function photo3(){const width=zoom.open?(engine.fast?1600:1120):960;const key=JSON.stringify([width,index,angle,cameras[angle],empty,schemes[index].items.map(i=>[i.id,i.product,i.x,i.y,i.z,i.r,i.w,i.d])]);if(frameKey===key)return;frameKey=key;currentObjects=sceneObjects();
 engine.paint($("visual"),currentObjects,cameras[angle],"room",width,width*3/4);
 const o=reference[originalIndexes[angle]];$("beforePhoto").src=o.src;$("beforePhoto").alt=o.alt;$("photoCaption").textContent=(empty?"Salón sin muebles":schemes[index].n)+" · "+viewNames[angle];
 $("views").innerHTML=viewNames.map((v,j)=>'<button class="tool" data-v="'+j+'" aria-pressed="'+(angle===j)+'">'+v+'</button>').join("");
 for(const k of ["x","y","z","yaw","pitch","fov"]){$("cam_"+k).value=Number(cameras[angle][k].toFixed(2))}$("empty3").setAttribute("aria-pressed",empty)
}
$("empty3").onclick=()=>{empty=!empty;photo3()};
$("camApply").onclick=()=>{const next={...cameras[angle]};for(const k of ["x","y","z","yaw","pitch","fov"]){const el=$("cam_"+k);if(!el.checkValidity()||!Number.isFinite(el.valueAsNumber)){el.reportValidity();return}next[k]=el.valueAsNumber}cameras[angle]=next;persist();photo3()};
$("camReset").onclick=()=>{cameras[angle]={...CALIBRATION[angle]};persist();photo3()};
function fitCamera(target,eye,points,aspect){const delta=target.map((v,i)=>v-eye[i]),yaw=Math.atan2(delta[1],delta[0]),pitch=Math.atan2(delta[2],Math.hypot(delta[0],delta[1]));let us=[],vs=[];for(let p of points){const [x,y,z]=p.map((v,i)=>v-eye[i]);const h=x*Math.cos(yaw)+y*Math.sin(yaw),depth=h*Math.cos(pitch)+z*Math.sin(pitch);us.push((-x*Math.sin(yaw)+y*Math.cos(yaw))/depth);vs.push((-h*Math.sin(pitch)+z*Math.cos(pitch))/depth)}const l=Math.min(...us),r=Math.max(...us),b=Math.min(...vs),t=Math.max(...vs),scale=.90/Math.max(r-l,(t-b)*aspect);return{x:eye[0],y:eye[1],z:eye[2],yaw:yaw*180/Math.PI,pitch:pitch*180/Math.PI,fov:2*Math.atan(.5/scale)*180/Math.PI,cx:.5-scale*(l+r)/2,cy:.5+scale*aspect*(b+t)/2}}
function overview(){const key=JSON.stringify([index,schemes[index].items.map(i=>[i.id,i.product,i.x,i.y,i.z,i.r,i.w,i.d])]);if(key===overviewKey)return;overviewKey=key;const points=[[0,0,0],[700,0,0],[0,380,0],[700,380,0]];for(const i of schemes[index].items){const [w,d]=dims(i);for(const x of [i.x,i.x+w])for(const y of [i.y,i.y+d])points.push([x,y,(i.z||0)+i.h])}const cam=fitCamera([350,190,72],[1050,1550,1160],points,870/510);engine.paint($("overview3"),engine.roomScene(schemes[index].items,schemes[index]),cam,"overview",870,510)}

function render(){dismissRealPhoto();if(!selectedItem()&&!walls.some(w=>w[0]===selected))selected=schemes[index].items.find(i=>i.product)?.id||"M";studioState();updatePhoto();updateBudget();v3inputs();selectedActions();plantControl();
 const s=schemes[index],i=s.items.find(i=>i.id===selected),w=walls.find(w=>w[0]===selected);
 $("tabs").innerHTML=schemes.map((v,j)=>({v,j})).sort((a,b)=>Number(b.j===photoVariantIndex)-Number(a.j===photoVariantIndex)||Number(!!b.v.hero)-Number(!!a.v.hero)).map(({v,j})=>`<button class="tab" data-s="${j}" aria-pressed="${index===j}"><span><strong>${v.n}</strong><small>${v.tag}</small></span><span class="colors" aria-hidden="true">${v.colors.map(c=>`<i style="background:${c}"></i>`).join("")}</span></button>`).join("");
 $("title").textContent=s.n;$("layoutText").textContent=(edited[index]?"Distribución personalizada. Las posiciones y las cantidades corresponden a tu edición.":s.story)+" Medidas en orden de ancho, fondo y alto.";
 $("flat").setAttribute("aria-pressed",!iso);$("volume").setAttribute("aria-pressed",iso);
 $("measure").setAttribute("aria-pressed",ruler);$("units").textContent="Unidad: "+(metric?"m":"cm");
 const grid=(entries)=>`<div class="dimgrid">${entries.map(([label,v])=>`<div><small>${label}</small><strong>${v}</strong></div>`).join("")}</div>`;
 $("info").innerHTML=`<div class="eyebrow">${i?"Mobiliario seleccionado":"Arquitectura"}</div><div class="big">${i?i.n:w[1]}</div><div class="chip">${i?i.material:w[3]?"Medida aproximada":"Cota de tus planos"}</div>${i?grid([["Ancho",fmt(i.w,i.existing&&!(i.id==="M"&&i.known))],["Fondo",fmt(i.d,i.existing&&!(i.id==="M"&&i.known))],["Alto",fmt(i.h,i.existing)]]):grid([["Longitud",fmt(w[2],w[3])]])}<p class="desc">${i?i.note:w[4]}</p><div class="palette"><b>Materiales de la propuesta</b>${s.mat}</div>`;
 if(i?.product){const p=catalog[i.product];$("info").insertAdjacentHTML("beforeend",'<div class="productPeek"><a href="'+p.url+'" target="_blank" rel="noopener noreferrer"><img alt="Foto de catálogo de '+p.name+'" src="'+p.img+'" loading="lazy" referrerpolicy="no-referrer" style="width:100%;height:105px;object-fit:contain;background:white;border-radius:4px"></a><strong>'+productPrice(p)+'</strong> · '+billLink(p.url,"Ficha oficial")+'</div>')}
 $("pieces").innerHTML=s.items.map(i=>`<tr class="${i.id===selected?"selrow":""}"><td><button class="rowbtn" data-id="${i.id}">${i.id} · ${i.n}</button></td><td>${size(i)}</td><td>${i.material}</td></tr>`).join("");
 $("walls").innerHTML=walls.map(w=>`<tr class="${w[0]===selected?"selrow":""}"><td><button class="rowbtn" data-id="${w[0]}">${w[1]}</button></td><td>${fmt(w[2],w[3])}</td><td>${w[4]}</td></tr>`).join("");
 renderPlan();
}
function select(id,fromList){$("pieceFeedback").textContent="";selected=id;if(walls.some(w=>w[0]===id))iso=false;ruler=false;marks=[];render();if(fromList)$("board").scrollIntoView({block:"start"})}
$("tabs").onclick=e=>{const b=e.target.closest("[data-s]");if(b){$("pieceFeedback").textContent="";index=Number(b.dataset.s);selected=schemes[index].items.find(i=>i.id==="S")?.id||schemes[index].items[0].id;marks=[];ruler=false;render();$("tabs").querySelector("[data-s=\""+index+"\"]")?.focus({preventScroll:true})}};
$("flat").onclick=()=>{iso=false;render()};$("volume").onclick=()=>{releasePlacement();iso=true;ruler=false;marks=[];if(walls.some(w=>w[0]===selected))selected="S";render()};
$("measure").onclick=()=>{releasePlacement();iso=false;ruler=!ruler;marks=[];render()};$("units").onclick=()=>{metric=!metric;render()};
$("plan").onclick=e=>{if(skipClick)return;if(placing){dropFurniture(planPoint(e));return}if(ruler){let svg=$("plan"),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;let q=p.matrixTransform(svg.getScreenCTM().inverse());if(marks.length===2)marks=[];marks.push({x:q.x,y:q.y});renderPlan();return}const g=e.target.closest("[data-id]");if(g)select(g.dataset.id,false)};
$("plan").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){let g=e.target.closest("[data-id]");if(g){e.preventDefault();select(g.dataset.id,false);$("plan").querySelector(`[data-id="${g.dataset.id}"]`)?.focus()}}};
for(let id of ["pieces","walls"])$(id).onclick=e=>{const b=e.target.closest("button");if(b)select(b.dataset.id,true)};
$("refs").onclick=e=>{let b=e.target.closest("button");if(b){let img=b.querySelector("img");$("large").src=img.src;$("large").alt=img.alt;$("caption").textContent=img.alt;$("lightbox").showModal()}};

setupWalk({ $, cameras, engine, sceneObjects, getView: () => ({ angle, empty, scheme: schemes[index] }) });

function setupWindowEditor(){
 const keys=["tvGap","first","pier","second","head"],factory={...WINDOW_WALL},storage="salon-wall-openings-v2",form=$("windowForm");
 let userSizes=false,source="photo";
 const presets={photo:factory,plan:{tvGap:72,first:111,pier:11,second:111,head:factory.head},sketch:{tvGap:43,first:137,pier:9,second:137,head:factory.head}};
 const evidence={photo:"Las dos fotos de frente permiten situar el pilar central y el alto del marco. Las cortinas ocultan las jambas exteriores. Se ha supuesto el mismo ancho para ambos huecos.",plan:"Lectura aproximada de las bandas azules del plano técnico sobre la pared de 3,80 m. La altura se estima con las fotos.",sketch:"Lectura aproximada de las bandas azules del croquis que incluye el sofá y la mesa. La altura se estima con las fotos.",custom:"Cotas que has introducido para esta pared."};
 function syncReference(){$("windowReference").value=source;$("windowEvidence").textContent=evidence[source];$("windowSourceImage").hidden=source==="custom";$("windowSourceImage").textContent=source==="photo"?"Ver desde el comedor":source==="plan"?"Ver el plano técnico":"Ver el croquis original";$("windowSourceSecond").hidden=source!=="photo"}
 const valid=v=>keys.every(k=>Number.isFinite(v[k])&&v[k]>=0)&&v.first>=16&&v.second>=16&&v.head>=60&&v.head<=246&&v.tvGap+v.first+v.pier+v.second<=380.00001;
 const number=v=>v.toLocaleString("es-ES",{maximumFractionDigits:1});
 function widths(){
   const a=windowIntervals();
   for(let j=0;j<2;j++){const row=walls.find(w=>w[0]==="w"+(j+1));row[2]=a[j][1]-a[j][0];row[3]=!userSizes;row[6]=a[j][0];row[8]=a[j][1];row[4]=(j===0?"Hueco junto a la tele. ":"Hueco junto al sofá. ")+(userSizes?"Medidas introducidas.":"Medidas estimadas de las fotos y los planos.")+" Distancia desde la pared de la tele hasta la primera jamba: "+number(a[j][0])+" cm."}
 }
 function refreshInputs(){for(const k of keys)$("win_"+k).value=WINDOW_WALL[k];$("windowClear").checked=!!WINDOW_WALL.curtainsOpen;draft()}
 function draft(){
   const v=Object.fromEntries(keys.map(k=>[k,$("win_"+k).valueAsNumber]));
   const rem=380-v.tvGap-v.first-v.pier-v.second;
   $("win_tail").textContent=Number.isFinite(rem)?number(rem)+" cm":"—";
   if(!valid(v))return;
   const h=v.head,ends=[[v.tvGap,v.first],[v.tvGap+v.first+v.pier,v.second]],svg=$("windowDiagram");
   svg.setAttribute("viewBox","-12 -12 404 299");svg.style.maxHeight="185px";
   svg.innerHTML='<rect width="380" height="260" fill="#f0e9db" stroke="#888b79" stroke-width="2"/>'+ends.map(([y,w])=>'<rect x="'+(380-y-w)+'" y="'+(260-h)+'" width="'+w+'" height="'+h+'" fill="#b9cfcd" stroke="#586f6c" stroke-width="3"/>').join("")+'<g font-family="Segoe UI, sans-serif" font-size="15" fill="#38483d"><text x="0" y="282">Sofá</text><text x="380" y="282" text-anchor="end">Tele</text></g>';
 }
 function refreshRoom(){
   widths();engine.invalidateRoom();frameKey="";overviewKey="";render();
 }
 function describe(){return userSizes?"Medidas introducidas por ti.":"Posición y tamaño estimados a partir de las fotos y los planos."}
 try{const saved=JSON.parse(localStorage.getItem(storage));if(saved&&valid(saved)){for(const k of keys)WINDOW_WALL[k]=saved[k];source=Object.hasOwn(presets,saved.source)?saved.source:"custom";userSizes=source==="custom"}}catch{}
 widths();refreshInputs();syncReference();$("windowStatus").textContent=describe();
 $("windowSourceImage").onclick=()=>openImage(reference[source==="photo"?1:source==="plan"?0:5]);$("windowSourceSecond").onclick=()=>openImage(reference[3]);
 form.oninput=draft;
 form.onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(keys.map(k=>[k,$("win_"+k).valueAsNumber]));if(!valid(values)){$("windowStatus").textContent="Revisa las cotas. La suma horizontal debe caber en los 380 cm de fachada.";return}Object.assign(WINDOW_WALL,values);userSizes=true;source="custom";syncReference();try{localStorage.setItem(storage,JSON.stringify({...values,source}))}catch{}refreshRoom();$("windowStatus").textContent="Cotas aplicadas a la planta, las cuatro cámaras y el recorrido."};
 $("windowReset").onclick=()=>{Object.assign(WINDOW_WALL,factory);WINDOW_WALL.curtainsOpen=false;userSizes=false;source="photo";syncReference();try{localStorage.removeItem(storage)}catch{}refreshInputs();refreshRoom();$("windowStatus").textContent=describe()};
 $("windowReference").onchange=e=>{const next=e.target.value;if(!Object.hasOwn(presets,next))return;const opened=WINDOW_WALL.curtainsOpen;source=next;userSizes=false;Object.assign(WINDOW_WALL,presets[next]);WINDOW_WALL.curtainsOpen=opened;try{localStorage.setItem(storage,JSON.stringify({...WINDOW_WALL,source}))}catch{}refreshInputs();syncReference();refreshRoom();$("windowStatus").textContent="Referencia aplicada a todas las vistas."};
 $("windowClear").onchange=e=>{WINDOW_WALL.curtainsOpen=e.target.checked;refreshRoom();$("windowStatus").textContent=describe()+(WINDOW_WALL.curtainsOpen?" Cortinas apartadas en la escena.":" Cortinas en su posición habitual.")};
}
setupWindowEditor();
function selectedActions(){
 const i=selectedItem(),enabled=!!i&&!placing;
 $("selectedDetail3").disabled=!i||!!placing;$("selectedRealPhoto").disabled=!i||!!placing;$("splitFogler").hidden=!(enabled&&i.product==="skFoglerRincon");$("pieceTurn").disabled=!enabled;$("pieceDelete").disabled=!enabled||i.existing;
 $("pieceUndo").disabled=!undo[index].length;
 $("pieceAngle").textContent=placing?"Colocando "+catalog[placing.key].name:i?(i.r||0)+"°":"Selecciona un mueble";
}
function rotationNotice(msg){
 $("pieceFeedback").textContent=msg;
 $("editStatus").textContent=msg;
}
function clampOrigin(v,extent,limit){return Math.max(0,Math.min(limit-extent,v))}
function attachedOffset(parent,child,x,y,rotation){
 const relative=(rotation-parent.r+360)%360;
 const [w,d]=dims({...child,r:relative}),px=x-parent.x,py=y-parent.y;
 const local=parent.r===90?[py,parent.d-px-d]:parent.r===180?[parent.w-px-w,parent.d-py-d]:parent.r===270?[parent.w-py-w,px]:[px,py];
 return {dx:local[0],dy:local[1],dr:relative};
}
function turnPiece(target){
 const i=selectedItem();if(!i||placing)return;
 const s=schemes[index],next={...i,r:[0,90,180,270].includes(target)?target:(i.r+90)%360},[ow,od]=dims(i),[w,d]=dims(next);
 const parent=i.parentId&&s.items.find(a=>a.id===i.parentId);
 let x=i.x+(ow-w)/2,y=i.y+(od-d)/2;
 if(parent&&i.product==="vineDrape"){
   const potOffset=r=>[[47,13],[i.d-13,47],[i.w-47,i.d-13],[13,i.w-47]][r/90];
   const a=potOffset(i.r),b=potOffset(next.r);x=i.x+a[0]-b[0];y=i.y+a[1]-b[1];
 }else{
   const children=s.items.filter(a=>a.parentId===i.id).map(a=>({...a}));
   const projected={...next,x:0,y:0};syncChildren([projected,...children]);
   const group=[projected,...children],left=Math.min(...group.map(a=>a.x)),top=Math.min(...group.map(a=>a.y)),right=Math.max(...group.map(a=>a.x+dims(a)[0])),bottom=Math.max(...group.map(a=>a.y+dims(a)[1]));
   x=clampOrigin(x+left,right-left,700)-left;y=clampOrigin(y+top,bottom-top,380)-top;
 }
 // If the new footprint intersects the 15 cm pier, move it just clear of its face.
 const positions=[[x,y],[x,Math.max(y,15)],[278-w,y],[320,y]].filter(([px,py],j)=>j===0||(!parent&&x<320&&x+w>278&&y<15&&Math.hypot(px-x,py-y)<46));
 const position=positions.find(([px,py])=>canMove(i,px,py,i.z||0,next.r));
 if(!position){rotationNotice("La pieza o sus accesorios tocarían una pared. Sepárala un poco y vuelve a girarla.");return}
 [next.x,next.y]=position;
 if(parent)Object.assign(next,attachedOffset(parent,next,next.x,next.y,next.r));
 checkpoint();Object.assign(i,next);finish(i.n+" · Giro "+i.r+"°.");
 rotationNotice(i.n+" · "+i.r+"°");
}
$("pieceTurn").onclick=turnPiece;
$("pieceDelete").onclick=()=>{const i=selectedItem();if(!i||i.existing||placing)return;$("remove3").onclick();rotationNotice(i.n+" eliminado. Puedes deshacerlo.")};
$("pieceUndo").onclick=()=>{$("undo3").onclick();rotationNotice("Último cambio deshecho.")};

const studioIndex=schemes.length-1;
const isFoglerModule=i=>i?.product==="skFoglerRecto"||i?.product==="skFoglerEsquina";
function dockFaces(i){
 const r=i.r/90,open=i.product==="skFoglerEsquina"?[0,3]:[1,3];
 return open.map(n=>(n+r)%4);
}
function foglerDock(i,x,y){
 if(!isFoglerModule(i)||!$("foglerMagnet").checked)return {x,y};
 const proposal={...i,x,y},[w,d]=dims(i),ours=dockFaces(i);
 let best=15,match=null;
 const others=schemes[index].items.filter(a=>isFoglerModule(a)&&a.id!==i.id&&Math.abs((a.z||0)-(i.z||0))<.1);
 for(const host of others){
   const [hw,hd]=dims(host);
   for(const side of dockFaces(host)){
     if(!ours.includes((side+2)%4))continue;
     const px=side===1?host.x+hw:side===3?host.x-w:host.x+(hw-w)/2;
     const py=side===2?host.y+hd:side===0?host.y-d:host.y+(hd-d)/2;
     const distance=Math.hypot(px-x,py-y);
     if(distance>=best||!contained({...proposal,x:px,y:py}))continue;
     const blocked=others.some(a=>{const [aw,ad]=dims(a);return Math.min(px+w,a.x+aw)-Math.max(px,a.x)>.01&&Math.min(py+d,a.y+ad)-Math.max(py,a.y)>.01});
     if(!blocked){match={x:px,y:py,joined:true};best=distance}
   }
 }
 return match||{x,y};
}
function foglerUnits(group,ids){
 const rot=group.r||0;
 return [[0,97,90],[97,97,0],[97,0,270]].map(([lx,ly,localAngle],j)=>{
   const offset=rot===90?[97-ly,lx]:rot===180?[97-lx,97-ly]:rot===270?[ly,97-lx]:[lx,ly];
   return {...templates.skFoglerEsquina,id:ids[j],x:group.x+offset[0],y:group.y+offset[1],z:group.z||0,r:(rot+localAngle)%360};
 });
}
function splitFogler(){
 const group=selectedItem(),scene=schemes[index];if(group?.product!=="skFoglerRincon")return;
 if(scene.items.filter(a=>a.product).length>148){$("pieceFeedback").textContent="Retira dos piezas antes de separar esta composición.";return}
 const ids=[group.id],occupied=new Set(scene.items.map(a=>a.id));let n=1;
 while(ids.length<3){const id="N"+n++;if(!occupied.has(id))ids.push(id)}
 const units=foglerUnits(group,ids);checkpoint();
 for(const child of scene.items.filter(a=>a.parentId===group.id)){
   const [w,d]=dims(child),cx=child.x+w/2,cy=child.y+d/2;
   const nearest=units.reduce((a,b)=>Math.hypot(cx-a.x-48.5,cy-a.y-48.5)<=Math.hypot(cx-b.x-48.5,cy-b.y-48.5)?a:b);
   Object.assign(child,attachedOffset(nearest,child,child.x,child.y,child.r),{parentId:nearest.id,dz:(child.z||0)-(nearest.z||0)});
 }
 scene.items.splice(scene.items.indexOf(group),1,...units);selected=units[0].id;
 finish("Tres módulos Fogler independientes. Selecciona uno para moverlo o girarlo.");
}
$("splitFogler").onclick=splitFogler;
$("foglerStraight").onclick=()=>chooseFurniture("skFoglerRecto");
$("foglerCorner").onclick=()=>chooseFurniture("skFoglerEsquina");
const lSeed=styleSeeds.find(s=>s.id==="foglerRincon");
if(lSeed){
 const old=lSeed.items.find(i=>i.product==="skFoglerRincon");
 if(old)lSeed.items.splice(lSeed.items.indexOf(old),1,...foglerUnits(old,["S","S2","S3"]));
 lSeed.desc="Tres esquineros independientes con el lateral hacia el comedor. Puedes retirar, girar o añadir módulos.";
}
styleSeeds.unshift({id:"foglerLinea",n:"Fogler modular · en línea",desc:"Dos extremos esquineros y un central de 78 cm. Medida nominal de la composición: 272 × 97 cm. Cada módulo se edita por separado.",items:[
 {id:"F1",product:"skFoglerEsquina",x:105,y:278,z:0,r:90},{id:"F2",product:"skFoglerRecto",x:202,y:278,z:0,r:0},{id:"F3",product:"skFoglerEsquina",x:280,y:278,z:0,r:0},
 {id:"TV",product:"tvPale",x:79,y:1,z:0,r:0},{id:"C",product:"borgeby",x:167,y:164,z:0,r:0}
]});

let placing=null, lastStudioPoint=null, studioNotice="", studioFilterStamp=null;
const categoryWords={sofa:"sofá tres plazas",chaise:"sofá chaise longue",cab:"almacenaje aparador consola banco",tv:"mueble televisión banco",shelf:"librería vitrina estantería",armchair:"butaca sillón",oval:"mesa auxiliar centro puf",round:"mesa redonda auxiliar",table:"mesa centro auxiliar",bench:"banco asiento",plant:"planta verde",art:"cuadro lámina arte",rug:"alfombra",mirror:"espejo",accessory:"accesorio decoración",cushion:"cojín",ledge:"balda repisa",lamp:"lámpara"};
const plain=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function studioList(){
 const scroll=$("studioCards").scrollTop;
 const query=plain($("studioSearch").value).trim().split(/\s+/).filter(Boolean),store=$("studioShop").value;
 const list=Object.values(catalog).filter(p=>{if(p.key==="skFoglerRincon")return false;
   const hay=plain([p.name,p.shortName||"",shop(p),templates[p.key].material,categoryWords[templates[p.key].k]||""].join(" "));
   return (!$("studioKind").value||furnitureGroup(p)===$("studioKind").value)&&(!store||shop(p)===store)&&query.every(v=>hay.includes(v));
 }).sort(varietyOrder);
 $("studioResults").textContent=list.length+" de "+(Object.keys(catalog).length-1)+" referencias";
 $("studioCards").innerHTML=list.length?list.map(p=>'<button class="studioTile" data-place="'+p.key+'" aria-pressed="'+(placing?.key===p.key)+'"><span class="studioPhoto" style="background-image:url('+escapeText(p.thumb||p.img)+')"><img alt="" loading="lazy" referrerpolicy="no-referrer" data-key="'+p.key+'" src="'+escapeText(p.img)+'"></span><span><b>'+escapeText(p.shortName||p.name)+'</b><small>'+escapeText(shop(p))+' · '+productPrice(p)+'</small><small>'+escapeText(dimensions(p))+'</small></span></button>').join(""):'<p>Prueba con otro nombre, material o tienda.</p>';
 thumbnailErrors($("studioCards"));$("studioCards").scrollTop=scroll;
}
function studioState(){
 const active=index===studioIndex;
 $("editorDeck").setAttribute("data-personal",String(active));
 $("add3").textContent=active?"Colocar en mi plano":"Añadir a esta distribución";
 $("default3").textContent=active?"Volver al salón sin muebles nuevos":"Recuperar propuesta inicial";
 if(!active){placing=null;lastStudioPoint=null;studioNotice="";studioFilterStamp=null;return}
 const s=schemes[index],n=s.items.filter(i=>i.product).length,b=budget(s);
 $("studioCount").textContent=n+" "+(n===1?"pieza añadida":"piezas añadidas");
 $("studioCost").textContent="Montaje propio "+euro(b.own)+" · Profesional ≈ "+euro(b.pro)+(b.pending?' · portes pendientes':'');
 $("studioPick").textContent=placing?catalog[placing.key].name+" · "+placing.r+"°":"Colocación en planta";
 $("studioStatus").textContent=studioNotice||(placing?"Toca la planta para colocar la pieza.":"Elige un mueble o arrastra una pieza de la planta.");
 $("studioActions").hidden=!placing;
 if(s.bill.skFoglerRecto&&catalog.skFoglerRecto.priceEstimated)$("studioCost").textContent+=" · precio del recto estimado";const stamp=JSON.stringify([$("studioSearch").value,$("studioShop").value,$("studioKind").value,placing?.key]);
 if(stamp!==studioFilterStamp){studioFilterStamp=stamp;studioList()}
}
function releasePlacement(){placing=null;lastStudioPoint=null;studioNotice=""}
function chooseFurniture(key){
 $("pieceFeedback").textContent="";if(!templates[key]||index!==studioIndex)return;
 placing={key,r:0};lastStudioPoint=null;studioNotice=key==="vineDrape"?"Toca la librería alta que sostendrá la maceta.":templates[key].k==="cushion"?"Toca el asiento del sofá donde quieras poner el cojín.":"Toca el centro de la posición deseada en la planta.";
 iso=false;ruler=false;marks=[];render();
}
const clampTo=(v,max)=>Math.min(Math.max(0,v),Math.max(0,max));
function studioCandidate(point){
 const t=templates[placing.key],items=schemes[index].items;
 const item={...t,id:"preview",r:placing.r,z:0,x:0,y:0};
 const [w,d]=dims(item);
 item.x=Math.round(point.x-w/2);item.y=Math.round(point.y-d/2);if(isFoglerModule(item))Object.assign(item,foglerDock(item,item.x,item.y));
 if(t.product==="vineHang")item.z=260-t.h;
 else if(["ledge","art","mirror"].includes(t.k))item.z=Math.min(t.k==="ledge"?154:132,260-t.h);
 const onTop=a=>{if(a.product==="skFoglerRincon")return footprints(a).some(b=>point.x>=b.x&&point.y>=b.y&&point.x<=b.x+b.w&&point.y<=b.y+b.d);const [aw,ad]=dims(a);return point.x>=a.x&&point.x<=a.x+aw&&point.y>=a.y&&point.y<=a.y+ad};
 const host=items.filter(a=>onTop(a)&&(
   t.product==="vineDrape"?validTallHost(a):
   t.k==="cushion"?["sofa","chaise","armchair"].includes(a.k)&&a.w>=t.w&&a.d>=t.d:
   t.k==="accessory"&&["tv","table","oval","round","cab","ledge","shelf"].includes(a.k)&&a.w>=t.w&&a.d>=t.d&&(a.z||0)+a.h+t.h<=260
 )).sort((a,b)=>((b.z||0)+b.h)-((a.z||0)+a.h))[0];
 if(t.product==="vineDrape"){
   if(!host)return {item,error:"Toca una librería o vitrina alta para apoyar la maceta."};
   Object.assign(item,vineAt(t.product,host),{id:"preview"});syncChildren([host,item]);
 }else if(t.k==="cushion"&&!host){
   return {item,error:"Toca un sofá o una butaca con asiento suficiente para este cojín."};
 }else if(host){
   const x=point.x-host.x,y=point.y-host.y;
   const local=host.r===90?[y,host.d-x]:host.r===180?[host.w-x,host.d-y]:host.r===270?[host.w-y,x]:[x,y];
   Object.assign(item,{parentId:host.id,dx:clampTo(Math.round(local[0]-t.w/2),host.w-t.w),dy:clampTo(Math.round(local[1]-t.d/2),host.d-t.d),dz:t.k==="cushion"?44:host.h});
   syncChildren([host,item]);
 }
 if(!contained(item))return {item,error:"La pieza sobresale del salón o entra en el resalte. Prueba un poco más adentro."};
 return {item,error:""};
}
function studioGhost(point){
 lastStudioPoint=point;const layer=$("plan").querySelector("[data-studio-ghost]");if(!placing||!layer)return;
 if(!point){layer.innerHTML="";return}
 const {item,error}=studioCandidate(point),[w,d]=dims(item),c=error?"#a94430":"#386740";
 layer.innerHTML='<rect x="'+item.x+'" y="'+item.y+'" width="'+w+'" height="'+d+'" rx="2" fill="'+c+'" fill-opacity=".23" stroke="'+c+'" stroke-width="2" stroke-dasharray="6 3"/><text x="'+(item.x+w/2)+'" y="'+(item.y+d/2)+'" text-anchor="middle" fill="#21372a" stroke="white" stroke-width="2.5" paint-order="stroke" font-size="12">'+fmt(w)+' × '+fmt(d)+'</text>';
}
function dropFurniture(point){
 if(!placing||index!==studioIndex)return;
 const {item,error}=studioCandidate(point);
 if(error){studioNotice=error;studioState();return}
 const s=schemes[index];if(s.items.filter(a=>a.product).length>=150){studioNotice="Has llegado a 150 piezas. Retira una para añadir otra.";studioState();return}
 let n=1;while(s.items.some(a=>a.id==="N"+n))n++;
 item.id="N"+n;const conflicts=overlaps(item);
 checkpoint();s.items.push(item);selected=item.id;releasePlacement();
 studioNotice=item.n+" colocado."+ (conflicts.length?" Revisa el solape con "+conflicts.join(", ")+".":"");
 finish(studioNotice);
}
function openMyStudio(){
 $("pieceFeedback").textContent="";
 if(index!==studioIndex){releasePlacement();index=studioIndex;selected=schemes[index].items.find(i=>i.product)?.id||"M"}
 ruler=false;iso=false;empty=false;marks=[];render();$("editorDeck").scrollIntoView({block:"start"});
}
$("openStudio").onclick=e=>{e.preventDefault();openMyStudio()};
$("studioShop").innerHTML+=[...shopNames].map(v=>'<option>'+escapeText(v)+'</option>').join("");
$("studioSeed").innerHTML='<option value="blank">Solo mis muebles actuales que se conservan</option>'+(styleSeeds.length?'<optgroup label="Nuevas combinaciones">'+styleSeeds.map(s=>'<option value="'+s.id+'">'+escapeText(s.n)+'</option>').join("")+'</optgroup>':"")+schemes.slice(0,studioIndex).map((s,j)=>'<option value="'+j+'">'+escapeText(s.n)+'</option>').join("");
$("studioSeed").onchange=()=>{const s=styleSeeds.find(a=>a.id===$("studioSeed").value);$("seedPreview").textContent=s?s.desc:""};
$("studioCopy").onclick=()=>{
 if(index!==studioIndex)return;const k=$("studioSeed").value,preset=styleSeeds.find(s=>s.id===k),source=k==="blank"?[]:preset||schemes[Number(k)];
 if(!Array.isArray(source)&&(!source||source===schemes[index]))return;
 checkpoint();releasePlacement();restore(index,Array.isArray(source)?[]:preset?preset.items:pack(source));
 selected=schemes[index].items.find(i=>i.product)?.id||"M";iso=false;ruler=false;marks=[];
 studioNotice=k==="blank"?"Salón listo para amueblar.":"Distribución copiada de "+source.n+".";
 $("studioSources").open=false;finish(studioNotice);
};
$("studioCards").onclick=e=>{const b=e.target.closest("[data-place]");if(b)chooseFurniture(b.dataset.place)};
setupKindFilter("studioKind");$("studioSearch").oninput=$("studioKind").onchange=$("studioShop").onchange=()=>{studioFilterStamp=null;studioState()};
$("studioTurn").onclick=()=>{if(!placing)return;placing.r=(placing.r+90)%360;studioState();studioGhost(lastStudioPoint)};
$("studioCancel").onclick=()=>{releasePlacement();render()};
$("studioCenter").onclick=()=>dropFurniture({x:350,y:190});
$("studioCamera").onclick=()=>{empty=false;photo3();setSplit(0);$("photoPanel").scrollIntoView({block:"start"})};
$("studioWalk").onclick=()=>$("walkOpen").onclick();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&placing){releasePlacement();render()}});
$("plan").onpointerleave=()=>{if(placing)studioGhost(null)};


function applyFoglerPrice(value){const p=catalog.skFoglerRecto;p.priceEstimated=value===null;p.price=value??204.95;$("foglerPrice").value=value===null?"":String(value)}
 try{const stored=localStorage.getItem("salon-fogler-verde-recto-pvp");if(stored&&Number(stored)>0&&Number(stored)<10000)applyFoglerPrice(Number(stored))}catch{}
 $("foglerPrice").onchange=e=>{const f=e.target,value=f.value===""?null:f.valueAsNumber;if(value!==null&&(!f.checkValidity()||!Number.isFinite(value)||value<=0))return f.reportValidity();applyFoglerPrice(value);try{if(value===null)localStorage.removeItem("salon-fogler-verde-recto-pvp");else localStorage.setItem("salon-fogler-verde-recto-pvp",String(value))}catch{}budgetIndex=-1;studioFilterStamp=null;drawCatalog();render();preview()};
 const addFromGallery=$("add3").onclick;$("add3").onclick=()=>{const count=schemes[index].items.length;addFromGallery();if(index!==studioIndex&&schemes[index].items.length>count)$("board").scrollIntoView({block:"start"})};
let detailItem3=null;
function setupDetailView3(){
 const dialog=$("detailDialog3"),canvas=$("detailView3"),yaw=$("detailYaw3"),tilt=$("detailTilt3"),scale=$("detailScale3");
 let part,drag=null,frame=0,rest=0,initialYaw=0,initialTilt=18;
 function draw(moving){
   if(!dialog.open||!part)return;
   const box=canvas.getBoundingClientRect(),aspect=box.width/Math.max(1,box.height);
   const limit=engine.fast?(moving?840:1680):(moving?360:880);
   const w=Math.max(160,Math.min(limit,Math.round(box.width*(moving?1:Math.max(1.5,Math.min(2,devicePixelRatio||1))))));
   const h=Math.max(100,Math.round(w/aspect));
   const cam=productCamera(part,Number(yaw.value),w/h,Number(tilt.value)),zoom=Number(scale.value)/100;
   cam.fov=2*Math.atan(Math.tan(cam.fov*Math.PI/360)/zoom)*180/Math.PI;
   engine.paint(canvas,[part],cam,"model",w,h);
 }
 function refresh(moving){
   cancelAnimationFrame(frame);clearTimeout(rest);
   frame=requestAnimationFrame(()=>draw(moving));
   if(moving)rest=setTimeout(()=>refresh(false),150);
 }
 function reset(){yaw.value=initialYaw;tilt.value=initialTilt;scale.value=100;refresh(false)}
 function open(item){
   if(!item)return;
   detailItem3=item;part=engine.part({...item,x:0,y:0,z:0,r:0},schemes[index]);
   initialYaw=item.product==="skFoglerEsquina"?-128:["sofa","chaise","chair","armchair"].includes(item.k)?-64:52;
   initialTilt=["table","oval"].includes(item.k)?33:19;
   $("detailTitle3").textContent=item.n;$("detailSize3").textContent=[item.w,item.d,item.h].join(" × ")+" cm · ancho, fondo y alto";
   dialog.showModal();reset();
 }
 $("catalogDetail3").onclick=()=>open(templates[$("catalog3").value]);
 $("selectedDetail3").onclick=()=>open(selectedItem());
 $("detailReset3").onclick=reset;$("detailClose3").onclick=()=>dialog.close();
 for(const el of [yaw,tilt,scale])el.oninput=()=>refresh(true);
 canvas.onpointerdown=e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:+yaw.value,height:+tilt.value};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;yaw.value=((drag.angle+(e.clientX-drag.x)*.5+540)%360)-180;tilt.value=drag.height+(e.clientY-drag.y)*.32;refresh(true)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;refresh(false)}};
 canvas.addEventListener("wheel",e=>{e.preventDefault();scale.value=+scale.value-5*Math.sign(e.deltaY);refresh(true)},{passive:false});
 new ResizeObserver(()=>{if(dialog.open)refresh(false)}).observe(canvas);
 dialog.onclose=()=>{cancelAnimationFrame(frame);clearTimeout(rest);dismissRealPhoto();drag=null;part=null;detailItem3=null};
}

setupDetailView3();

dismissRealPhoto = setupRealPhotos({ $, shop, reference, getScheme: () => schemes[index], isEditing: () => placing || dragging, getDetail: () => detailItem3, selectedItem });

render();preview()
})();
