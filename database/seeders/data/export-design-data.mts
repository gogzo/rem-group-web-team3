// Exports the design's data.ts to JSON for the seeders. Run from the project root:
//   node --experimental-strip-types --no-warnings database/seeders/data/export-design-data.mts \
//     file:///C:/rem_group_web/design-reference/src/data.ts database/seeders/data/design-data.json
import { writeFileSync } from 'node:fs'
const d = await import(process.argv[2])
const out = {
  contact: d.CONTACT,
  areas: d.AREAS,
  services: d.SERVICES,
  properties: d.PROPERTIES,
  faqs: d.FAQS,
  reviews: d.REVIEWS,
}
writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n')
console.log(Object.entries(out).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : 'object'}`).join(', '))
