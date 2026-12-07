let detailItem3=null;
function setupDetailView3({$, engine, getScheme, selectedItem, dismiss}){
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
   detailItem3=item;part=engine.part({...item,x:0,y:0,z:0,r:0},getScheme());
   initialYaw=item.product==="skFoglerEsquina"?-128:["sofa","chaise","chair","armchair"].includes(item.k)?-64:52;
   initialTilt=["table","oval"].includes(item.k)?33:19;
   $("detailTitle3").textContent=item.n;$("detailSize3").textContent=[item.w,item.d,item.h].join(" × ")+" cm · ancho, fondo y alto";
   dialog.showModal();reset();
 }
 if ($("catalogDetail3")) $("catalogDetail3").onclick=()=>open(templates[$("catalog3").value]);
 if ($("selectedDetail3")) $("selectedDetail3").onclick=()=>open(selectedItem());
 $("detailReset3").onclick=reset;$("detailClose3").onclick=()=>dialog.close();
 for(const el of [yaw,tilt,scale])el.oninput=()=>refresh(true);
 canvas.onpointerdown=e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:+yaw.value,height:+tilt.value};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;yaw.value=((drag.angle+(e.clientX-drag.x)*.5+540)%360)-180;tilt.value=drag.height+(e.clientY-drag.y)*.32;refresh(true)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;refresh(false)}};
 canvas.addEventListener("wheel",e=>{e.preventDefault();scale.value=+scale.value-5*Math.sign(e.deltaY);refresh(true)},{passive:false});
 new ResizeObserver(()=>{if(dialog.open)refresh(false)}).observe(canvas);
 dialog.onclose=()=>{cancelAnimationFrame(frame);clearTimeout(rest);dismiss();drag=null;part=null;detailItem3=null};
 return open;
}
