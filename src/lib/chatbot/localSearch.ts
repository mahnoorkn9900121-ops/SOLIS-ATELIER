import type { Product, StoreSettings } from '../../types/store.ts';

export interface LocalSearchResult {
  reply: string;
  matchedProductIds: string[];
  suggestedQueries: string[];
  comparisonSummary?: string;
  mode: 'local-fallback';
  fallbackNotice?: string;
}

function getEffectivePrice(p: Product): number {
  return typeof p.salePrice === 'number' && p.salePrice > 0 && p.salePrice < p.price
    ? p.salePrice
    : p.price;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function fuzzyIncludes(haystack: string, needle: string): boolean {
  const cleanHaystack = haystack.toLowerCase();
  const cleanNeedle = needle.toLowerCase().trim();
  if (!cleanNeedle) return false;
  if (cleanHaystack.includes(cleanNeedle)) return true;
  if (cleanNeedle.length < 5) return false;

  const words = cleanHaystack.split(/[^a-z0-9]+/).filter((w) => w.length >= 5);
  const maxDist = cleanNeedle.length >= 8 ? 2 : 1;
  return words.some(
    (word) =>
      Math.abs(word.length - cleanNeedle.length) <= maxDist &&
      levenshtein(word, cleanNeedle) <= maxDist
  );
}

function parseNumber(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export function runLocalCatalogSearch(
  query: string,
  catalog: Product[],
  settings: StoreSettings,
  history: Array<{ role: 'user' | 'assistant'; text: string }> = []
): LocalSearchResult {
  const q = query.toLowerCase().trim();
  const currency = settings.currencySymbol || 'Rs.';

  // Price range extraction: "between Rs. 2,000 and Rs. 10,000", "from 2000 to 10000"
  let minPrice: number | null = null;
  let maxPrice: number | null = null;

  const betweenMatch = q.match(
    /(?:between|from)\s*(?:rs\.?|pkr|\$|€)?\s*([\d,]+)\s*(?:and|to|-)\s*(?:rs\.?|pkr|\$|€)?\s*([\d,]+)/i
  );
  if (betweenMatch) {
    const lo = parseNumber(betweenMatch[1]);
    const hi = parseNumber(betweenMatch[2]);
    if (lo !== null && hi !== null) {
      minPrice = Math.min(lo, hi);
      maxPrice = Math.max(lo, hi);
    }
  } else {
    const maxMatch = q.match(
      /(?:under|below|less\s+than|max|within|up\s+to)\s*(?:rs\.?|pkr|\$|€)?\s*([\d,]+)/i
    );
    if (maxMatch && maxMatch[1]) {
      maxPrice = parseNumber(maxMatch[1]);
    } else if (/\b(affordable|budget|cheap|inexpensive)\b/i.test(q)) {
      maxPrice = 5000;
    }

    const minMatch = q.match(
      /(?:over|above|more\s+than|min|starting\s+at)\s*(?:rs\.?|pkr|\$|€)?\s*([\d,]+)/i
    );
    if (minMatch && minMatch[1]) {
      minPrice = parseNumber(minMatch[1]);
    }
  }

  // Comparison intent
  const isCompare = /\b(compare|difference|versus|vs)\b/i.test(q);
  if (isCompare) {
    const mentioned = catalog.filter(
      (p) =>
        fuzzyIncludes(p.name, q) ||
        q.split(/\s+/).some((tok) => tok.length > 3 && fuzzyIncludes(p.name, tok))
    );
    let pair = mentioned.slice(0, 2);
    if (pair.length < 2 && history.length > 0) {
      const recentText = history.map((h) => h.text).join(' ').toLowerCase();
      const fromHistory = catalog.filter((p) => recentText.includes(p.name.toLowerCase()));
      pair = [...pair, ...fromHistory.filter((p) => !pair.some((x) => x.id === p.id))].slice(0, 2);
    }
    if (pair.length < 2) {
      pair = catalog.slice(0, 2);
    }
    if (pair.length >= 2) {
      const [a, b] = pair;
      const summary = `${a.name} (${currency} ${getEffectivePrice(a).toLocaleString()}, ${
        a.stock > 0 ? 'In Stock' : 'Out of Stock'
      }, ${a.rating}/5) vs ${b.name} (${currency} ${getEffectivePrice(b).toLocaleString()}, ${
        b.stock > 0 ? 'In Stock' : 'Out of Stock'
      }, ${b.rating}/5). ${a.name} features ${a.subtitle}, whereas ${b.name} offers ${b.subtitle}.`;
      return {
        reply: `Here is a side-by-side comparison of ${a.name} and ${b.name}:`,
        matchedProductIds: [a.id, b.id],
        comparisonSummary: summary,
        suggestedQueries: [
          'Show me new arrivals',
          'Find perfumes under Rs. 5,000',
          'Show me discounted products',
        ],
        mode: 'local-fallback',
      };
    }
  }

  // Natural intent flags
  const wantsSale = /\b(sale|discount|discounted|offer|deal|markdown|promo|reduced)\b/i.test(q);
  const wantsBest = /\b(best[\s-]?sell\w*|popular|top[\s-]?rated|favorite|most\s+bought)\b/i.test(q);
  const wantsNew = /\b(new|latest|recent|arrival|arrivals|just\s+in)\b/i.test(q);
  const wantsGift = /\b(gift|gifts|present|birthday|anniversary|someone)\b/i.test(q);
  const wantsAvailable = /\b(available|in[\s-]?stock|ready)\b/i.test(q);
  const wantsAll = /\b(all\s+products|everything|catalog|show\s+all)\b/i.test(q);

  const stopWords = new Set([
    'show', 'me', 'all', 'find', 'products', 'product', 'items', 'item', 'pieces',
    'the', 'do', 'you', 'have', 'got', 'sell', 'selling', 'carry', 'offer', 'need',
    'a', 'an', 'for', 'someone', 'which', 'are', 'can', 'could', 'would', 'tell',
    'about', 'recommend', 'suggest', 'on', 'under', 'below', 'less', 'than', 'over',
    'above', 'more', 'between', 'and', 'from', 'to', 'in', 'with', 'colored', 'color',
    'colour', 'some', 'any', 'please', 'want', 'looking', 'buy', 'is', 'there',
    'affordable', 'rs', 'pkr', 'currently', 'available', 'stock', 'discounted',
    'discount', 'sale', 'new', 'arrival', 'arrivals', 'latest', 'best', 'seller',
    'sellers', 'popular', 'store', 'solis', 'atelier',
  ]);

  const rawTokens = q
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t) && !/^\d+$/.test(t));

  // Build synonym groups per concept so multi-term queries like "black headphones" require BOTH concepts
  const synonymFamilies: string[][] = [
    ['perfume', 'perfumes', 'fragrance', 'fragrances', 'scent', 'scents', 'cologne'],
    ['headphones', 'headphone', 'headset', 'headsets'],
    ['earbuds', 'earbud', 'earphones', 'earphone'],
    ['watch', 'watches', 'timepiece', 'timepieces'],
    ['black', 'dark', 'obsidian'],
    ['lamp', 'lamps', 'lighting'],
    ['candle', 'candles'],
    ['wallet', 'wallets', 'cardholder', 'cardholders'],
  ];

  const tokenGroups: string[][] = rawTokens.map((tok) => {
    const group = new Set<string>([tok]);
    if (tok.endsWith('s') && tok.length > 4) {
      group.add(tok.slice(0, -1));
    }
    for (const family of synonymFamilies) {
      if (family.some((term) => term === tok || fuzzyIncludes(term, tok))) {
        for (const term of family) {
          group.add(term);
        }
      }
    }
    return Array.from(group);
  });

  let candidates = [...catalog];

  if (minPrice !== null) {
    candidates = candidates.filter((p) => getEffectivePrice(p) >= minPrice!);
  }
  if (maxPrice !== null) {
    candidates = candidates.filter((p) => getEffectivePrice(p) <= maxPrice!);
  }
  if (wantsAvailable) {
    candidates = candidates.filter((p) => p.stock > 0);
  }
  if (wantsSale) {
    candidates = candidates.filter(
      (p) => typeof p.salePrice === 'number' && p.salePrice > 0 && p.salePrice < p.price
    );
  }
  if (wantsBest) {
    candidates = candidates.filter((p) => p.bestSeller);
  }
  if (wantsNew) {
    candidates = candidates.filter((p) => p.newArrival);
  }
  if (wantsGift) {
    candidates = candidates.filter((p) => p.tags.some((t) => t.toLowerCase().includes('gift')));
  }

  if (!wantsAll && tokenGroups.length > 0) {
    const scored = candidates
      .map((p) => {
        const primaryText = [p.name, p.categoryName, p.color, ...p.tags].join(' ').toLowerCase();
        const fullText = [primaryText, p.subtitle, p.description].join(' ').toLowerCase();

        let matchedGroups = 0;
        let score = 0;

        for (const group of tokenGroups) {
          let groupBest = 0;
          for (const term of group) {
            if (primaryText.includes(term)) {
              groupBest = Math.max(groupBest, 4);
            } else if (fullText.includes(term)) {
              groupBest = Math.max(groupBest, 2);
            } else if (fuzzyIncludes(primaryText, term)) {
              groupBest = Math.max(groupBest, 3);
            } else if (fuzzyIncludes(fullText, term)) {
              groupBest = Math.max(groupBest, 1);
            }
          }
          if (groupBest > 0) {
            matchedGroups += 1;
            score += groupBest;
          }
        }

        return { product: p, score, matchedGroups };
      })
      .filter((entry) => entry.matchedGroups === tokenGroups.length && entry.score > 0)
      .sort((a, b) => b.score - a.score);

    candidates = scored.map((s) => s.product);
  }

  if (candidates.length === 0) {
    return {
      reply: `I could not find any matching products in our ${settings.storeName} catalog for "${query}". You can ask about watches, perfumes, wireless headphones, discounted items, or browse our full collection.`,
      matchedProductIds: [],
      suggestedQueries: [
        'Show me all watches',
        'Find perfumes under Rs. 5,000',
        'Show me discounted products',
        'Which products are currently available?',
      ],
      mode: 'local-fallback',
    };
  }

  const topMatches = candidates.slice(0, 6);
  const qualifierParts: string[] = [];
  if (wantsAvailable) qualifierParts.push('currently in stock');
  if (wantsSale) qualifierParts.push('discounted');
  if (wantsBest) qualifierParts.push('best-selling');
  if (wantsNew) qualifierParts.push('new arrivals');
  if (wantsGift) qualifierParts.push('curated for gifting');
  if (minPrice !== null && maxPrice !== null) {
    qualifierParts.push(
      `priced between ${currency} ${minPrice.toLocaleString()} and ${currency} ${maxPrice.toLocaleString()}`
    );
  } else if (maxPrice !== null) {
    qualifierParts.push(`under ${currency} ${maxPrice.toLocaleString()}`);
  } else if (minPrice !== null) {
    qualifierParts.push(`over ${currency} ${minPrice.toLocaleString()}`);
  }

  const qualifierText = qualifierParts.length > 0 ? ` (${qualifierParts.join(', ')})` : '';

  return {
    reply: `I found ${topMatches.length} ${topMatches.length === 1 ? 'product' : 'products'}${qualifierText} in our catalog:`,
    matchedProductIds: topMatches.map((p) => p.id),
    suggestedQueries: [
      'Show me black headphones',
      'Find products between Rs. 2,000 and Rs. 10,000',
      'Which products are currently available?',
    ],
    mode: 'local-fallback',
  };
}
