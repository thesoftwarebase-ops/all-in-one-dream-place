// Small, dependency-free language helpers shared by server and client.
// Tamil is optional everywhere: an empty Tamil value always falls back
// to the English copy that stays required.
export const LANG_COOKIE = "aidp-lang";

export function pick(lang, en, ta) {
  const tamil = typeof ta === "string" ? ta.trim() : "";
  return lang === "ta" && tamil ? ta : en;
}

export function pickList(lang, enList, taList) {
  const list = Array.isArray(enList) ? enList : [];
  const tamil = Array.isArray(taList) ? taList : [];
  return list.map((value, i) => pick(lang, value, tamil[i]));
}

export function richList(lang, richListEn, richTaMap) {
  const list = Array.isArray(richListEn) ? richListEn : [];
  return list.map((seg, i) => ({
    ...seg,
    t: pick(lang, seg.t, richTaMap?.[i]?.t)
  }));
}
