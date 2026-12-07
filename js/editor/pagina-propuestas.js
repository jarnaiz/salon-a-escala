(() => {
  const $ = id => document.getElementById(id);
  const engine = createSceneEngine(), {schemes} = config();
  const personal = schemes.length-1, defaultWindows = {...WINDOW_WALL};
  const legacy = readJSON(localStorage,"salon-3d-layout-olivo-v3");
  const diameter = Number(readJSON(localStorage,"salon-table-diameter-v1"));
  const oldWindows = readJSON(localStorage,"salon-wall-openings-v2");
  const oldPrice = Number(readJSON(localStorage,"salon-fogler-verde-recto-pvp"));
  if(oldPrice>0){catalog.skFoglerRecto.price=oldPrice;catalog.skFoglerRecto.priceEstimated=false;}
  furnishPhotoVariant(schemes[photoVariantIndex]);
  for (const scheme of schemes) {
    if(diameter>0 && diameter<=210) Object.assign(scheme.items.find(i=>i.id==="M"),dining(diameter,true)[0]);
    syncChildren(scheme.items); tally(scheme);
  }
  const originalPersonalLayout=JSON.stringify(pack(schemes[personal]));
  if(Array.isArray(legacy?.layouts)) legacy.layouts.forEach((rows,pos)=>{
    const j=Array.isArray(legacy.schemeNames)?schemes.findIndex(s=>s.n===legacy.schemeNames[pos]):
      legacy.layouts.length===personal && pos===photoVariantIndex?personal:pos;
    if(schemes[j]) restoreLayout(schemes[j],rows);
  });
  const labels=["Desde el comedor","Pared de la tele","Hacia el comedor","Desde la entrada"];
  const photos=["vista-desde-el-comedor","pared-de-la-tv-y-resalte","comedor-y-paso-de-entrada","vista-hacia-los-ventanales"];
  const cameras=CALIBRATION.map(c=>({...c}));
  let angle=0, active=schemes[photoVariantIndex], saved=[];
  function scenes(){return engine.roomScene(active.items,active)}
  setupWalk({$,cameras,engine,sceneObjects:scenes,getView:()=>({angle,empty:false,scheme:active})});
  setupRealPhotos({$, shop, existingPhoto:"assets/salon/comedor-y-paso-de-entrada.jpg", getScheme:()=>active, isEditing:()=>false, getDetail:()=>null, selectedItem:()=>null});
  function totals(b){
    const suffix=b.pending?" + porte":"";
    return '<div><small>Montaje propio</small><strong>'+euro(b.own)+suffix+'</strong></div><div><small>Montaje profesional estimado</small><strong>≈ '+euro(b.pro)+suffix+'</strong></div>';
  }
  function card(key,name,subtitle,costs) {
    const link="propuestas.html?"+key+"#proposalDetail";
    return `<article class="proposal-card" data-choice="${escapeText(key)}"><small>${escapeText(subtitle)}</small><h3>${escapeText(name)}</h3>
      <p>Montaje propio · ${euro(costs.own)}${costs.pending?" + porte":""}</p><p>Profesional · ≈ ${euro(costs.pro)}${costs.pending?" + porte":""}</p>
      <div class="page-actions"><a class="outline-link" href="${escapeText(link)}">Ver propuesta</a></div></article>`;
  }
  function list() {
    saved=savedProposals();
    $("savedStatus").textContent=saved.length?"Guardadas en este navegador.":"Todavía no tienes propuestas con nombre. Crea una en el constructor y guárdala aquí.";
    $("savedList").innerHTML=saved.map(s=>card("id="+encodeURIComponent(s.id),s.name,"Guardada el "+new Date(s.updated).toLocaleDateString("es-ES"),s.costs)).join("");
    const presets=schemes.map((s,i)=>({s,i})).filter(({i})=>i!==personal).sort((a,b)=>Number(b.i===photoVariantIndex)-Number(a.i===photoVariantIndex));
    $("presetList").innerHTML=presets.map(({s,i})=>card("base="+i,s.n,s.tag,budget(s))).join("");
    if(legacy?.layouts && JSON.stringify(pack(schemes[personal]))!==originalPersonalLayout)
      $("savedList").insertAdjacentHTML("beforeend",card("base="+personal,"Mi salón anterior","Diseño conservado de la versión anterior",budget(schemes[personal])));
  }
  function draw(){
    engine.paint($("visual"),scenes(),cameras[angle],"room",960,720);
    $("beforePhoto").src="assets/salon/"+photos[angle]+".jpg";
    $("beforePhoto").alt="Fotografía original · "+labels[angle];
    $("photoCaption").textContent=$("detailName").textContent+" · "+labels[angle];
    $("views").innerHTML=labels.map((v,i)=>'<button class="tool" data-angle="'+i+'" aria-pressed="'+(i===angle)+'">'+v+'</button>').join("");
  }
  function split(value){
    const n=Math.max(0,Math.min(100,Number(value)));$("split").value=n;
    $("comparison").style.setProperty("--split",n+"%");$("comparison").dataset.edge=n===0?"after":n===100?"before":"both";
    $("split").setAttribute("aria-valuetext",n+" % de la foto original");
  }
  function show() {
    const params=new URLSearchParams(location.search), id=params.get("id"), record=saved.find(r=>r.id===id);
    const rawBase=params.get("base"), n=rawBase===null?NaN:Number(rawBase);
    const base=Number.isInteger(n)&&schemes[n]?n:photoVariantIndex;
    const selectedKey=record?"id="+record.id:"base="+base;
    if(record){
      active={...schemes[personal],n:record.name,items:dining(record.diameter||120,!!record.known)};
      restoreLayout(active,record.rows);
    }else active=schemes[base];
    const b=record?.costs || freezeBudget(active);
    if(id&&!record)$("savedStatus").textContent="La propuesta solicitada no está disponible en este navegador.";
    const name=record?.name || (base===personal?"Mi salón anterior":active.n);
    $("detailName").textContent=name;
    $("detailDescription").textContent=record ? "Distribución y presupuesto del "+new Date(record.updated).toLocaleDateString("es-ES") : active.story;
    $("editDesign").href="constructor.html?"+selectedKey;
    $("editDesign").textContent=record?"Editar propuesta":"Usar en el constructor";
    for(const c of document.querySelectorAll("[data-choice]")) c.setAttribute("aria-current",String(c.dataset.choice===selectedKey));
    $("budgetHeading").textContent="Presupuesto · "+name;
    $("totals").innerHTML=totals(b);
    $("priceNotes").textContent=["Entrega en 41010, Sevilla.",b.pending?"Importes parciales. Hay portes pendientes de confirmar.":"",b.provisional?"Los portes incluyen una estimación.":"",b.lines.some(l=>l.estimated)?"El pedido incluye precios de referencia.":""].filter(Boolean).join(" ");
    $("lines").innerHTML=b.lines.map(l=>{const p=catalog[l.key];return '<tr><td>'+(p?billLink(p.url,escapeText(p.name)):escapeText(l.key))+'</td><td>'+l.qty+'</td><td>'+(l.estimated?'≈ ':'')+euro(l.unit)+'</td><td>'+euro(moneyRound(l.qty*l.unit))+'</td></tr>'}).join("")||'<tr><td colspan="4">Solo mobiliario propio.</td></tr>';
    const amounts=[["Productos",euro(b.goods)],...b.shipments.map(g=>["Entrega · "+g.name,g.pending?"Pendiente":euro(g.rate)]),["Fijaciones",euro(b.fixings)],["Mano de obra profesional",euro(b.labor)]];
    $("extras").innerHTML=amounts.map(([label,amount])=>'<tr><th colspan="3">'+escapeText(label)+'</th><td>'+amount+'</td></tr>').join("");
    Object.assign(WINDOW_WALL,defaultWindows,record?.windows||oldWindows||{});engine.invalidateRoom();
    cameras.forEach((c,i)=>Object.assign(c,CALIBRATION[i],(record?.cameras||legacy?.cameras)?.[i]||{}));
    angle=record?.angle>=0 && record.angle<labels.length?record.angle:0;split(0);draw();
  }
  $("views").onclick=e=>{const b=e.target.closest("[data-angle]");if(b){angle=Number(b.dataset.angle);draw()}};
  $("split").oninput=e=>split(e.target.value);
  for(const [id,value] of [["onlyBefore",100],["onlyAfter",0]])$(id).onclick=()=>split(value);
  $("printBill").onclick=()=>window.print();
  function visit(e){
    const a=e.target.closest("[data-choice] a");if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();history.pushState(null,"",a.href);show();$("proposalDetail").scrollIntoView();
  }
  $("savedList").onclick=visit;$("presetList").onclick=visit;
  window.addEventListener("popstate",show);
  window.addEventListener("pageshow",e=>{if(e.persisted){list();show()}});
  window.addEventListener("storage",e=>{if(e.key?.startsWith(proposalPrefix)){list();show()}});
  list();show();
  if(location.search && !location.hash) $("proposalDetail").scrollIntoView();
})();