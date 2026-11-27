import { GoogleGenAI, Type } from '@google/genai';
import type { ChatMessage, Product, StoreSettings } from '../src/types/store.ts';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_SETTINGS } from '../src/lib/products/defaultCatalog.ts';
import { runLocalCatalogSearch } from '../src/lib/chatbot/localSearch.ts';

export interface ChatbotRequestBody {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  catalog?: Product[];
  settings?: Partial<StoreSettings>;
}

export interface ChatbotResponsePayload {
  reply: string;
  matchedProductIds: string[];
  suggestedQueries: string[];
  comparisonSummary?: string;
  mode: 'gemini' | 'local-fallback';
  fallbackNotice?: string;
}

function getEffectivePrice(p: Product): number {
  return typeof p.salePrice === 'number' && p.salePrice > 0 && p.salePrice < p.price
    ? p.salePrice
    : p.price;
}

function parseModelJson(rawText: string): Partial<ChatbotResponsePayload> {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as Partial<ChatbotResponsePayload>;
}

export async function handleChatbotQuery(body: ChatbotRequestBody): Promise<ChatbotResponsePayload> {
  const message = (body.message || '').trim();
  if (!message) {
    throw new Error('Message is required.');
  }

  const catalog = Array.isArray(body.catalog) && body.catalog.length > 0 ? body.catalog : DEFAULT_PRODUCTS;
  const settings: StoreSettings = {
    ...DEFAULT_STORE_SETTINGS,
    ...(body.settings || {}),
  };
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const hasRealKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');

  if (!hasRealKey) {
    return runLocalCatalogSearch(message, catalog, settings, history);
  }

  const catalogContext = catalog.map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: p.subtitle,
    category: p.categoryName,
    price: p.price,
    salePrice: p.salePrice ?? null,
    effectivePrice: getEffectivePrice(p),
    currency: settings.currencySymbol,
    inStock: p.stock > 0,
    stockCount: p.stock,
    color: p.color,
    rating: p.rating,
    featured: p.featured,
    newArrival: p.newArrival,
    bestSeller: p.bestSeller,
    tags: p.tags,
    specifications: p.specifications,
    description: p.description,
  }));

  const conversationTranscript = history
    .map((h) => `${h.role === 'user' ? 'Customer' : 'Concierge'}: ${h.text}`)
    .join('\n');

  const systemInstruction = `You are the private shopping concierge for ${settings.storeName}.
Rules:
1. Answer ONLY using the provided STORE_CATALOG and STORE_INFO below.
2. NEVER invent products, prices, discounts, stock numbers, or specifications that are not in STORE_CATALOG.
3. Understand typos, natural language filters (like "under Rs. 5,000", "between Rs. 2,000 and Rs. 10,000", "currently available", "discounted", "black headphones", "watches", "gift"), and product comparisons.
4. When products match, include their exact "id" strings in matchedProductIds (up to 6 items).
5. When comparing two products, include both IDs in matchedProductIds and put a concise, factual comparison in comparisonSummary.
6. If no products match, return an empty matchedProductIds array and politely suggest relevant categories or price ranges from the real catalog.
7. Keep your reply concise, helpful, and editorial in tone (2-4 sentences max). Currency is ${settings.currencySymbol}.

STORE_INFO:
- Shipping: ${settings.shippingInfo} (Free over ${settings.currencySymbol} ${settings.freeShippingThreshold}, otherwise ${settings.currencySymbol} ${settings.standardShippingFee})
- Returns: ${settings.returnPolicy}
- Ordering: Customers order directly via Cart & WhatsApp.

STORE_CATALOG:
${JSON.stringify(catalogContext)}`;

  const prompt = conversationTranscript
    ? `Recent conversation:\n${conversationTranscript}\n\nCustomer's latest message: ${message}`
    : `Customer's message: ${message}`;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Helpful, concise concierge response grounded in the catalog.',
              },
              matchedProductIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exact product IDs from STORE_CATALOG matching the request.',
              },
              suggestedQueries: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 short follow-up shopping prompts relevant to the store.',
              },
              comparisonSummary: {
                type: Type.STRING,
                description: 'Optional concise factual comparison when comparing products.',
              },
            },
            required: ['reply', 'matchedProductIds', 'suggestedQueries'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = parseModelJson(rawText);
      const validIds = new Set(catalog.map((p) => p.id));
      const safeMatchedIds = Array.isArray(parsed.matchedProductIds)
        ? parsed.matchedProductIds
            .filter((id): id is string => typeof id === 'string' && validIds.has(id))
            .slice(0, 6)
        : [];

      return {
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Here is what I found in our collection:',
        matchedProductIds: safeMatchedIds,
        suggestedQueries: Array.isArray(parsed.suggestedQueries)
          ? parsed.suggestedQueries.filter((q): q is string => typeof q === 'string').slice(0, 3)
          : ['Show me all watches', 'Find perfumes under Rs. 5,000'],
        comparisonSummary:
          typeof parsed.comparisonSummary === 'string' ? parsed.comparisonSummary : undefined,
        mode: 'gemini',
      };
    } catch (err: unknown) {
      const errStr = err instanceof Error ? err.message : String(err);
      const isTransient = /\b(503|502|504|429|UNAVAILABLE|RESOURCE_EXHAUSTED|ETIMEDOUT|ECONNRESET|fetch failed)\b/i.test(
        errStr
      );
      if (isTransient && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        continue;
      }

      console.warn('Gemini AI unavailable, routing to local catalog fallback:', errStr);
      const fallback = runLocalCatalogSearch(message, catalog, settings, history);
      return {
        ...fallback,
        fallbackNotice: 'Live AI model is currently busy; showing direct catalog search results.',
      };
    }
  }

  return runLocalCatalogSearch(message, catalog, settings, history);
}

export function createInitialAssistantGreeting(storeName: string): ChatMessage {
  return {
    id: 'msg-welcome',
    role: 'assistant',
    text: `Welcome to ${storeName}. Ask me to find watches, perfumes under Rs. 5,000, black headphones, discounted pieces, or currently available items.`,
    suggestedQueries: [
      'Show me all watches',
      'Find perfumes under Rs. 5,000',
      'Show me black headphones',
      'Show me discounted products',
    ],
    createdAt: new Date().toISOString(),
  };
}
