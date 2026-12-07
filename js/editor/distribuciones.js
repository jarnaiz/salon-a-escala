function tableOrigin(x, y, previous, diameter) {
 const offset = (previous - diameter) / 2;
 const left = clampOrigin(x + offset, diameter, 700);
 let top = clampOrigin(y + offset, diameter, 380);
 if (left < 320 && left + diameter > 278) top = Math.max(15, top);
 return {x: left, y: top};
}

function clampOrigin(v,extent,limit){return Math.max(0,Math.min(limit-extent,v))}

function vineAt(key,host){
 const template=templates[key];
 if(key==="vineClimb"||key==="vineHang")return {...template,id:"EN",x:278,y:16,z:key==="vineHang"?260-template.h:0,r:0};
 if(!host)return null;
 return {...template,id:"EN",parentId:host.id,dx:-33,dy:1,dz:host.h-72,r:host.r,x:host.x-33,y:host.y+1,z:(host.z||0)+host.h-72};
}

function syncChildren(items){for(const a of items){if(!a.parentId)continue;const p=items.find(i=>i.id===a.parentId);if(!p){delete a.parentId;continue}let xx=a.dx||0,yy=a.dy||0,ww=(a.dr||0)%180?a.d:a.w,dd=(a.dr||0)%180?a.w:a.d;const r=p.r||0;let q=r===0?[xx,yy]:r===90?[p.d-yy-dd,xx]:r===180?[p.w-xx-ww,p.d-yy-dd]:[yy,p.w-xx-ww];a.r=(r+(a.dr||0))%360;a.x=p.x+q[0];a.y=p.y+q[1];a.z=(p.z||0)+(a.dz||0)}}

function furnishPhotoVariant(s){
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

const pack = scheme => scheme.items.map(({id, product, existing, w, x, y, z, r, parentId, dx, dy, dz, dr}) => ({
 id, ...(existing ? {existing: true} : {product}), x, y, z: z || 0, r: r || 0,
 ...(id === "M" ? {diameter: w} : {}),
 ...(parentId ? {parentId, dx, dy, dz, ...(dr ? {dr} : {})} : {})
}));

function tally(s){s.bill={};for(const i of s.items)if(i.product)s.bill[i.product]=(s.bill[i.product]||0)+1;s.fixings=Math.min(40,5*s.items.filter(i=>i.product&&["tv","cab","shelf","mirror","ledge"].includes(i.k)).length);s.laborHours=Object.entries(s.bill).reduce((t,[k,n])=>t+n*(laborBySku[k]||0),0)}

function restoreLayout(scheme, rows) {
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
