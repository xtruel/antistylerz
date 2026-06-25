import React, { useState } from 'react';
import { ShoppingCart, Tag, Sparkles, Check, Info, BookOpen } from 'lucide-react';
import { ShopItem, Category } from '../types';
import ZineReader from './ZineReader';

interface ShopSectionProps {
  shopItems: ShopItem[];
  onBuyItem: (itemId: string) => void;
  langMode: 'both' | 'en' | 'jp';
}

export default function ShopSection({
  shopItems,
  onBuyItem,
  langMode
}: ShopSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [purchaseModalItem, setPurchaseModalItem] = useState<ShopItem | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [activePreviewZine, setActivePreviewZine] = useState<ShopItem | null>(null);

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const filteredItems = shopItems.filter((item) => {
    return selectedCategory === 'ALL' || item.category === selectedCategory;
  });

  const handleFakePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setPurchaseSuccess(true);
    if (purchaseModalItem) {
      onBuyItem(purchaseModalItem.id);
    }
  };

  const getBadgeColor = (category: Category) => {
    switch (category) {
      case 'FANZINE':
        return 'bg-white text-black border-black';
      case 'IGNORANT STYLE':
        return 'bg-zinepaper text-black border-black';
      case 'STYLE':
        return 'bg-acidgreen text-black border-black';
      case 'BLACK BOOK':
        return 'bg-neonmagenta text-white border-black';
      default:
        return 'bg-fluoorange text-black border-black';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8">
      {/* Shop Header banner */}
      <div className="bg-neutral-900 border-4 border-black p-6 shadow-brutal relative overflow-hidden">
        {/* Zebra hazard lines */}
        <div className="absolute top-0 left-0 w-full h-2.5 bg-gradient-to-r from-fluoorange via-black to-fluoorange bg-[length:40px_10px]"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
          <div>
            <h2 className="font-graffiti-header text-3xl md:text-4xl text-fluoorange tracking-wider">
              {renderText('ANTISTYLERZ SHOP', 'ショップ・販売')}
            </h2>
            <p className="font-mono text-xs text-neutral-400 mt-1">
              {renderText(
                'DIRECTLY SUPPORT WRITERS. NO GALERISTS, NO MIDDLEMEN, 100% UNDERGROUND DISTRIBUTION.',
                'ライターを直接支援。画商なし、仲介手数料なし、100%アンダーグラウンド流通。'
              )}
            </p>
          </div>

          {/* Filtering buttons */}
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'STYLE', 'BLACK BOOK', 'IGNORANT STYLE', 'FANZINE'] as const).map((cat) => (
              <button
                key={cat}
                id={`shop-filter-${cat.replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 font-mono text-xs font-bold uppercase transition-all border-2 border-black ${
                  selectedCategory === cat
                    ? 'bg-fluoorange text-black shadow-brutal translate-x-[-1px] translate-y-[-1px]'
                    : 'bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700'
                }`}
              >
                {cat === 'ALL' ? renderText('ALL', 'すべて') : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-neutral-900 border-4 border-black p-4 shadow-brutal flex flex-col justify-between relative group"
          >
            {/* Sold out stamp overlay */}
            {item.isSoldOut && (
              <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -rotate-[15deg] z-20 bg-neonmagenta text-white border-4 border-black font-graffiti-header text-xl px-4 py-2 shadow-brutal select-none">
                {renderText('SOLD OUT', '売り切れ')}
              </div>
            )}

            <div>
              {/* Product Preview Picture */}
              <div className="relative border-2 border-black aspect-square overflow-hidden mb-4 bg-black">
                <img
                  src={item.previewUrl}
                  alt={item.title}
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                    item.isSoldOut ? 'opacity-30' : ''
                  }`}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 photocopy-texture pointer-events-none opacity-35 mix-blend-overlay"></div>
                
                {/* Original work or print copy badge */}
                <span className="absolute bottom-2 left-2 bg-black/85 text-white border border-neutral-700 text-[9px] font-mono font-bold px-1.5 py-0.5">
                  {item.original ? renderText('ORIGINAL PIECE', '一点物原画') : renderText('PRINT / COPY', '印刷・コピー本')}
                </span>
              </div>

              {/* Tag / Category Badge */}
              <span className={`inline-block border-2 text-[9px] font-mono font-black uppercase px-2 py-0.5 mb-2 ${getBadgeColor(item.category)}`}>
                {item.category}
              </span>

              {/* Title & Author */}
              <h3 className="font-mono text-sm md:text-base font-black text-white line-clamp-1">
                {renderText(item.title, item.titleJp)}
              </h3>
              
              <div className="flex items-center gap-2 mt-2 font-mono text-xs text-neutral-400">
                <div className="w-5 h-5 rounded-full overflow-hidden border border-black shrink-0 bg-neutral-800">
                  <img src={item.avatar} alt={item.writer} className="w-full h-full object-cover" />
                </div>
                <span>
                  By <strong className="text-acidgreen">{item.writer}</strong> {item.crew && `[${item.crew}]`}
                </span>
              </div>

              {/* Description */}
              <p className="font-mono text-[11px] text-neutral-400 mt-3 line-clamp-3 leading-relaxed">
                {renderText(item.description, item.descriptionJp)}
              </p>

              {/* If Fanzine, show Flip-book Preview trigger */}
              {item.category === 'FANZINE' && (
                <button
                  id={`preview-zine-btn-${item.id}`}
                  type="button"
                  onClick={() => setActivePreviewZine(item)}
                  className="mt-3 w-full bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[10px] font-black uppercase py-1.5 border-2 border-black shadow-brutal flex items-center justify-center gap-1.5 active:translate-y-0.5 active:shadow-none transition-all"
                >
                  <BookOpen className="w-3.5 h-3.5 text-acidgreen animate-pulse" />
                  <span>{renderText('PREVIEW FLIP-BOOK', '中身を立ち読み')}</span>
                </button>
              )}
            </div>

            {/* Price and Buy Row */}
            <div className="mt-5 pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
              <div className="font-mono">
                <span className="text-[10px] text-neutral-500 uppercase block leading-none">{renderText('PRICE', '価格')}</span>
                <span className="text-xl md:text-2xl font-black text-acidgreen">${item.price}</span>
              </div>

              <button
                id={`buy-btn-${item.id}`}
                disabled={item.isSoldOut}
                onClick={() => {
                  setPurchaseModalItem(item);
                  setPurchaseSuccess(false);
                }}
                className={`flex items-center gap-1 font-mono text-xs font-black px-4 py-2.5 border-2 border-black shadow-brutal transition-all ${
                  item.isSoldOut
                    ? 'bg-neutral-800 text-neutral-600 border-neutral-800 shadow-none cursor-not-allowed'
                    : 'bg-acidgreen text-black hover:bg-acidgreen/90 active:translate-x-0 active:translate-y-0 active:shadow-none hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                <span>{renderText('BUY', '購入')}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* SHOP PURCHASE MODAL (Showcase commented API connection points) */}
      {purchaseModalItem && (
        <div id="shop-purchase-dialog" className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 photocopy-texture backdrop-blur-sm">
          <div className="bg-neutral-900 border-4 border-black p-6 max-w-md w-full relative shadow-brutal-lg font-mono">
            
            {/* Close */}
            <button
              id="close-shop-dialog-btn"
              onClick={() => setPurchaseModalItem(null)}
              className="absolute top-4 right-4 text-xs bg-neutral-800 border-2 border-black hover:bg-neutral-700 text-white px-2 py-1 shadow-brutal"
            >
              [X]
            </button>

            {!purchaseSuccess ? (
              <form onSubmit={handleFakePurchase} className="space-y-4">
                <div className="flex items-center gap-2 text-fluoorange font-black uppercase text-sm border-b-2 border-black pb-2">
                  <Tag className="w-4 h-4" />
                  <span>{renderText('INITIATING PURCHASE', '購入手続き開始')}</span>
                </div>

                {/* Mini Item summary */}
                <div className="bg-neutral-950 p-3 border-2 border-black flex gap-3">
                  <div className="w-16 h-16 shrink-0 bg-black border border-neutral-700 overflow-hidden">
                    <img src={purchaseModalItem.previewUrl} alt={purchaseModalItem.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white leading-tight">
                      {renderText(purchaseModalItem.title, purchaseModalItem.titleJp)}
                    </h4>
                    <span className="text-[10px] text-neutral-400">By {purchaseModalItem.writer}</span>
                    <div className="text-sm font-bold text-acidgreen mt-1">${purchaseModalItem.price} USD</div>
                  </div>
                </div>

                {/* Shipping Form Input Details */}
                <div className="space-y-3">
                  <h5 className="text-[10px] text-neutral-400 uppercase tracking-widest border-b border-neutral-800 pb-1">
                    {renderText('DELIVERY COORDINATES', '配送先座標を入力')}
                  </h5>
                  
                  <div>
                    <label className="text-[10px] text-neutral-400 block mb-1">
                      {renderText('STREET TAG / NAME', '氏名 または コールサイン')}
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. MUD ONE"
                      className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-neutral-400 block mb-1">
                      {renderText('SHIPPING POSTAL ADDRESS', '送付先住所 (秘密厳守)')}
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="123 Concrete Alley, Sector 4, Tokyo"
                      className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen resize-none"
                    ></textarea>
                  </div>
                </div>

                {/* API comment box */}
                <div className="bg-black/80 p-3 border-l-2 border-neonmagenta text-[10px] leading-relaxed text-neutral-400 font-mono">
                  <div className="text-neutral-300 font-bold mb-1">💡 DEVELOPER_NOTE_API:</div>
                  <code>
                    // backend integration hook:<br />
                    // stripe.checkout.sessions.create(&#123;<br />
                    // &nbsp;&nbsp;line_items: [&#123;price_data: ..., quantity: 1&#125;],<br />
                    // &nbsp;&nbsp;metadata: &#123; writer_id: &apos;{purchaseModalItem.writerTag}&apos;, item_id: &apos;{purchaseModalItem.id}&apos; &#125;<br />
                    // &#125;);
                  </code>
                </div>

                {/* Submit purchase button */}
                <button
                  id="confirm-fake-purchase-btn"
                  type="submit"
                  className="w-full py-2.5 bg-acidgreen text-black font-black uppercase text-xs border-2 border-black shadow-brutal flex items-center justify-center gap-1 hover:bg-acidgreen/90"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{renderText('CONFIRM TEST PURCHASE', 'テスト購入を確認')}</span>
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-acidgreen text-black border-2 border-black flex items-center justify-center rounded-full mx-auto shadow-brutal">
                  <Check className="w-6 h-6 stroke-[3px]" />
                </div>
                
                <h3 className="font-graffiti-header text-xl text-acidgreen">
                  {renderText('STYLE TRANSMITTED', '取引成功 / 送信完了')}
                </h3>
                
                <p className="text-xs text-neutral-300 leading-relaxed px-2">
                  {renderText(
                    'Your order request was logged! (In a real system, the writer receives automated Slack/Telegram notification, Stripe captures funds, and zine starts shipping).',
                    '注文リクエストが記録されました！（本番環境では、ライターへのSlack/Telegram通知、Stripe決済、ファンジンの梱包発送フローが起動します）。'
                  )}
                </p>

                <div className="bg-black/60 p-2.5 text-[9px] border border-neutral-800 text-neutral-500 uppercase text-left">
                  ORDER_HASH: {Math.random().toString(36).substring(2, 10).toUpperCase()}<br />
                  DEST: CONCRETE_ALLEY_SECTOR_4
                </div>

                <button
                  id="close-success-dialog-btn"
                  onClick={() => setPurchaseModalItem(null)}
                  className="px-6 py-2 bg-neutral-800 border-2 border-black hover:bg-neutral-700 text-white font-mono text-xs shadow-brutal uppercase font-black"
                >
                  {renderText('BACK TO DISTRO', 'ディストロに戻る')}
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Render the Expandable Zine Flip-Book preview if active */}
      {activePreviewZine && (
        <ZineReader
          zineTitle={activePreviewZine.title}
          zineTitleJp={activePreviewZine.titleJp || activePreviewZine.title}
          author={activePreviewZine.writer}
          onClose={() => setActivePreviewZine(null)}
          langMode={langMode}
        />
      )}

    </div>
  );
}
