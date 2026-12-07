function productPrice(p){return (p.priceEstimated?"≈ ":"")+euro(p.price)}
const shopNames=[...new Set(["Tikamoon","Kenay Home","Maisons du Monde","Sklum","IKEA",...studioProducts.map(p=>p.store)])];
const escapeText=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shop(p){return p.store||"IKEA"}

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
 document.getElementById(id).innerHTML='<option value="">Cualquier tipo de pieza</option>'+kindNames.map(k=>'<option>'+escapeText(k)+'</option>').join("");
}
function varietyOrder(a,b){return (a.varietyRank??999)-(b.varietyRank??999)||Number(!!b.studioNew)-Number(!!a.studioNew)}


function thumbnailErrors(root){
 for(const im of root.querySelectorAll("img[data-key]")){
   const fallback=()=>{const p=catalog[im.dataset.key];
     if(p?.thumb&&!im.dataset.fallback){im.dataset.fallback="1";im.src=p.thumb;im.alt="Modelo 3D de "+p.name}
     else if(!p?.thumb){im.hidden=true;if(im.nextElementSibling)im.nextElementSibling.hidden=false}};
   im.onerror=fallback;if(im.complete&&im.naturalWidth===0)fallback();
 }
}

const categoryWords={sofa:"sofá tres plazas",chaise:"sofá chaise longue",cab:"almacenaje aparador consola banco",tv:"mueble televisión banco",shelf:"librería vitrina estantería",armchair:"butaca sillón",oval:"mesa auxiliar centro puf",round:"mesa redonda auxiliar",table:"mesa centro auxiliar",bench:"banco asiento",plant:"planta verde",art:"cuadro lámina arte",rug:"alfombra",mirror:"espejo",accessory:"accesorio decoración",cushion:"cojín",ledge:"balda repisa",lamp:"lámpara"};
const plain=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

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

function fitCamera(target,eye,points,aspect){const delta=target.map((v,i)=>v-eye[i]),yaw=Math.atan2(delta[1],delta[0]),pitch=Math.atan2(delta[2],Math.hypot(delta[0],delta[1]));let us=[],vs=[];for(let p of points){const [x,y,z]=p.map((v,i)=>v-eye[i]);const h=x*Math.cos(yaw)+y*Math.sin(yaw),depth=h*Math.cos(pitch)+z*Math.sin(pitch);us.push((-x*Math.sin(yaw)+y*Math.cos(yaw))/depth);vs.push((-h*Math.sin(pitch)+z*Math.cos(pitch))/depth)}const l=Math.min(...us),r=Math.max(...us),b=Math.min(...vs),t=Math.max(...vs),scale=.90/Math.max(r-l,(t-b)*aspect);return{x:eye[0],y:eye[1],z:eye[2],yaw:yaw*180/Math.PI,pitch:pitch*180/Math.PI,fov:2*Math.atan(.5/scale)*180/Math.PI,cx:.5-scale*(l+r)/2,cy:.5+scale*aspect*(b+t)/2}}

function searchProducts(query, store, kind) {
 const terms=plain(query).trim().split(/\s+/).filter(Boolean);
 return Object.values(catalog).filter(product => {
   const t=templates[product.key];
   if(!t || product.key==="skFoglerRincon" || (store && shop(product)!==store) || (kind && furnitureGroup(product)!==kind)) return false;
   const words=plain([product.name,product.shortName,shop(product),t.material,categoryWords[t.k],furnitureGroup(product),product.ref].filter(Boolean).join(" "));
   return terms.every(term=>words.includes(term));
 }).sort(varietyOrder);
}
