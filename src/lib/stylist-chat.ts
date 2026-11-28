import type { SkinDepth, Undertone, ContrastLevel, GarmentItem, Occasion, Gender } from '@/types';
import { SKIN_DEPTHS, UNDERTONES, CONTRAST_LEVELS, OCCASIONS, GARMENT_CATEGORIES } from '@/types';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface StylistContext {
  skinDepth?: SkinDepth;
  undertone?: Undertone;
  contrastLevel?: ContrastLevel;
  wardrobeItems?: GarmentItem[];
  occasion?: Occasion;
  gender?: Gender;
}

type Intent =
  | 'greeting'
  | 'color-advice'
  | 'outfit-suggestion'
  | 'occasion-advice'
  | 'wardrobe-help'
  | 'skin-tone-explanation'
  | 'color-theory'
  | 'avoid-colors'
  | 'compliment'
  | 'goodbye'
  | 'unknown';

interface IntentPattern {
  intent: Intent;
  patterns: RegExp[];
  responses: (context: StylistContext) => string[];
}

const INTENT_PATTERNS: IntentPattern[] = [
  {
    intent: 'greeting',
    patterns: [
      /^(hi|hello|hey|hola|namaste|hii)/i,
      /^good (morning|afternoon|evening)/i,
      /^(what'?s up|how are you)/i,
    ],
    responses: (ctx) => {
      const name = ctx.skinDepth ? `for your ${ctx.skinDepth} skin tone` : '';
      return [
        `Hello! I'm your AI Fashion Stylist. How can I help you today ${name}?`,
        `Hi there! Ready to explore colors that make you glow?`,
        `Namaste! Ask me anything about colors, outfits, or your wardrobe.`,
      ];
    },
  },
  {
    intent: 'goodbye',
    patterns: [
      /^(bye|goodbye|see you|ttyl|take care)/i,
      /^(thank you|thanks).*bye/i,
    ],
    responses: () => [
      'Goodbye! Stay stylish and wear your glow colors!',
      'See you later! Remember: confidence is your best accessory.',
      'Bye! Come back anytime for color advice.',
    ],
  },
  {
    intent: 'compliment',
    patterns: [
      /^(you'?re|you are) (great|awesome|amazing|helpful|smart)/i,
      /^(love|like) (you|this|the app)/i,
      /^(thank you|thanks).*(help|advice|suggestion)/i,
    ],
    responses: () => [
      'Thank you! I\'m glad I could help you shine.',
      'You\'re welcome! Looking good is a journey, happy to be part of it.',
      'Anytime! Your style evolution is what matters.',
    ],
  },
  {
    intent: 'skin-tone-explanation',
    patterns: [
      /what (is|does) (my|the) (skin tone|undertone|contrast)/i,
      /explain (my|the) (skin tone|undertone|contrast)/i,
      /why (am i|is my) (skin tone|undertone)/i,
      /tell me about (my|the) (skin tone|undertone|contrast)/i,
    ],
    responses: (ctx) => {
      if (!ctx.skinDepth || !ctx.undertone || !ctx.contrastLevel) {
        return ['Please run a skin analysis first so I can explain your specific results!'];
      }
      const depthInfo = SKIN_DEPTHS[ctx.skinDepth];
      const undertoneInfo = UNDERTONES[ctx.undertone];
      const contrastInfo = CONTRAST_LEVELS[ctx.contrastLevel];

      return [
        `Your skin tone is **${depthInfo.name}** (${depthInfo.description}). Your undertone is **${undertoneInfo.name}** (${undertoneInfo.description}). Your contrast level is **${contrastInfo.name}** (${contrastInfo.description}).`,
        `You have ${depthInfo.name.toLowerCase()} skin depth with ${undertoneInfo.name.toLowerCase()} undertones and ${contrastInfo.name.toLowerCase()}. This means ${undertoneInfo.characteristics.join(', ').toLowerCase()}.`,
      ];
    },
  },
  {
    intent: 'color-advice',
    patterns: [
      /what colors? (should i|look good|suit me|match me)/i,
      /which colors? (wear|avoid|flatter)/i,
      /best colors? (for me|my skin)/i,
      /colors? (that make me glow|to wear|to avoid)/i,
      /glow colors|wear these|avoid these/i,
    ],
    responses: (ctx) => {
      if (!ctx.skinDepth || !ctx.undertone) {
        return ['Please run a skin analysis first so I can give you personalized color advice!'];
      }
      const depthInfo = SKIN_DEPTHS[ctx.skinDepth];
      const undertoneInfo = UNDERTONES[ctx.undertone];

      const glowColors = [...depthInfo.palette.glow, ...undertoneInfo.glowColors].slice(0, 8);
      const avoidColors = [...depthInfo.palette.avoid, ...undertoneInfo.avoidColors].slice(0, 5);

      return [
        `Your **glow colors** (wear these): ${glowColors.map(c => `\`${c}\``).join(', ')}.\n\n**Avoid these** (wash you out): ${avoidColors.map(c => `\`${c}\``).join(', ')}.`,
        `For your ${ctx.skinDepth} skin with ${ctx.undertone} undertone, focus on: ${glowColors.slice(0, 5).join(', ')}. Stay away from: ${avoidColors.slice(0, 3).join(', ')}.`,
      ];
    },
  },
  {
    intent: 'avoid-colors',
    patterns: [
      /what colors? (should i avoid|don'?t suit me|wash me out|make me look bad)/i,
      /colors? to avoid/i,
      /which colors? (bad for me|not for me)/i,
    ],
    responses: (ctx) => {
      if (!ctx.skinDepth || !ctx.undertone) {
        return ['Please run a skin analysis first!'];
      }
      const depthInfo = SKIN_DEPTHS[ctx.skinDepth];
      const undertoneInfo = UNDERTONES[ctx.undertone];
      const avoidColors = [...depthInfo.palette.avoid, ...undertoneInfo.avoidColors].slice(0, 6);

      return [
        `Colors that wash you out: ${avoidColors.map(c => `\`${c}\``).join(', ')}. These clash with your ${ctx.undertone} undertone and ${ctx.skinDepth} depth.`,
        `Avoid: ${avoidColors.join(', ')}. They make ${ctx.skinDepth} skin with ${ctx.undertone} undertone look dull.`,
      ];
    },
  },
  {
    intent: 'outfit-suggestion',
    patterns: [
      /what (should i wear|outfit|to wear)/i,
      /suggest (an outfit|outfit|combination)/i,
      /shirt.*pant|top.*bottom|match.*garment/i,
      /complete the look|full outfit/i,
    ],
    responses: (ctx) => {
      if (!ctx.wardrobeItems || ctx.wardrobeItems.length === 0) {
        return [
          'Upload some wardrobe items first! Then I can suggest outfits from your own clothes.',
          'Your wardrobe is empty. Add some shirts and pants, and I\'ll create outfit combinations for you.',
        ];
      }

      const tops = ctx.wardrobeItems.filter(i => i.category === 'top');
      const bottoms = ctx.wardrobeItems.filter(i => i.category === 'bottom');

      if (tops.length === 0 || bottoms.length === 0) {
        return [
          'You need both tops and bottoms in your wardrobe for outfit suggestions. Add some items!',
        ];
      }

      // Simple deterministic pairing: first top + first bottom that aren't identical
      const top = tops[0];
      const bottom = bottoms.find(b => b.dominantColor.toLowerCase() !== top.dominantColor.toLowerCase()) || bottoms[0];

      return [
        `Try **${top.name}** (\`${top.dominantColor}\`) with **${bottom.name}** (\`${bottom.dominantColor}\`). This creates a ${top.dominantColor === bottom.dominantColor ? 'monochrome' : 'balanced'} look.`,
        `Pair your ${top.colorName} ${top.name} with ${bottom.colorName} ${bottom.name}. ${ctx.skinDepth ? `Both work with your ${ctx.skinDepth} skin tone.` : ''}`,
      ];
    },
  },
  {
    intent: 'occasion-advice',
    patterns: [
      /what to wear (to|for) (college|interview|date|wedding|party|navratri|diwali|holi|eid)/i,
      /outfit for (college|interview|date|wedding|party|navratri|diwali|holi|eid)/i,
      /occasion.*(college|interview|date|wedding|party|navratri|diwali|holi|eid)/i,
      /dress code.*(college|interview|date|wedding|party|navratri|diwali|holi|eid)/i,
    ],
    responses: (ctx) => {
      const occasion = ctx.occasion || detectOccasionFromMessage();
      if (!occasion) {
        return ['Which occasion? Try: college, interview, date, wedding, party, navratri, diwali, holi, eid.'];
      }

      const occasionConfig = OCCASIONS[occasion];
      const guidelines = occasionConfig.styleGuidelines.slice(0, 3);

      return [
        `For **${occasionConfig.name}**: ${guidelines.join(' ')}`,
        `${occasionConfig.description}\n\nKey tips:\n• ${guidelines.join('\n• ')}`,
      ];
    },
  },
  {
    intent: 'wardrobe-help',
    patterns: [
      /how (to|do i) (organize|manage|use) (wardrobe|closet)/i,
      /wardrobe (tips|advice|help)/i,
      /what (should i upload|to add) to wardrobe/i,
      /my wardrobe|my closet/i,
    ],
    responses: (ctx) => {
      const count = ctx.wardrobeItems?.length || 0;
      return [
        `Your wardrobe has ${count} items. Tips:\n• Upload clear photos in good lighting\n• Include variety: tops, bottoms, layers, shoes\n• Tag items by occasion (formal, casual, festive)\n• Mark favorites for quick access`,
        `Wardrobe best practices:\n• Aim for 6-10 tops, 4-6 bottoms, 2-3 layers, 2-3 shoes\n• Balance neutrals (black, white, navy) with your glow colors\n• Delete items you haven't worn in a year\n• Use "Match Garment" to find pairings`,
      ];
    },
  },
  {
    intent: 'color-theory',
    patterns: [
      /what is (complementary|analogous|triadic|monochrome)/i,
      /color theory|harmony|color wheel/i,
      /why do these colors (work|match|go together)/i,
    ],
    responses: () => [
      `Color harmony basics:\n• **Complementary**: Opposite on color wheel (blue↔orange) - high contrast\n• **Analogous**: Adjacent colors (blue-teal-green) - serene\n• **Triadic**: 3 evenly spaced colors - balanced\n• **Monochrome**: Same hue, different lightness - elongating\n• **Earth tones**: Warm muted neutrals - grounded`,
      `The color wheel explains what works:\n• 180° apart = complementary (pop)\n• 30° apart = analogous (flow)\n• 120° apart = triadic (energy)\n• Same hue = monochrome (sophistication)\nDeepColor scores your outfits on these automatically!`,
    ],
  },
];

function detectOccasionFromMessage(): Occasion | null {
  // This would need the actual user message - simplified for now
  return null;
}

function matchIntent(message: string): Intent {
  const lower = message.toLowerCase();

  for (const { intent, patterns } of INTENT_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(lower)) {
        return intent;
      }
    }
  }

  return 'unknown';
}

