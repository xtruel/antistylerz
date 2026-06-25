import React, { useState } from 'react';
import { BookOpen, ArrowLeft, ArrowRight, X, Sparkles, Disc } from 'lucide-react';

interface PageData {
  pageNum: number;
  image: string;
  title: string;
  titleJp: string;
  description: string;
  descriptionJp: string;
  stickerText?: string;
  stickerColor?: string;
}

interface ZineReaderProps {
  zineTitle: string;
  zineTitleJp: string;
  author: string;
  onClose: () => void;
  langMode: 'both' | 'en' | 'jp';
}

export default function ZineReader({
  zineTitle,
  zineTitleJp,
  author,
  onClose,
  langMode
}: ZineReaderProps) {
  const [currentPage, setCurrentPage] = useState(0);

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const pages: PageData[] = [
    {
      pageNum: 1,
      image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
      title: 'COVER: ANTI-STYLE VOL. 4',
      titleJp: '表紙: アンチスタイル Vol. 4',
      description: 'Zine publication documenting raw, unfiltered handstyles and midnight subway missions across Tokyo.',
      descriptionJp: '東京中の生のハンドスタイルと深夜の地下鉄ミッションを記録した自主制作ファンジン。',
      stickerText: '100% RAW',
      stickerColor: 'bg-acidgreen text-black'
    },
    {
      pageNum: 2,
      image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      title: 'PAGE 2: SUBWAY VENT SHAFT RUNS',
      titleJp: 'ページ2: 地下鉄通気口ラン',
      description: 'Quick throwups done under high pressure and zero visibility. The pure speed of anti-style.',
      descriptionJp: '高圧スプレーと視界ゼロの極限状態で描かれたクイックなスローアップ。アンチスタイルの圧倒的なスピード。',
      stickerText: 'MIDNIGHT RUN',
      stickerColor: 'bg-fluoorange text-black'
    },
    {
      pageNum: 3,
      image: 'https://images.unsplash.com/photo-1544006659-f0b21f04cb1d?auto=format&fit=crop&w=800&q=80',
      title: 'PAGE 3: ROOFTOP DANGER SECTORS',
      titleJp: 'ページ3: 屋上の危険セクター',
      description: 'Reaching higher heights to scream loud in silence. Overlapping tags from local crews.',
      descriptionJp: '静寂の中で大声を上げるために、より高い場所へ。地元クルーたちによる重なり合うタグ。',
      stickerText: 'STREET HERO',
      stickerColor: 'bg-neonmagenta text-white'
    },
    {
      pageNum: 4,
      image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
      title: 'PAGE 4: BACK ALLEY STENCILS',
      titleJp: 'ページ4: 裏路地のステンシル',
      description: 'Photocopied graphics pasted on rusted shutter steel. Re-claiming the gray urban landscape.',
      descriptionJp: '錆びたシャッター鉄板に貼られたコピーグラフィック。灰色の都市景観を奪い返す。',
      stickerText: 'PHOTOCOPY',
      stickerColor: 'bg-white text-black'
    },
    {
      pageNum: 5,
      image: 'https://images.unsplash.com/photo-1572945281861-d7b1cf0335e2?auto=format&fit=crop&w=800&q=80',
      title: 'BACK COVER: NO PERMIT NEEDED',
      titleJp: '裏表紙: 許可は一切不要',
      description: 'The street is an open diary. Keep writing, keep sharing. Support local underground print.',
      descriptionJp: 'ストリートは開かれた日記帳だ。描き続け、共有し続けよう。地元の地下印刷を支援しよう。',
      stickerText: 'NDS CREW 2026',
      stickerColor: 'bg-black text-acidgreen'
    }
  ];

  const handleNext = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const activePage = pages[currentPage];

  return (
    <div id="zine-reader-modal" className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-md photocopy-texture">
      {/* Outer brutalist zine folder */}
      <div className="bg-neutral-900 border-4 border-black max-w-4xl w-full p-4 md:p-6 shadow-brutal-lg flex flex-col relative">
        
        {/* Zebra hazard line header */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-acidgreen via-black to-acidgreen bg-[length:30px_8px]"></div>

        {/* Zine Header */}
        <div className="flex justify-between items-center border-b-2 border-black pb-3 mt-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-acidgreen animate-bounce" />
            <div>
              <h3 className="font-graffiti-header text-lg md:text-xl text-white leading-none">
                {renderText(zineTitle, zineTitleJp)}
              </h3>
              <p className="text-[10px] font-mono text-neutral-400 mt-1">
                {renderText(`PUBLISHED BY ${author} / PHOTOCOPY DIVISION`, `${author} 自主制作・コピー本部門`)}
              </p>
            </div>
          </div>
          <button
            id="close-zine-reader-btn"
            onClick={onClose}
            className="bg-neutral-800 text-white border-2 border-black px-2.5 py-1 text-xs font-mono font-black shadow-brutal hover:bg-neutral-700 transition-colors"
          >
            [CLOSE_X]
          </button>
        </div>

        {/* Interactive Booklet Stage */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6 items-center">
          
          {/* Left: Interactive flip page image with photocopy overlay */}
          <div className="relative border-4 border-black bg-black aspect-[3/4] max-h-[420px] overflow-hidden shadow-brutal group">
            <img
              src={activePage.image}
              alt={activePage.title}
              className="w-full h-full object-cover zine-page-transition"
              key={currentPage} // triggers re-render animation
              referrerPolicy="no-referrer"
            />
            {/* Hard-edge photocopy contrast filter */}
            <div className="absolute inset-0 photocopy-texture opacity-35 mix-blend-overlay pointer-events-none"></div>
            
            {/* Dynamic stickers inside zine pages */}
            {activePage.stickerText && (
              <span className={`absolute top-3 left-3 border-2 border-black text-[9px] font-mono font-black uppercase px-2 py-0.5 shadow-brutal rotate-[-4deg] select-none ${activePage.stickerColor}`}>
                {activePage.stickerText}
              </span>
            )}

            {/* Vintage stamp */}
            <div className="absolute bottom-3 right-3 bg-black/80 text-[8px] font-mono text-neutral-500 px-1.5 py-0.5 border border-neutral-800 select-none">
              SECTOR_PAG_0{activePage.pageNum}
            </div>
          </div>

          {/* Right: Booklet Description/Handstyle typography */}
          <div className="space-y-4 font-mono">
            {/* Title */}
            <div className="bg-black/60 p-3 border-2 border-black shadow-brutal">
              <span className="text-[10px] text-acidgreen block font-bold mb-1">
                PAGE 0{activePage.pageNum} OF 0{pages.length}
              </span>
              <h4 className="text-sm md:text-base font-black text-white uppercase">
                {renderText(activePage.title, activePage.titleJp)}
              </h4>
            </div>

            {/* Description Paragraph */}
            <p className="text-neutral-300 text-xs md:text-sm leading-relaxed bg-neutral-950 p-4 border-l-4 border-neonmagenta">
              {renderText(activePage.description, activePage.descriptionJp)}
            </p>

            {/* Simulated stapled bound effect indicator */}
            <div className="bg-neutral-950 border border-neutral-800 p-2 text-[9px] text-neutral-500 flex justify-between items-center">
              <span>BOUND_STAPLE: STABLE</span>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-neutral-700"></div>
                <div className="w-1.5 h-1.5 bg-neutral-700"></div>
              </div>
            </div>

            {/* Navigation buttons inside booklets */}
            <div className="flex gap-3 pt-2">
              <button
                id="zine-prev-btn"
                disabled={currentPage === 0}
                onClick={handlePrev}
                className={`flex-1 py-2 text-xs font-black uppercase border-2 border-black shadow-brutal flex items-center justify-center gap-1 transition-all ${
                  currentPage === 0
                    ? 'bg-neutral-800 text-neutral-600 border-neutral-800 shadow-none cursor-not-allowed'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-white'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{renderText('BACK', '前へ')}</span>
              </button>

              <button
                id="zine-next-btn"
                disabled={currentPage === pages.length - 1}
                onClick={handleNext}
                className={`flex-1 py-2 text-xs font-black uppercase border-2 border-black shadow-brutal flex items-center justify-center gap-1 transition-all ${
                  currentPage === pages.length - 1
                    ? 'bg-neutral-800 text-neutral-600 border-neutral-800 shadow-none cursor-not-allowed'
                    : 'bg-acidgreen text-black hover:bg-acidgreen/90'
                }`}
              >
                <span>{renderText('FLIP PAGE', '次へ')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* Mini progress tracker at bottom */}
        <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500 border-t border-neutral-800 pt-3">
          <div className="flex gap-1">
            {pages.map((p, idx) => (
              <div
                key={p.pageNum}
                className={`w-4 h-1.5 border border-black ${
                  idx === currentPage ? 'bg-acidgreen' : 'bg-neutral-800'
                }`}
              ></div>
            ))}
          </div>
          <span className="flex items-center gap-1">
            <Disc className="w-3.5 h-3.5 animate-spin text-neutral-600" />
            SWIPE_INTERACTIVE_VOL4_v1
          </span>
        </div>

      </div>
    </div>
  );
}
