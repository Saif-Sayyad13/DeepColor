import type { SkinDepth, Undertone, ContrastLevel, GarmentItem, Occasion, Gender, BudgetTier } from '@/types';
import { SKIN_DEPTHS, UNDERTONES, CONTRAST_LEVELS, OCCASIONS, GARMENT_CATEGORIES, BUDGET_TIERS } from '@/types';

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
  budgetTier?: BudgetTier;
}

type Intent =
  | 'greeting'
  | 'color-advice'
  | 'outfit-suggestion'
  | 'occasion-advice'
  | 'wardrobe-help'
  | 'skin-tone-explanation'
  | 'color-theory'
  | 'general-fashion'
  | 'dress-code'
  | 'weather'
  | 'body-type'
  | 'fabric-care'
  | 'cultural-outfit'
  | 'budget-shopping'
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
    intent: 'general-fashion',
    patterns: [
      /fashion (tips|advice|basics|rules)/i,
      /how (do i look|to be|to dress) (more )?stylish/i,
      /style (tips|advice|essentials|hacks)/i,
      /capsule wardrobe|wardrobe essentials|staples/i,
      /how (many|much).*(own|need|buy)/i,
    ],
    responses: (ctx) => {
      const glow = ctx.skinDepth ? ` Anchor everything in your glow colors and keep trend pieces as accents.` : '';
      return [
        `Style fundamentals that never fail:\n• Fit beats brand — a well-fitted basic outshines an expensive ill-fitting piece\n• Build around neutrals, add 2-3 accent colors${glow}\n• One "third piece" (jacket, blazer, overshirt) instantly elevates any outfit\n• Match your belt and shoes for a cohesive look\n• When in doubt, less is more — remove one accessory before leaving`,
        `A capsule wardrobe covers 90% of situations:\n• 3-4 well-fitted tops in your neutrals\n• 2 bottoms (one dark, one lighter)\n• 1 layer (blazer, denim or bomber)\n• 1 white sneaker + 1 formal shoe\n• 1 outfit that always works for surprises${glow}`,
      ];
    },
  },
  {
    intent: 'dress-code',
    patterns: [
      /dress code/i,
      /black tie|white tie|smart casual|business (casual|formal)|business attire|formal attire|semi-formal|cocktail attire/i,
      /how formal|what counts as formal/i,
    ],
    responses: (ctx) => [
      `Dress codes decoded:\n• **Smart casual**: Collared shirt + chinos + clean sneakers or loafers — no tie needed\n• **Business casual**: Button-down tucked + trousers + belt + formal shoes\n• **Business formal**: Suit + shirt + tie + leather shoes\n• **Black tie**: Tuxedo/bandhgala, dark, minimal accessories\n• **Cocktail**: Dark suit or blazer + dress trousers, textured fabrics welcome`,
      `Quick rule of thumb: match the host's level, then go one notch sharper. For your ${ctx.gender && ctx.gender !== 'unisex' ? ctx.gender : 'build'}, a well-fitted dark blazer + neutral trousers + minimal white shirt covers almost every "what does this dress code mean?" moment.`,
    ],
  },
  {
    intent: 'weather',
    patterns: [
      /weather|monsoon|humid|humidity|rain(y)?|summer (outfit|wear|heat)|hot (weather|day)|winter (outfit|wear|layer)|cold (weather|day)|sweat/i,
      /what (to wear|should i wear).*(rain|summer|winter|monsoon|humid|hot|cold)/i,
      /layer(ing)? for (summer|winter)/i,
    ],
    responses: (ctx) => [
      `Weather-smart dressing:\n• **Humid/monsoon**: Loose natural fabrics (cotton, linen), light colors hide less sweat, skip raw denim — it never dries. Dark soles + closed shoes for puddles\n• **Summer heat**: Breathable weaves, lighter shades near your face (reflect heat and flatter), untucked relaxed fits\n• **Winter cold**: Layer thin→thick — thermal/tee, knit, jacket. Texture contrast (wool + denim) reads expensive\n• Always: breathable base layer, whatever the season`,
      `Fabric beats fashion in extreme weather. Humidity: cotton-poplin and linen over polyester. Heat: light colors and airflow-friendly cuts. Cold: merino base layers under your normal outfit — they're thinner and warmer than bulky knits.${ctx.skinDepth ? `\n\nBonus: in strong sun, softer versions of your glow colors (rather than jet black) keep you looking fresh and prevent harsh tan lines against your ${ctx.skinDepth} skin.` : ''}`,
    ],
  },
  {
    intent: 'body-type',
    patterns: [
      /body (type|shape)|tall|short|petite|slim|skinny|broad|heavy(set)?|plus size|big (and|&) tall|muscular|stocky/i,
      /look taller|look slimmer|look leaner|how to dress.*(tall|slim|my body)/i,
      /what (flatters|suits) my (body|build|figure)/i,
    ],
    responses: (ctx) => [
      `Universal fit principles by build:\n• **Slim frame**: Lighter colors and horizontal texture (knits, prints) add visual weight; structured shoulders help\n• **Broad/heavier frame**: Darker mid-tones, clean vertical lines, single-breasted layers, matte fabrics (avoid shine)\n• **Shorter frame**: Monochrome dressing + high-rise bottoms elongate; keep the jacket hem at hip bone\n• **Tall frame**: Break the silhouette — belts, contrast layers, mid-length coats\n\nIn every case: shoulder seams on the shoulder bone, trouser break minimal, sleeves at wrist bone.`,
      `The trick that works on every body: draw the eye where you want it. Want to look taller? Keep a continuous vertical color from shirt to shoe. Want balance? Contrast a structured top with a tapered bottom.${ctx.contrastLevel ? ` With your ${ctx.contrastLevel} contrast level, ${ctx.contrastLevel === 'high' ? 'bold light-dark pairings suit you — use them to structure your silhouette' : 'softer tonal shifts flatter you — keep silhouettes clean and let fabric texture do the work'}.` : ''}`,
    ],
  },
  {
    intent: 'fabric-care',
    patterns: [
      /fabric care|how (to|do i) wash|laundry|washing (instructions|machine)|shrink|iron(ing)?|dry clean|stain|care (label|tip)/i,
      /wash (denim|jeans|silk|wool|linen|cotton)/i,
    ],
    responses: () => [
      `Fabric care essentials:\n• **Cotton**: Machine wash cold, tumble low — shrinks on hot\n• **Linen**: Gentle cold wash, hang dry while damp, embrace the crease\n• **Denim**: Wash rarely, inside-out, cold; air dry to keep the fade\n• **Wool/merino**: Hand wash cold or wool cycle, dry flat — never hang wet knits\n• **Silk**: Hand wash cold with mild detergent or dry clean; iron inside-out on low\n• **Synthetics/poly**: Cold wash, skip the dryer (heat melts fibers and traps odor)`,
      `Stain first-aid: blot, never rub. Oil → dish soap on the spot. Sweat/yellowing → baking soda paste before wash. Ink → rubbing alcohol on cotton. Protein (blood/food) → cold water only, hot water sets it.\n\nBiggest money-saver: wash dark clothes inside-out on cold and air dry — clothes last 2-3× longer.`,
    ],
  },
  {
    intent: 'cultural-outfit',
    patterns: [
      /kurta|sherwani|saree|sari|lehenga|salwar|nehru jacket|bandhgala|ethnic|traditional (wear|outfit)|festive (outfit|wear)|cultural outfit/i,
      /(navratri|diwali|holi|eid|karwa ?chauth|pongal|onam).*(wear|outfit|dress)/i,
      /indian (wear|ethnic|festive)/i,
    ],
    responses: (ctx) => {
      const glowNote = ctx.skinDepth && ctx.undertone
        ? `\n\nFor your ${ctx.skinDepth} skin with ${ctx.undertone} undertone: ${ctx.undertone === 'cool' ? 'jewel tones — emerald, sapphire, wine — look stunning in ethnic silhouettes' : ctx.undertone === 'warm' ? 'rich warm tones — mustard, rust, marigold, deep red — are made for you' : ctx.undertone === 'olive' ? 'earthy festive tones — deep green, maroon, ivory-gold — balance your olive undertone beautifully' : 'you can carry both jewel and warm festive tones — pick based on the jewelry/accessories'}.`
        : '';
      return [
        `Ethnic styling pointers:\n• **Kurta**: Slim-fit, hem at mid-thigh; churidar for formal, straight pyjama for casual; elevate with a Nehru/bandhgala jacket\n• **Sherwani**: For weddings — go ivory, cream, or deep jewel tones with a contrasting dupatta/stole\n• **Saree/lehenga**: Balance heavy fabric with minimal jewelry, or heavy jewelry with a simpler drape\n• **Festive day-to-night**: Lighter kurta day, add a darker jacket + mojaris for evening${glowNote}`,
        `Festive outfit formula that always works: one statement piece (embroidered kurta, bandhgala, rich dupatta) + everything else quiet. Match metal accents (buttons, jewelry) to one family — gold tones with warm outfits, silver/oxidized with cool ones.${glowNote}`,
      ];
    },
  },
  {
    intent: 'budget-shopping',
    patterns: [
      /budget|cheap|affordable|expensive|shopping (tips|guide)|where (to|should i) (buy|shop)/i,
      /(under|below|within) (₹|rs\.?|inr)?\s?\d/i,
      /worth (the money|buying)|investment pieces?|value for money/i,
    ],
    responses: (ctx) => {
      const tier = ctx.budgetTier ? BUDGET_TIERS[ctx.budgetTier] : null;
      const tierLine = tier
        ? `\n\nYour **${tier.label}** budget (${tier.priceRangeINR}): ${tier.description}.`
        : '';
      return [
        `Budget shopping principles:\n• Spend on high-contact items (shoes, everyday shirts) — save on trend pieces\n• Check fabric composition label: higher cotton/linen % = better drape and durability\n• Fit can be tailored cheaply — a ₹500 alteration makes a ₹1,000 shirt look ₹3,000\n• Buy neutrals on sale, colors full-price (neutrals sell out first)${tierLine}`,
        `Smart-spending guide:\n• Capsule first, trends later — 5 versatile pieces beat 15 random ones\n• Street markets & end-of-season sales are best for basics${tier ? `\n• For your ${tier.label} tier, prioritize: ${ctx.budgetTier === 'everyday' ? 'well-fitted basics, one good shoe, a reliable layer' : ctx.budgetTier === 'mid-range' ? 'quality cotton shirting, a versatile blazer, leather-look shoes' : 'craftsmanship: real leather, tailored fits, one statement jacket'}` : ''}\n• Cost-per-wear math: a ₹5,000 blazer worn 100× costs ₹50 per wear — cheaper than a ₹1,000 piece worn twice${glowAddition(ctx)}`,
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

function glowAddition(ctx: StylistContext): string {
  if (!ctx.skinDepth || !ctx.undertone) return '';
  const depthInfo = SKIN_DEPTHS[ctx.skinDepth];
  const glow = [...depthInfo.palette.glow, ...UNDERTONES[ctx.undertone].glowColors].slice(0, 3);
  return `\n\nAnd per your analysis, spend first on pieces in ${glow.map(c => `\`${c}\``).join(', ')} — they flatter you most.`;
}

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

  replies.push(
    "What's in fashion right now?",
    'Tips for humid weather',
    'Dress smart casual?',
    'How to wash denim?',
    'Festive kurta advice',
    'Budget shopping tips',
  );

  return replies.slice(0, 5);
}