export function generateStylistResponse(
  message: string,
  context: StylistContext
): string {
  const intent = matchIntent(message);

  const pattern = INTENT_PATTERNS.find(p => p.intent === intent);
  if (pattern) {
    const responses = pattern.responses(context);
    // Deterministic: pick first response (or rotate based on message hash)
    const hash = message.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return responses[hash % responses.length];
  }

  // Fallback responses based on context
  const fallbacks = [
    "I'm not sure I understand. Try asking about colors, outfits, occasions, or your wardrobe!",
    "Ask me things like: 'What colors suit me?', 'Outfit for date night?', 'Explain my skin tone.'",
    "I can help with color advice, outfit suggestions, occasion dressing, and wardrobe management. What do you need?",
  ];

  const hash = message.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return fallbacks[hash % fallbacks.length];
}

export function getQuickReplies(context: StylistContext): string[] {
  const replies: string[] = [
    'What colors make me glow?',
    'What should I avoid?',
    'Explain my skin tone',
  ];

  if (context.wardrobeItems && context.wardrobeItems.length > 0) {
    replies.push('Suggest an outfit', 'Match a garment');
  }

  if (context.occasion) {
    replies.push(`Outfit for ${OCCASIONS[context.occasion].name}`);
  } else {
    replies.push('Outfit for interview', 'Outfit for date night', 'Outfit for wedding');
  }

  return replies.slice(0, 4);
}