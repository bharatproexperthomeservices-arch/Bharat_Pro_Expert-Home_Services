// Generate the public admin-editable catalogue from the exact live website data.
import fs from 'node:fs';
import vm from 'node:vm';

const window = { BPE_TINA_CONTENT: {} };
const document = {
  title: '',
  querySelector() { return null; }
};
vm.runInNewContext(fs.readFileSync(new URL('../js/data.js', import.meta.url), 'utf8'), {
  window, document, console
});
const data = window.BPE_DATA;
if (!data || !Array.isArray(data.services) || !Array.isArray(data.categories)) {
  throw new Error('Could not extract the website catalogue from js/data.js');
}
fs.mkdirSync(new URL('../public/assets/services/', import.meta.url), { recursive: true });
const catalogue = {
  brand: data.brand || {},
  categories: data.categories,
  services: data.services,
  slots: data.slots || [],
  coupons: data.coupons || []
};
fs.writeFileSync(new URL('../public/assets/catalogue.json', import.meta.url), JSON.stringify(catalogue, null, 2) + '\n');
