export function getProductBarePcbFallback(category?: string, name?: string): string {
  const text = `${category || ""} ${name || ""}`.toLowerCase();
  if (text.includes("rigid-flex")) return "/images/generated/bare_rigid_flex.png";
  if (text.includes("flex") || text.includes("fpc")) return "/images/generated/bare_flex_fpc.png";
  if (text.includes("aluminum") || text.includes("metal")) {
    return "/images/generated/bare_aluminum_mcpcb.png";
  }
  if (text.includes("rogers") || text.includes("rf") || text.includes("high frequency")) {
    return "/images/generated/bare_rogers_rf.png";
  }
  if (text.includes("hdi") || text.includes("microvia")) return "/images/generated/bare_hdi_pcb.png";
  if (
    text.includes("heavy copper") ||
    text.includes("sac305") ||
    text.includes("solder paste") ||
    text.includes("consumable")
  ) {
    return "/images/generated/bare_heavy_copper.png";
  }
  if (text.includes("stencil")) return "/images/generated/bare_pcb_panel_array.jpg";
  if (text.includes("laminate") || text.includes("substrate") || text.includes("shengyi")) {
    return "/images/generated/bare_black_gold_fingers.jpg";
  }
  if (text.includes("pcba") || text.includes("smt") || text.includes("assembly")) {
    return "/images/generated/bare_blue_enig_pcb.jpg";
  }
  return "/images/generated/bare_rigid_pcb.png";
}

const LEGACY_PRODUCT_IMAGE_RE =
  /smt_assembly|tht_assembly|\/images\/pcba\/|\/categories\/pcb-assembly\/|\/categories\/capability\/(smt|testing)|\/categories\/pcb-manufacture\/testing|\/generated\/pcb[12]\.png|\/pcbimage\/|\/image\/pcb|images\.unsplash\.com/i;

export function isLegacyProductImage(url: string): boolean {
  const trimmed = (url || "").trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith("/uploads/") ||
    (/^https?:\/\//i.test(trimmed) && !/images\.unsplash\.com/i.test(trimmed))
  ) {
    return false;
  }
  return LEGACY_PRODUCT_IMAGE_RE.test(trimmed);
}

export function sanitizeProductImageList(
  images: string[] | undefined,
  category?: string,
  name?: string
): string[] {
  const fallback = getProductBarePcbFallback(category, name);
  const raw = Array.isArray(images) ? images : [];
  const next = raw
    .map((url) => (isLegacyProductImage(url) ? fallback : url.trim()))
    .filter(Boolean);
  const deduped = Array.from(new Set(next));
  return deduped.length > 0 ? deduped : [fallback];
}
