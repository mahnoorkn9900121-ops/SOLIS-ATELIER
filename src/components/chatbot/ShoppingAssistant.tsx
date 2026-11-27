import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Send, ShoppingBag, Trash2, X, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext.tsx';
import { formatPrice, getEffectivePrice } from '../../lib/utils/format.ts';
import { runLocalCatalogSearch } from '../../lib/chatbot/localSearch.ts';
import type { ChatMessage } from '../../types/store.ts';
import { SafeImage } from '../ui/SafeImage.tsx';

export const ShoppingAssistant: React.FC = () => {
  const {
    products,
    settings,
    chatHistory,
    setChatHistory,
    clearChatHistory,
    addToCart,
  } = useStore();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, chatHistory, loading]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...chatHistory, userMsg];
    setChatHistory(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          catalog: products,
          settings,
        }),
      });

      const rawText = await response.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          typeof data.error === 'string' && data.error
            ? data.error
            : 'Concierge service unavailable.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        text:
          typeof data.reply === 'string' && data.reply
            ? data.reply
            : 'Here is what I found in our catalog:',
        matchedProductIds: Array.isArray(data.matchedProductIds)
          ? (data.matchedProductIds.filter((x): x is string => typeof x === 'string'))
          : [],
        suggestedQueries: Array.isArray(data.suggestedQueries)
          ? (data.suggestedQueries.filter((x): x is string => typeof x === 'string'))
          : [],
        comparisonSummary:
          typeof data.comparisonSummary === 'string' ? data.comparisonSummary : undefined,
        createdAt: new Date().toISOString(),
      };
      setChatHistory((prev) => [...prev, assistantMsg]);
    } catch {
      // Resilient browser-side catalog fallback if server/network fails
      const localResult = runLocalCatalogSearch(
        query,
        products,
        settings,
        nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text }))
      );
      const fallbackMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        text: localResult.reply,
        matchedProductIds: localResult.matchedProductIds,
        suggestedQueries: localResult.suggestedQueries,
        comparisonSummary: localResult.comparisonSummary,
        createdAt: new Date().toISOString(),
      };
      setChatHistory((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Concierge Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close shopping assistant' : 'Open AI shopping assistant'}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] shadow-xl border border-white/15 dark:border-black/15 hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-all duration-200 hover:-translate-y-0.5"
      >
        {open ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
        <span className="text-xs font-semibold tracking-wide whitespace-nowrap">
          {open ? 'Close' : 'Shopping Assistant'}
        </span>
      </button>

      {/* Glassmorphic Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-label="AI Shopping Assistant"
          className="fixed bottom-20 right-4 sm:right-5 z-40 w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[75vh] rounded-2xl border border-black/15 dark:border-white/15 bg-[#F8F7F4]/95 dark:bg-neutral-950/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between bg-white/60 dark:bg-neutral-900/60">
            <div>
              <h2 className="font-display text-xl font-semibold leading-none">
                {settings.storeName} Concierge
              </h2>
              <p className="text-[11px] text-[#6B6A66] dark:text-neutral-400 mt-1">
                Live catalog search, comparisons &amp; gift guidance
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChatHistory}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6A66] hover:text-[#141413] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize chat"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6A66] hover:text-[#141413] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {chatHistory.map((msg) => {
              const isUser = msg.role === 'user';
              const matchedProducts = (msg.matchedProductIds || [])
                .map((id) => products.find((p) => p.id === id))
                .filter((p): p is NonNullable<typeof p> => Boolean(p));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-2`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] rounded-br-sm'
                        : 'bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 text-[#141413] dark:text-[#F8F7F4] rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.comparisonSummary && (
                      <p className="mt-2 pt-2 border-t border-black/10 dark:border-white/10 text-xs text-[#4A4945] dark:text-neutral-300">
                        {msg.comparisonSummary}
                      </p>
                    )}
                  </div>

                  {/* Product Cards inside Chat */}
                  {matchedProducts.length > 0 && (
                    <div className="w-full space-y-2 pt-1">
                      {matchedProducts.map((product) => {
                        const effective = getEffectivePrice(product.price, product.salePrice);
                        const hasSale =
                          typeof product.salePrice === 'number' &&
                          product.salePrice > 0 &&
                          product.salePrice < product.price;
                        return (
                          <div
                            key={product.id}
                            className="flex gap-3 p-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900"
                          >
                            <Link
                              to={`/products/${product.slug}`}
                              onClick={() => setOpen(false)}
                              className="w-16 h-16 rounded-lg overflow-hidden bg-[#ECEAE4] dark:bg-neutral-800 shrink-0"
                            >
                              <SafeImage
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </Link>
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <Link
                                    to={`/products/${product.slug}`}
                                    onClick={() => setOpen(false)}
                                    className="text-xs font-semibold hover:underline truncate"
                                  >
                                    {product.name}
                                  </Link>
                                  <div className="text-right shrink-0">
                                    <span className="font-mono-tabular text-xs font-medium block">
                                      {formatPrice(effective, settings.currencySymbol)}
                                    </span>
                                    {hasSale && (
                                      <span className="font-mono-tabular text-[10px] line-through text-[#6B6A66] block">
                                        {formatPrice(product.price, settings.currencySymbol)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <p className="text-[11px] text-[#6B6A66] dark:text-neutral-400">
                                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'} ·{' '}
                                  {product.categoryName}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 mt-1.5">
                                <Link
                                  to={`/products/${product.slug}`}
                                  onClick={() => setOpen(false)}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md border border-black/15 dark:border-white/15 hover:border-[#141413] dark:hover:border-white transition-colors"
                                >
                                  View Product
                                  <ArrowUpRight className="w-3 h-3" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => addToCart(product.id, 1)}
                                  disabled={product.stock <= 0}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] hover:bg-[#9A6B38] transition-colors disabled:opacity-40"
                                >
                                  <ShoppingBag className="w-3 h-3" />
                                  Add to Bag
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Quick Follow-up Suggestions */}
                  {!isUser && msg.suggestedQueries && msg.suggestedQueries.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.suggestedQueries.map((sq) => (
                        <button
                          key={sq}
                          type="button"
                          onClick={() => sendMessage(sq)}
                          className="text-[11px] px-2.5 py-1 rounded-md border border-black/10 dark:border-white/10 bg-white/70 dark:bg-neutral-900/70 hover:border-[#9A6B38] transition-colors text-left"
                        >
                          {sq}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start">
                <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 text-xs text-[#6B6A66] dark:text-neutral-400 flex items-center gap-2">
                  <span>Searching catalog</span>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="w-1 h-1 rounded-full bg-current animate-bounce" />
                    <span className="w-1 h-1 rounded-full bg-current animate-bounce [animation-delay:120ms]" />
                    <span className="w-1 h-1 rounded-full bg-current animate-bounce [animation-delay:240ms]" />
                  </span>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-black/10 dark:border-white/10 bg-white/80 dark:bg-neutral-900/80 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about watches, perfumes under Rs. 5,000..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#F8F7F4] dark:bg-neutral-950 text-sm focus:outline-none focus:border-[#9A6B38]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-[#141413] dark:bg-[#F8F7F4] text-[#F8F7F4] dark:text-[#141413] flex items-center justify-center hover:bg-[#9A6B38] dark:hover:bg-[#C69760] transition-colors disabled:opacity-40 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
};
