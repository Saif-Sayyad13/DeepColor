export const TONE_LABELS: Record<string, string> = {
  ivory: 'Ivory',
  sand: 'Sand',
  honey: 'Honey',
  caramel: 'Caramel',
  espresso: 'Espresso',
  cool: 'Cool',
  warm: 'Warm',
  neutral: 'Neutral',
  olive: 'Olive',
};

export const TONE_DESCRIPTIONS: Record<string, string> = {
  ivory: 'The lightest skin depth with a translucent, porcelain quality. Often burns easily, rarely tans.',
  sand: 'Light skin depth with warm beige undertones. Tans gradually, may burn with intense exposure.',
  honey: 'Medium skin depth with golden-amber warmth. Tans easily to a golden bronze.',
  caramel: 'Medium-deep skin depth with rich golden-brown tones. Rarely burns, tans deeply.',
  espresso: 'Deepest skin depth with rich espresso-brown tones. Very rarely burns, tans richly.',
  cool: 'Pink, red, or bluish undertones. Veins appear blue/purple. Silver jewelry flatters more than gold.',
  warm: 'Yellow, golden, or peachy undertones. Veins appear greenish. Gold jewelry flatters more than silver.',
  neutral: 'Balanced mix of cool and warm undertones. Veins appear blue-green. Both gold and silver work well.',
  olive: 'Greenish or grayish undertone with a unique neutral-warm quality. Veins appear greenish. Earth tones excel.',
};

export function getToneCategory(tone: string): 'depth' | 'undertone' {
  const depths = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];
  return depths.includes(tone) ? 'depth' : 'undertone';
}