import { getContrastRatio } from "../validator/wcag-contrast.js";

/**
 * The text colour (white or black) that reads best on a given background, by WCAG contrast ratio.
 * Used whenever the Studio changes a brand colour, so the text on top of it keeps passing the AA check.
 */
export function readableTextOn(background: string): string {
  const onWhite = getContrastRatio("#ffffff", background);
  const onBlack = getContrastRatio("#000000", background);
  if (onWhite === null || onBlack === null) return "#ffffff";
  return onBlack > onWhite ? "#000000" : "#ffffff";
}
