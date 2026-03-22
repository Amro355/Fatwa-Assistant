/**
 * Replaces written-out "صلى الله عليه وسلم" variants with the Unicode ligature ﷺ (U+FDFA).
 * Handles common Arabic calligraphic phrase variations.
 */
const SALAWAT_REGEX =
  /صلى\s+الله\s+عليه\s+(?:وعلى\s+)?(?:و?(?:آله|اله)\s+)?(?:(?:وصحبه|وأصحابه|واصحابه)\s+)?وسلم/g;

export function normalizeSalawat(text: string): string {
  return text.replace(SALAWAT_REGEX, "ﷺ");
}
