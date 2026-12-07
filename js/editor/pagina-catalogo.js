(() => {
  const $ = id => document.getElementById(id);
  const oldRoutes = {editorDeck:"constructor.html#editorDeck", workspace3:"constructor.html#workspace3", photoPanel:"constructor.html#builderPreview", medidas:"constructor.html#medidas", original:"constructor.html#original", presupuesto:"propuestas.html#presupuesto", studioProposals:"propuestas.html"};
  if(oldRoutes[location.hash.slice(1)]) { location.replace(oldRoutes[location.hash.slice(1)]); return; }
  const engine = createSceneEngine(), scheme = baseSchemes[0];
  let limit = 18, dismiss = () => {};
  const viewDetail = setupDetailView3({$, engine, getScheme:()=>scheme, selectedItem:()=>null, dismiss:()=>dismiss()});
  dismiss = setupRealPhotos({$, shop, getScheme:()=>scheme, isEditing:()=>false, getDetail:()=>detailItem3, selectedItem:()=>null});
  setupKindFilter("libraryKind");
  for(const name of shopNames) $("catalogShop").add(new Option(name,name));
  const price = readJSON(localStorage,"salon-fogler-verde-recto-pvp");
  if(Number(price)>0){catalog.skFoglerRecto.price=Number(price);catalog.skFoglerRecto.priceEstimated=false;}
  function show() {
    const group=$("catalogCollection").value;
    const matches=searchProducts($("catalogSearch").value,$("catalogShop").value,$("libraryKind").value)
      .filter(p=>group==="photos"?p.fromPhoto:group==="recent"?Number.isInteger(p.varietyRank):true);
    $("catalogCount").textContent=matches.length ? matches.length+" muebles · "+Math.min(limit,matches.length)+" a la vista" : "No se han encontrado muebles. Prueba otro término o quita un filtro.";
    $("storeCards").innerHTML=matches.slice(0,limit).map(p=>`<article class="furniture-card">
      <button class="furniture-image" type="button" data-model="${escapeText(p.key)}" aria-label="Ver en 3D: ${escapeText(p.name)}"><img loading="lazy" referrerpolicy="no-referrer" data-key="${p.key}" src="${escapeText(officialPhotoFiles[p.key]||p.img||p.thumb)}" alt="${escapeText(p.name)}"></button>
      <div class="furniture-body"><small>${escapeText(shop(p))}</small><h2>${escapeText(p.name)}</h2><p>${escapeText(dimensions(p))}</p><strong>${productPrice(p)}</strong>
      <div class="page-actions"><button class="tool" data-model="${p.key}">Ver en 3D</button><a class="outline-link" href="constructor.html?pieza=${encodeURIComponent(p.key)}">Colocar</a></div></div></article>`).join("");
    thumbnailErrors($("storeCards"));$("moreModels").hidden=matches.length<=limit;
  }
  $("storeCards").onclick=e=>{
    const button=e.target.closest("[data-model]");if(!button)return;
    const p=catalog[button.dataset.model];
    $("catalogPlace").href="constructor.html?pieza="+encodeURIComponent(p.key);$("catalogSource").href=p.url;
    viewDetail(templates[p.key]);
    $("detailSize3").textContent=shop(p)+" · "+dimensions(p)+" · "+productPrice(p);
    $("detailHelp3").textContent=[p.material,p.note].filter(Boolean).join(" · ");
  };
  $("catalogFilters").onsubmit=e=>e.preventDefault();
  $("catalogFilters").oninput=()=>{limit=18;show()};
  $("catalogFilters").onreset=()=>{limit=18;setTimeout(show)};
  $("moreModels").onclick=()=>{limit+=18;show()};
  show();
})();