function setupFurniturePicker({ $, choose }) {
  const dialog = $("furniturePicker");
  const results = $("pickerProducts");
  const search = $("studioSearch"), kind = $("studioKind"), store = $("studioShop"), sort = $("pickerSort");

  setupKindFilter("studioKind");
  kind.options[0].text = "Todas";
  for (const name of shopNames) store.add(new Option(name, name));
  $("pickerCategories").innerHTML = ["", ...kindNames].map(name =>
    '<button type="button" data-kind="'+escapeText(name)+'">'+escapeText(name || "Todos los muebles")+'</button>'
  ).join("");

  function render() {
    const matches = searchProducts(search.value, store.value, kind.value);
    if (sort.value === "price") matches.sort((a,b) => a.price - b.price);
    if (sort.value === "width") matches.sort((a,b) => a.w - b.w);
    $("studioResults").textContent = matches.length === 1 ? "1 mueble" : matches.length + " muebles";
    for (const button of $("pickerCategories").children) {
      button.setAttribute("aria-pressed", String(button.dataset.kind === kind.value));
    }
    $("resetPicker").disabled = !search.value && !kind.value && !store.value && !sort.value;
    results.innerHTML = matches.map(product => {
      const photo = officialPhotoFiles[product.key] || product.img || product.thumb;
      return `<button type="button" class="picker-card" data-place="${escapeText(product.key)}">
        <span class="picker-image"><img loading="lazy" alt="" referrerpolicy="no-referrer" data-key="${escapeText(product.key)}" src="${escapeText(photo)}"></span>
        <span class="picker-copy"><small>${escapeText(shop(product))}</small><strong>${escapeText(product.shortName || product.name)}</strong>
        <span>${escapeText(dimensions(product))}</span><b>${productPrice(product)}</b></span>
        <span class="picker-place">Colocar en planta <span aria-hidden="true">↗</span></span></button>`;
    }).join("") || '<p class="picker-empty">Ningún mueble coincide con estos filtros. Prueba otro término o pulsa «Limpiar filtros».</p>';
    thumbnailErrors(results);
    results.scrollTop = 0;
  }
  $("openPicker").onclick = () => {
    render();
    dialog.showModal();
    // Keep the keyboard closed on touchscreens so the first row of results stays visible.
    (matchMedia("(pointer:fine)").matches ? search : $("closePicker")).focus({preventScroll:true});
  };
  $("closePicker").onclick = () => dialog.close();
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", event => { if (event.key === "Escape") event.stopPropagation(); });
  search.oninput = kind.onchange = store.onchange = sort.onchange = render;
  $("resetPicker").onclick = () => { search.value = kind.value = store.value = sort.value = ""; render(); };
  $("pickerCategories").onclick = event => {
    const button = event.target.closest("[data-kind]");
    if (button) { kind.value = button.dataset.kind; render(); }
  };
  results.onclick = event => {
    const button = event.target.closest("[data-place]");
    if (!button) return;
    dialog.close();
    choose(button.dataset.place);
  };
}
