import l1 from "./l1.js"; import l2 from "./l2.js"; import l3 from "./l3.js"; import l4 from "./l4.js"; import l5 from "./l5.js";
import l6 from "./l6.js"; import l7 from "./l7.js"; import l8 from "./l8.js"; import l9 from "./l9.js";
// bidi helpers: keep "C++" and "v-table" from flipping/breaking inside RTL text
export function fixBidi(x) {
  if (typeof x === "string") return x.replace(/C\+\+(?!‎)/g, "C++‎").replace(/v-table/g, "v‑table");
  if (Array.isArray(x)) return x.map(fixBidi);
  if (x && typeof x === "object") { const o = {}; for (const k in x) o[k] = k === "src" || k === "code" ? x[k] : fixBidi(x[k]); return o; }
  return x;
}
export const LECTURES = [l1, l2, l3, l4, l5, l6, l7, l8, l9].map(fixBidi);
