function setupRealPhotos({ $, shop, existingPhoto, getScheme, isEditing, getDetail, selectedItem }){
 const tip=$("realPhotoTip"),dialog=$("realPhotoDialog");
 let visibleKey="",pending=0,lastEvent=null,sequence=0;
 const notes={skFoglerRincon:"Foto de uno de los tres módulos",azulejoDuo:"Foto del marco RÖDALM",vineClimb:"Foto de la planta de partida",vineHang:"Foto de la planta de partida",vineDrape:"Foto de la planta de partida"};
 function entry(item){
   if(!item)return null;
   if(item.product){const p=catalog[item.product];return p?{key:p.key,name:p.name,source:p.fromPhoto?(p.key==="refTayraTV"?"Tu foto · mueble de la izquierda":p.key==="refTayraCab"?"Tu foto · aparador de la derecha":"Tu foto · "+shop(p)):p.photoCaption||notes[p.key]||shop(p),url:p.url,src:officialPhotoFiles[p.key]||p.img,remote:p.img,backup:photoAlternatives[p.key]}:null}
   if(item.existing)return {key:"existing-"+item.id,name:item.n,source:"Foto de tu salón",src:existingPhoto};
   return null;
 }
 function fromKey(k){return k&&catalog[k]?entry({product:k}):null}
 function at(target,x,y){
   const tile=target.closest("[data-place],[data-model]");
   if(tile)return fromKey(tile.dataset.place||tile.dataset.model);
   const card=target.closest(".shopitem,.leadPhoto");
   if(card)return fromKey(card.querySelector("img[data-key]")?.dataset.key);
   const onPlan=target.closest("#plan [data-id],#pieces [data-id]");
   if(onPlan&&!isEditing())return entry(getScheme().items.find(i=>i.id===onPlan.dataset.id));
   if(target.closest("#detailView3"))return entry(getDetail());
   if(target.closest("#model3"))return fromKey($("catalog3").value);
   const cmp=target.closest("#comparison"),canvas=cmp?$("visual"):target.closest("#overview3,#walkView");
   if(!canvas||isEditing())return null;
   const box=canvas.getBoundingClientRect(),frame=displayedSalonFrames.get(canvas);
   if(!frame||!box.width||!box.height)return null;
   if(cmp&&x<=box.left+box.width*Number($("split").value)/100+2)return null;
   const fit=getComputedStyle(canvas).objectFit,scale=fit==="cover"?Math.max(box.width/frame.w,box.height/frame.h):Math.min(box.width/frame.w,box.height/frame.h);
   const width=fit==="contain"||fit==="cover"?frame.w*scale:box.width,height=fit==="contain"||fit==="cover"?frame.h*scale:box.height;
   return entry(canvasItemAt(frame,(x-box.left-(box.width-width)/2)/width,(y-box.top-(box.height-height)/2)/height));
 }
 function hide(){cancelAnimationFrame(pending);pending=0;lastEvent=null;visibleKey="";sequence++;tip.hidden=true}

 function photo(prefix,p){
   const img=$(prefix+"Img"),msg=$(prefix+"Msg");const retries=[...new Set([p.backup,p.remote].filter(src=>src&&src!==p.src))];
   $(prefix+"Name").textContent=p.name;$(prefix+"Store").textContent=p.source;
   img.alt=p.name+" · "+p.source;img.hidden=true;msg.hidden=false;msg.textContent="Cargando fotografía…";
   const current=String(++sequence);img.dataset.request=current;
   img.onload=()=>{if(img.dataset.request!==current)return;img.hidden=false;msg.hidden=true};
   img.onerror=()=>{if(img.dataset.request!==current)return;if(retries.length){img.src=retries.shift();return}img.hidden=true;msg.hidden=false;msg.textContent="La foto no ha cargado. Puedes verla en la ficha de la tienda."};
   img.src=p.src;
   if(img.complete&&img.naturalWidth>0)img.onload();
 }
 function position(x,y){
   const rect=tip.getBoundingClientRect(),gap=16;
   const left=x+gap+rect.width<=innerWidth?x+gap:x-rect.width-gap;
   tip.style.left=Math.max(6,Math.min(left,innerWidth-rect.width-6))+"px";
   tip.style.top=Math.max(6,Math.min(y+gap,innerHeight-rect.height-6))+"px";
 }
 function show(p,target,x,y){
   if(!p){hide();return}
   const parent=target.closest("dialog[open]")||document.body;
   if(tip.parentNode!==parent)parent.appendChild(tip);
   if(visibleKey!==p.key||tip.hidden){visibleKey=p.key;photo("tipPhoto",p);tip.hidden=false}
   position(x,y);
 }
 function onMove(e){
   if(e.pointerType==="touch"||e.buttons||dialog.open){hide();return}
   const target=e.target;if(!target.closest("#plan,#model3,#detailView3,#storeCards,#studioCards,#pieces,#comparison,#overview3,#walkView,.shopitem,.leadPhoto")){if(!tip.hidden||pending)hide();return}
   if(!target.closest("#comparison,#overview3,#walkView")){cancelAnimationFrame(pending);pending=0;lastEvent=null;show(at(target,e.clientX,e.clientY),target,e.clientX,e.clientY);return}
   lastEvent=e;if(pending)return;
   pending=requestAnimationFrame(()=>{pending=0;const v=lastEvent;if(v&&v.target.isConnected)show(at(v.target,v.clientX,v.clientY),v.target,v.clientX,v.clientY)});
 }
 function open(p){
   if(!p)return;hide();photo("fullProduct",p);const link=$("realPhotoLink");link.hidden=!p.url;if(p.url)link.href=p.url;
   dialog.showModal();
 }
 document.addEventListener("pointermove",onMove,{passive:true});
 document.addEventListener("pointerdown",hide,true);
 document.addEventListener("pointerout",e=>{if(!e.relatedTarget)hide()});
 document.addEventListener("scroll",hide,true);window.addEventListener("resize",hide);
 document.addEventListener("keydown",e=>{if(e.key==="Escape")hide()});
 document.addEventListener("focusin",e=>{
   if(!e.target.matches?.(":focus-visible"))return;const b=e.target.closest("[data-place],[data-model],#plan [data-id],#pieces [data-id]");
   if(!b){hide();return}const rect=b.getBoundingClientRect();show(at(b,rect.right,rect.top),b,rect.right,rect.top);
 });
 document.addEventListener("focusout",hide);
 if ($("selectedRealPhoto")) $("selectedRealPhoto").onclick=()=>open(entry(selectedItem()));
 if ($("catalogRealPhoto")) $("catalogRealPhoto").onclick=()=>open(fromKey($("catalog3").value));
 if ($("detailPhoto3")) $("detailPhoto3").onclick=()=>open(entry(getDetail()));
 $("realPhotoClose").onclick=()=>dialog.close();
 return hide;
}
