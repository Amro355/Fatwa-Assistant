/**
 * Replaces written-out "صلى الله عليه وسلم" variants with the Unicode ligature ﷺ (U+FDFA).
 * Handles common Arabic calligraphic phrase variations.
 */
const SALAWAT_REGEX =
  /صلى\s+الله\s+عليه\s+(?:وعلى\s+)?(?:و?(?:آله|اله)\s+)?(?:(?:وصحبه|وأصحابه|واصحابه)\s+)?وسلم/g;

export function normalizeSalawat(text: string): string {
  return text.replace(SALAWAT_REGEX, "ﷺ");
}

/**
 * Splits a sources text block into individual numbered references.
 *
 * Works with sources stored as:
 *   - One long string: "1 - مرجع أول 2 - مرجع ثانٍ"
 *   - Newline-separated: "1 - مرجع أول\n2 - مرجع ثانٍ"
 *   - Mixed whitespace variants: "2  -", " 3 -"
 *
 * Returns an array of trimmed, salawat-normalized strings.
 * Falls back to [text] (single item) if fewer than 2 valid references are found.
 */
export function parseSources(text: string): string[] {
  if (!text || !text.trim()) return [];

  const normalized = text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();

  const parts = normalized
    .split(/(?=\s*\d+\s*-\s*)/)
    .map((s) => normalizeSalawat(s.trim()))
    .filter(Boolean);

  const validParts = parts.filter((p) => /^\d+\s*-/.test(p));

  return validParts.length >= 2
    ? validParts
    : [normalizeSalawat(normalized)];
}
