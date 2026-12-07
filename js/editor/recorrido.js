function setupWalk({ $, cameras, engine, sceneObjects, getView }){
 const modal=$("walkDialog"), view=$("walkView"), pad=modal.querySelector(".walkPad"), map=$("walkMap");
 const keyboard=new Map([["KeyW","forward"],["ArrowUp","forward"],["KeyS","back"],["ArrowDown","back"],["KeyA","left"],["KeyD","right"],["ArrowLeft","turnL"],["ArrowRight","turnR"]]);
 const held=new Map(),rad=Math.PI/180,clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 let pose,objects=[],bodies=[],drag=null,frame=0,idle=0,last=0,pending=false,mapOpen=false,active=false,blocked=false;
 const fields=$("walkStart"), status=$("walkMessage"),panel=$("walkMapPanel");
 function setHeight(z){pose.z=clamp(z,80,205);$("walkHeight").value=Math.round(pose.z);$("walkHeightLabel").textContent=Math.round(pose.z)+" cm"}
 function reset(){
   const c=cameras[Number(fields.value)];
   pose={...c,roll:0,cx:.5,cy:.5};pose.y=clamp(pose.y,6,374);if(!insideRoom(pose.x,pose.y)){pose={...CALIBRATION[Number(fields.value)],roll:0,cx:.5,cy:.5};pose.y=clamp(pose.y,6,374)}setHeight(pose.z);held.clear();last=0;queue();
 }
 function shape(i){
   const [w,d]=dims(i);
   return {x:i.x,y:i.y,w,d,round:i.k==="round"||i.k==="plant"||i.k==="oval",color:i.id===ENTRY_SHELF.id?"#8e6949":i.existing?"#c9b18d":i.k==="plant"?"#859878":i.k==="sofa"||i.k==="chaise"?"#a4ac99":"#c2b7a2"};
 }
 function insideRoom(x,y){
   const nearHall=x>=686&&y>=6&&y<=152-Math.max(0,x-700)*.125;
   return (x>=6&&x<=694&&y>=6&&y<=374||nearHall&&x<=968)
     && !(x>272&&x<326&&y<21);
 }
 function hits(b,x,y){
   if(b.round){const a=b.w/2+5,d=b.d/2+5;return ((x-b.x-b.w/2)/a)**2+((y-b.y-b.d/2)/d)**2<1}
   return x>b.x-5&&x<b.x+b.w+5&&y>b.y-5&&y<b.y+b.d+5;
 }
 function canOccupy(x,y,from){
   // A photographic camera can begin beside a wall or inside a proposed piece.
   // It can leave that footprint while all new obstacles still stop movement.
   return insideRoom(x,y)&&!bodies.some(b=>hits(b,x,y)&&!(from&&hits(b,from.x,from.y)));
 }
 function advance(direction,side,length){
   const c=Math.cos(pose.yaw*rad),s=Math.sin(pose.yaw*rad),dx=(c*direction-s*side)*length,dy=(s*direction+c*side)*length;
   const startX=pose.x,startY=pose.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
   for(let k=0;k<n;k++){
     const x=pose.x+dx/n,y=pose.y+dy/n;
     if(canOccupy(x,y,pose)){pose.x=x;pose.y=y}
     else if(Math.abs(dx)>.001&&canOccupy(x,pose.y,pose))pose.x=x;
     else if(Math.abs(dy)>.001&&canOccupy(pose.x,y,pose))pose.y=y;
   }
   const hit=Math.hypot(pose.x-startX,pose.y-startY)<.01;
   if(hit&&!blocked)status.textContent="Hay una pared o un mueble en esa dirección.";
   if(!hit&&blocked)status.textContent="";blocked=hit;
 }
 function act(actions,dt){
   const forward=Number(actions.has("forward"))-Number(actions.has("back"));
   const side=Number(actions.has("right"))-Number(actions.has("left"));
   const turn=Number(actions.has("turnR"))-Number(actions.has("turnL"));
   pose.yaw=(pose.yaw+turn*82*dt+360)%360;
   if(forward||side)advance(forward,side,126*dt/Math.hypot(forward,side));
 }
 const roomOutline="M0 0H278V15H320V0H980V125L700 160V380H0Z";
 function paintMap(){
   if(!mapOpen)return;
   const furniture=bodies.map(b=>b.round?'<ellipse cx="'+(b.x+b.w/2)+'" cy="'+(b.y+b.d/2)+'" rx="'+b.w/2+'" ry="'+b.d/2+'" fill="'+b.color+'"/>':'<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.d+'" fill="'+b.color+'"/>').join("");
   map.innerHTML='<path d="'+roomOutline+'" fill="#f3ebdb" stroke="#526255" stroke-width="7"/>'+furniture+'<g transform="translate('+pose.x+' '+pose.y+') rotate('+pose.yaw+')"><path d="M0 0L85 -47 Q98 0 85 47Z" fill="#b44f31" opacity=".29"/><circle r="14" fill="#ab472b" stroke="white" stroke-width="5"/><path d="M9 -6L20 0L9 6" fill="white"/></g>';
 }
 function paint(fine){
   if(!active)return;
   const rect=view.getBoundingClientRect(),aspect=(rect.width||960)/(rect.height||540);
   const width=Math.max(240,Math.round(Math.min(fine?1440:engine.fast?950:400,Math.max(320,rect.width*(fine?Math.min(1.65,window.devicePixelRatio||1):.86)))));
   engine.paint(view,objects,pose,"room",width,Math.max(100,Math.round(width/aspect)));paintMap();
 }
 function tick(now){frame=0;if(!active)return;
   if(held.size){act(new Set(held.values()),Math.min(.12,Math.max(.001,(now-(last||now-16))/1000)));last=now;pending=true}else last=0;
   if(pending){pending=false;paint(false)}
   if(held.size||pending)frame=requestAnimationFrame(tick);
   else{clearTimeout(idle);idle=setTimeout(()=>{if(!held.size&&!frame&&!drag)paint(true)},120)}
 }
 function queue(){if(!active)return;pending=true;clearTimeout(idle);if(!frame)frame=requestAnimationFrame(tick)}
 function stop(){held.clear();drag=null;last=0}
 function open(){
   if(modal.open)return;
   const { angle, empty, scheme } = getView();
   fields.value=String(angle);objects=sceneObjects();bodies=empty?[]:scheme.items.filter(i=>(i.z||0)<165&&(i.z||0)+i.h>12&&!i.parentId).flatMap(i=>(i.k==="chaise"||i.product==="skFoglerRincon")?footprints(i).map(b=>({...shape(i),...b})): [shape(i)]);
   $("walkScheme").textContent=empty?"Solo estancia":scheme.n;
   modal.showModal();active=true;status.textContent="";reset();view.focus({preventScroll:true})
 }
 $("walkOpen").onclick=open;$("walkClose").onclick=()=>modal.close();
 modal.addEventListener("close",()=>{active=false;stop();cancelAnimationFrame(frame);clearTimeout(idle);frame=0;pending=false;$("walkOpen").focus({preventScroll:true})});
 $("walkReturn").onclick=()=>{reset();view.focus({preventScroll:true})};fields.onchange=reset;
 $("walkHeight").oninput=e=>{setHeight(Number(e.target.value));queue()};
 $("walkMapToggle").onclick=()=>{mapOpen=!mapOpen;panel.hidden=!mapOpen;$("walkMapToggle").setAttribute("aria-expanded",String(mapOpen));$("walkMapToggle").textContent=mapOpen?"Ocultar planta":"Mostrar planta";paintMap()};
 map.addEventListener("click",e=>{
   const pt=map.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const t=pt.matrixTransform(map.getScreenCTM().inverse());
   if(canOccupy(t.x,t.y,null)){pose.x=t.x;pose.y=t.y;queue();status.textContent="Cámara situada en el punto elegido.";view.focus({preventScroll:true})}
   else status.textContent="Elige un espacio libre dentro de la planta.";
 });
 modal.addEventListener("keydown",e=>{if(!active||e.altKey||e.ctrlKey||e.metaKey||e.target.closest("select,input")||!keyboard.has(e.code))return;e.preventDefault();if(!held.has(e.code)){held.set(e.code,keyboard.get(e.code));act(new Set([keyboard.get(e.code)]),.045);queue()}});
 modal.addEventListener("keyup",e=>{if(held.delete(e.code)){e.preventDefault();queue()}});
 pad.addEventListener("pointerdown",e=>{const btn=e.target.closest("[data-step]");if(!btn||e.button!==0)return;e.preventDefault();btn.setPointerCapture(e.pointerId);held.set("p"+e.pointerId,btn.dataset.step);act(new Set([btn.dataset.step]),.065);queue()});
 const release=e=>{if(held.delete("p"+e.pointerId))queue()};
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])pad.addEventListener(ev,release);
 pad.addEventListener("click",e=>{const btn=e.target.closest("[data-step]");if(btn&&e.detail===0){act(new Set([btn.dataset.step]),.15);queue()}});
 view.addEventListener("pointerdown",e=>{if(e.button!==0||drag)return;e.preventDefault();view.focus({preventScroll:true});view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
 view.addEventListener("pointermove",e=>{if(drag?.id!==e.pointerId)return;const scale=pose.fov/(view.clientWidth||800);pose.yaw-=1.28*(e.clientX-drag.x)*scale;pose.pitch=clamp(pose.pitch+1.28*(e.clientY-drag.y)*scale,-78,78);drag.x=e.clientX;drag.y=e.clientY;queue()});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])view.addEventListener(ev,e=>{if(drag?.id===e.pointerId){drag=null;queue()}});
 window.addEventListener("resize",queue);window.addEventListener("blur",()=>{stop();queue()});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){stop();clearTimeout(idle)}});
}
