// Tiny shared store: where the student is right now (used by the AI tutor).
let ctx = {};
const subs = new Set();
export const getCtx = () => ctx;
export const setCtx = (patch, replace = false) => {
  ctx = replace ? { ...patch } : { ...ctx, ...patch };
  subs.forEach((f) => f(ctx));
};
export const subscribeCtx = (f) => { subs.add(f); return () => subs.delete(f); };
