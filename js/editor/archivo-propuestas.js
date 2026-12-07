const proposalPrefix = "salon-propuesta.v1.";
const draftKey = "salon-borrador.v1";

function readJSON(storage, key) {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
}

function readProposal(id) {
  return id ? readJSON(localStorage, proposalPrefix + id) : null;
}

function savedProposals() {
  return Object.keys(localStorage).filter(key => key.startsWith(proposalPrefix))
    .map(key => readJSON(localStorage, key)).filter(record => record && Array.isArray(record.rows))
    .sort((a,b) => b.updated.localeCompare(a.updated));
}

function saveProposal(draft) {
  const name = draft.name.trim();
  if (!name) throw new Error("Pon un nombre a la propuesta.");
  const current = readProposal(draft.id);
  if (draft.revision && current?.revision !== draft.revision)
    throw new Error("Esta propuesta ha cambiado en otra pestaña. Guárdala como copia para conservar ambas versiones.");
  const id = draft.id || crypto.randomUUID();
  const record = {...draft, id, name, revision: crypto.randomUUID(), updated: new Date().toISOString()};
  localStorage.setItem(proposalPrefix + id, JSON.stringify(record));
  return record;
}

function freezeBudget(scheme) {
  const result = budget(scheme);
  return {...result, fixings: scheme.fixings, lines: Object.entries(scheme.bill).map(([key, qty]) => ({
    key, qty, unit: catalog[key].price, estimated: !!catalog[key].priceEstimated
  }))};
}
