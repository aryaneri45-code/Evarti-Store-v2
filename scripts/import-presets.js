import { initStore, importPresetCatalog, closeStore } from "../backend/src/store.js";

try {
  await initStore();
  const { added, archivedSamples } = await importPresetCatalog();
  console.log(`Preset ditambahkan: ${added}. Contoh preset diarsipkan: ${archivedSamples}.`);
} finally {
  await closeStore();
}
