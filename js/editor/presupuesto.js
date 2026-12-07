const euro=n=>n.toLocaleString("es-ES",{style:"currency",currency:"EUR"});
const moneyRound=n=>Math.round((n+Number.EPSILON)*100)/100;
const hoursFormat=n=>n.toLocaleString("es-ES",{maximumFractionDigits:2});
const laborRate=35;
const serviceSource="https://www.ikea.com/es/es/customer-service/services/delivery/";
const rateSource="https://www.helpdone.com/es-es/servicios/manitas/sevilla";
const billLink=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>';
const dimensions=p=>p.k==="cushion"?"50 × 50 cm · talla del cojín":p.key==="vineDrape"?"Envolvente vegetal estimada 60 × 30 × 98 cm":p.key==="vineClimb"||p.key==="vineHang"?"Envolvente estimada "+[p.w,p.d,p.h].join(" × ")+" cm":p.key==="navlinge"?"Brazo de 34 cm":p.key==="kentia"?"Altura comercial 140 cm · Maceta Ø 24 cm":[p.w,p.d,p.h].map(hoursFormat).join(" × ")+" cm";
const deliverySources={"sweeek ES":"https://www.maisonsdumonde.com/ES/es/m/sweeek-es-2522?tab=shipping",
 IKEA:"https://www.ikea.com/es/es/customer-service/services/delivery/",
 "Kenay Home":"https://kenayhome.com/es/content/1-entrega-y-montaje",
 "Maisons du Monde":"https://www.maisonsdumonde.com/ES/es/faq?question=gastos-de-envio",
 Sklum:"https://www.sklum.com/es/content/63-condiciones-de-envio",
 Tikamoon:"https://www.tikamoon.es/generalterms.htm"
};
const quotesKey="salon-portes-41010-v1";
let freightQuotes={};
try{const q=JSON.parse(localStorage.getItem(quotesKey));if(q&&typeof q==="object"&&!Array.isArray(q))freightQuotes=q}catch{}
function quoteGroup(name,lines){
 const goods=moneyRound(lines.reduce((v,[k,n])=>v+catalog[k].price*n,0)),units=lines.reduce((v,l)=>v+l[1],0),pickup=lines.filter(([k])=>catalog[k].pickupOnly),pickupCost=moneyRound(pickup.reduce((v,[k,n])=>v+catalog[k].price*n,0)),onlyPickup=pickup.length===lines.length;
 const local=moneyRound(lines.reduce((a,[k,n])=>a+n*(catalog[k].components||[]).filter(c=>c.estimated&&!c.url).reduce((v,c)=>v+c.price,0),0)),eligible=moneyRound(goods-local-pickupCost);
 const sig=JSON.stringify([name,...lines.map(([k,n])=>[k,n]).sort((a,b)=>a[0].localeCompare(b[0]))]);
 const band=(limits,fees,inclusive=false)=>{let i=limits.findIndex(v=>inclusive?eligible<=v:eligible<v);return fees[i<0?fees.length-1:i]};
 const unquoted=!Object.hasOwn(deliverySources,name)||name==="sweeek ES";
 let rate=0,note="",provisional=false;
 if(name==="sweeek ES"){note="Porte para 41010 pendiente de confirmar en la cesta. Entrega en la entrada del edificio."}else if(unquoted){note="Confirma el porte para 41010 en la cesta del vendedor."}else if(onlyPickup){note="Recogida en tienda. Consulta las existencias y la tienda disponible para Sevilla."}else if(name==="IKEA"){
   rate=band([200,400,600,990],[29.9,39.9,59.9,79.9,109],true);
   note="Tarifa general de envío voluminoso al interior. Si solo quedan accesorios, revisa la tarifa de paquetería en la cesta.";
 }else if(name==="Maisons du Monde"){
   rate=band([50,100,200,400,600,800,1000],[9.9,14.9,24.9,29.9,39.9,49.9,59.9,69.9]);note="Entrega a domicilio de mobiliario vendido por Maisons du Monde en la Península.";
 }else if(name==="Sklum"){
   const standard=band([6,30,60,120,220,300,900,1500],[5.99,7.99,12.99,15.99,20.99,32.99,45.99,49.99,0],true);
   rate=moneyRound(standard+19.99);note="Envío estándar "+euro(standard)+" más 19,99 € de entrega especializada en la estancia, sujeta a disponibilidad en la cesta.";
 }else if(name==="Kenay Home"){
   rate=band([10,50,100,150,300,600,800,1000],[23.99,25.99,29.99,34.99,44.99,49.99,69.99,79.99,79.99]);note="Entrega en estancia para la Península. La mano de obra profesional se calcula aparte.";
 }else if(name==="Tikamoon"){
   rate=moneyRound(lines.reduce((sum,[k,n])=>sum+n*catalog[k].roomDelivery,0));provisional=units>1;
   note=provisional?"Provisión basada en sumar los portes confort individuales. Tikamoon calcula el porte conjunto en la cesta.":"Entrega confort individual publicada en la ficha del mueble.";
 }
 const manual=freightQuotes[sig],hasManual=!onlyPickup&&Number.isFinite(manual)&&manual>=0&&manual<=9999;
 return {name,goods,eligible,local,units,sig,onlyPickup,pending:unquoted&&!hasManual,pickup:pickup.map(([k])=>catalog[k].name),rate:hasManual?manual:rate,published:rate,manual:hasManual,provisional:!hasManual&&provisional,note:hasManual?"Importe introducido para estos artículos y cantidades.":note};
}
function budget(s){
 const groups=new Map();
 for(const [k,n] of Object.entries(s.bill)){const store=catalog[k].seller||catalog[k].store||"IKEA";if(!groups.has(store))groups.set(store,[]);groups.get(store).push([k,n])}
 const shipments=[...groups].map(([store,lines])=>quoteGroup(store,lines)),goods=moneyRound(shipments.reduce((a,b)=>a+b.goods,0)),delivery=moneyRound(shipments.reduce((a,b)=>a+b.rate,0)),labor=moneyRound(s.laborHours*laborRate);
 const own=moneyRound(goods+delivery+s.fixings);return {goods,delivery,labor,own,pro:moneyRound(own+labor),shipments,pending:shipments.some(g=>g.pending),provisional:shipments.some(a=>a.provisional)};
}
