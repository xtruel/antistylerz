import React, { useState } from 'react';
import { Heart, MessageSquare, MapPin, Users, Send, Disc, Zap, BookOpen, Bookmark, BookMarked } from 'lucide-react';
import { Post, Category } from '../types';
import ZineReader from './ZineReader';

interface FeedSectionProps {
  posts: Post[];
  onLike: (postId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onSelectWriter: (writerTag: string) => void;
  langMode: 'both' | 'en' | 'jp';
  currentUserTag: string;
  savedPostIds: string[];
  onToggleSave: (postId: string) => void;
  feedCrewFilter?: string | null;
  onClearCrewFilter?: () => void;
}

export default function FeedSection({
  posts,
  onLike,
  onAddComment,
  onSelectWriter,
  langMode,
  currentUserTag,
  savedPostIds,
  onToggleSave,
  feedCrewFilter,
  onClearCrewFilter
}: FeedSectionProps) {
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [activeZine, setActiveZine] = useState<Post | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('#All');

  const filteredPosts = activeFilter === '#All' ? posts : posts.filter(post => {
    const contentUpper = (post.content || '').toUpperCase() + (post.contentJp || '').toUpperCase();
    const categoryUpper = (post.category || '').toUpperCase();
    const tagsUpper = (post.tags || []).map(t => t.toUpperCase());
    
    if (activeFilter === '#Wildstyle') {
      return categoryUpper === 'STYLE' || tagsUpper.some(t => t.includes('WILDSTYLE')) || contentUpper.includes('WILDSTYLE');
    }
    if (activeFilter === '#Ignorant') {
      return categoryUpper === 'IGNORANT STYLE' || tagsUpper.some(t => t.includes('IGNORANT')) || contentUpper.includes('IGNORANT');
    }
    if (activeFilter === '#Street') {
      return categoryUpper === 'STREET' || tagsUpper.some(t => t.includes('STREET')) || contentUpper.includes('STREET');
    }
    if (activeFilter === '#Blackbook') {
      return categoryUpper === 'BLACK BOOK' || tagsUpper.some(t => t.includes('BLACK')) || contentUpper.includes('BLACKBOOK');
    }
    if (activeFilter === '#Fanzine') {
      return categoryUpper === 'FANZINE' || tagsUpper.some(t => t.includes('FANZINE') || t.includes('ZINE')) || contentUpper.includes('ZINE');
    }
    if (activeFilter === '#TrainBombing') {
      return tagsUpper.some(t => t.includes('TRAIN') || t.includes('BOMBING')) || contentUpper.includes('TRAIN') || contentUpper.includes('BOMBING');
    }
    return true;
  });

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const handleCommentSubmit = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    onAddComment(postId, text);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const getCategoryStyle = (category: Category) => {
    switch (category) {
      case 'STYLE':
        return { bg: 'bg-acidgreen', text: 'text-black', shadow: 'shadow-acid', labelJp: 'スタイル' };
      case 'BLACK BOOK':
        return { bg: 'bg-neonmagenta', text: 'text-white', shadow: 'shadow-magenta', labelJp: 'ブラックブック' };
      case 'STREET':
        return { bg: 'bg-fluoorange', text: 'text-black', shadow: 'shadow-fluo', labelJp: 'ストリート' };
      case 'IGNORANT STYLE':
        return { bg: 'bg-zinepaper', text: 'text-black', shadow: 'border-white border-2 shadow-[4px_4px_0px_0px_#FFFFFF]', labelJp: 'イグノラント' };
      case 'FANZINE':
        return { bg: 'bg-white', text: 'text-black', shadow: 'shadow-brutal', labelJp: 'ファンジン' };
      default:
        return { bg: 'bg-neutral-700', text: 'text-white', shadow: 'shadow-brutal', labelJp: 'その他' };
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Left 2 Columns: Feed */}
      <div className="lg:col-span-2 space-y-6">
        {/* Explore Filter Bar */}
        <div id="explore-filter-bar-feed" className="bg-neutral-900 border-4 border-black p-4 flex flex-wrap items-center gap-2 shadow-brutal font-mono">
          <span className="text-neutral-300 text-xs font-black uppercase mr-2 flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 bg-acidgreen rounded-full pixel-blink"></span>
            {renderText('FILTER FEED //', 'フィードフィルター //')}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {['#All', '#Wildstyle', '#Ignorant', '#Street', '#Blackbook', '#Fanzine', '#TrainBombing'].map(filter => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  id={`feed-filter-${filter.substring(1).toLowerCase()}`}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-2.5 py-1 text-[10px] font-black uppercase transition-all duration-100 border-2 border-black ${
                    isActive
                      ? 'bg-acidgreen text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] translate-x-[-1px] translate-y-[-1px]'
                      : 'bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {feedCrewFilter && (
          <div className="bg-neutral-950 border-4 border-acidgreen p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 font-mono text-xs text-acidgreen">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-acidgreen rounded-full pixel-blink"></span>
              <span className="font-extrabold uppercase tracking-widest">
                {renderText(`ACTIVE FILTER // CREW: [${feedCrewFilter}]`, `フィルター適用中 // クルー: [${feedCrewFilter}]`)}
              </span>
            </div>
            <button
              id="clear-crew-filter-btn"
              onClick={onClearCrewFilter}
              className="bg-acidgreen text-black px-3 py-1 font-black border-2 border-black hover:bg-white hover:text-black hover:scale-105 transition-all text-xs uppercase"
            >
              {renderText('SHOW ALL PIECES', 'すべて表示')}
            </button>
          </div>
        )}

        {filteredPosts.length === 0 ? (
          <div className="bg-neutral-900 border-4 border-black p-12 text-center shadow-brutal font-mono">
            <p className="text-neutral-400 text-sm">
              {renderText('NO COMPATIBLE POSTS FOUND FOR THE ACTIVE FILTER.', '選択したフィルターに一致する投稿は見つかりませんでした。')}
            </p>
            <button
              onClick={() => setActiveFilter('#All')}
              className="mt-4 bg-acidgreen text-black border-2 border-black font-black text-xs px-4 py-2 uppercase shadow-brutal hover:bg-white"
            >
              {renderText('CLEAR FILTER', 'フィルター解除')}
            </button>
          </div>
        ) : (
          filteredPosts.map((post) => {
            const catStyle = getCategoryStyle(post.category);
            return (
            <article
              key={post.id}
              className={`bg-neutral-900 border-4 border-black p-4 md:p-6 shadow-brutal transition-transform hover:scale-[1.005] duration-150`}
            >
              {/* Writer Header */}
              <div className="flex justify-between items-start mb-4 pb-4 border-b border-neutral-800">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 border-2 border-black bg-neutral-800 cursor-pointer overflow-hidden shadow-brutal hover:scale-105 transition-transform"
                    onClick={() => onSelectWriter(post.authorTag)}
                  >
                    <img src={post.avatar} alt={post.author} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span 
                        className="font-graffiti-header text-xl text-white tracking-wider cursor-pointer hover:text-acidgreen"
                        onClick={() => onSelectWriter(post.authorTag)}
                      >
                        {post.author}
                      </span>
                      {post.crew && (
                        <span className="text-[10px] font-mono bg-neutral-800 text-neutral-400 border border-neutral-700 px-1.5 py-0.5 uppercase">
                          [{post.crew}]
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono text-neutral-400 mt-1">
                      <span className="flex items-center gap-1 text-acidgreen">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {renderText(post.city, post.cityJp)}
                      </span>
                      <span>●</span>
                      <span>{post.timestamp}</span>
                    </div>
                  </div>
                </div>

                {/* Category Badge */}
                <div className={`px-2 py-1 font-mono text-[10px] font-black uppercase ${catStyle.bg} ${catStyle.text} border-2 border-black ${catStyle.shadow}`}>
                  {renderText(post.category, catStyle.labelJp)}
                </div>
              </div>

              {/* Description Content */}
              <div className="mb-4 text-sm md:text-base text-neutral-200 space-y-2 leading-relaxed font-mono">
                <p>{renderText(post.content, post.contentJp)}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {post.tags.map((tag) => (
                    <span 
                      key={tag} 
                      className="text-xs font-mono text-fluoorange hover:text-acidgreen cursor-pointer transition-colors"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Main Artwork Image Container with Sticker / Polaroid Frame feeling */}
              <div className="relative border-4 border-black bg-black overflow-hidden group shadow-brutal-lg mb-6">
                <img 
                  src={post.imageUrl} 
                  alt={`${post.author} - ${post.category}`} 
                  className="w-full max-h-[500px] object-cover glitch-image-hover"
                  referrerPolicy="no-referrer"
                />
                
                {post.drawnTagUrl && (
                  <img
                    src={post.drawnTagUrl}
                    alt="Digital Tag"
                    className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none"
                  />
                )}
                
                {/* Visual marker inside photo: stamp-style overlay */}
                <div className="absolute bottom-2 right-2 bg-black/80 text-[9px] font-mono text-neutral-400 px-2 py-1 border border-neutral-700 uppercase tracking-widest pointer-events-none">
                  RAW RECORD // CAM_ID_{post.id}
                </div>
                
                {/* Photocopy texture filter */}
                <div className="absolute inset-0 photocopy-texture pointer-events-none opacity-40 mix-blend-overlay"></div>
              </div>

              {/* If Fanzine, show the interactive flip-book prompt */}
              {post.category === 'FANZINE' && (
                <div className="mb-6 bg-black border-2 border-dashed border-acidgreen p-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-brutal">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-acidgreen animate-pulse" />
                    <div>
                      <span className="text-xs font-black text-white block uppercase tracking-wider">
                        {renderText('INTERACTIVE FLIP-BOOK AVAILABLE', 'インタラクティブ・ファンジン対応')}
                      </span>
                      <span className="text-[10px] text-neutral-400 block font-mono">
                        {renderText('SWIPE-THROUGH STENCILS & FLIP-BOOK PAGES', 'スワイプ式のステンシル・コピー本を閲覧')}
                      </span>
                    </div>
                  </div>
                  <button
                    id={`open-zine-btn-${post.id}`}
                    type="button"
                    onClick={() => setActiveZine(post)}
                    className="w-full sm:w-auto bg-acidgreen text-black font-mono font-black text-xs uppercase px-4 py-2 border-2 border-black shadow-brutal hover:bg-acidgreen/90 transition-all cursor-pointer active:translate-y-0.5"
                  >
                    {renderText('OPEN ZINE [FLIP]', 'ZINEを開く [FLIP]')}
                  </button>
                </div>
              )}

              {/* Actions Row (Likes / Comments / Save Bookmarks counters) */}
              <div className="flex flex-wrap gap-4 mb-4 pb-4 border-b border-neutral-800">
                <button
                  id={`like-btn-${post.id}`}
                  onClick={() => onLike(post.id)}
                  className={`flex items-center gap-2 font-mono font-bold text-sm px-3 py-1.5 border-2 border-black shadow-brutal transition-all ${
                    post.isLiked 
                      ? 'bg-neonmagenta text-white translate-y-[1px]' 
                      : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                  }`}
                >
                  <Heart className={`w-4.5 h-4.5 ${post.isLiked ? 'fill-white' : ''}`} />
                  <span>{post.likes}</span>
                </button>

                <div className="flex items-center gap-2 font-mono text-sm px-3 py-1.5 bg-neutral-800 border-2 border-black text-neutral-300 shadow-brutal">
                  <MessageSquare className="w-4.5 h-4.5" />
                  <span>{post.comments.length}</span>
                </div>

                {/* Save to Blackbook Local Bookmark Button */}
                <button
                  id={`save-blackbook-btn-${post.id}`}
                  onClick={() => onToggleSave(post.id)}
                  className={`flex items-center gap-2 font-mono font-bold text-xs px-3 py-1.5 border-2 border-black shadow-brutal transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                    savedPostIds.includes(post.id)
                      ? 'bg-acidgreen text-black font-extrabold'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {savedPostIds.includes(post.id) ? (
                    <>
                      <BookMarked className="w-4 h-4 text-black shrink-0" />
                      <span>{renderText('SAVED', '保存済み')}</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4 text-acidgreen shrink-0" />
                      <span>{renderText('SAVE TO BLACKBOOK', 'ブラックブックに保存')}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Comments Section */}
              <div className="space-y-3 mb-4">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="bg-neutral-950 p-2.5 border-l-2 border-acidgreen flex gap-2">
                    <div 
                      className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-black cursor-pointer bg-neutral-800"
                      onClick={() => onSelectWriter(comment.writerTag)}
                    >
                      <img src={comment.avatar} alt={comment.writer} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-xs font-mono">
                      <div className="flex items-center gap-1.5">
                        <span 
                          className="font-bold text-acidgreen cursor-pointer hover:underline"
                          onClick={() => onSelectWriter(comment.writerTag)}
                        >
                          {comment.writer}
                        </span>
                        <span className="text-neutral-500 text-[9px]">{comment.timestamp}</span>
                      </div>
                      <p className="text-neutral-300 mt-1">{renderText(comment.text, comment.textJp)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={(e) => handleCommentSubmit(post.id, e)} className="flex gap-2">
                <input
                  type="text"
                  placeholder={renderText('ADD A COMMENT WITH YOUR TAG...', 'タグでコメントを追加...')}
                  value={commentInputs[post.id] || ''}
                  onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  className="flex-1 bg-neutral-950 text-white font-mono text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                />
                <button
                  type="submit"
                  className="bg-acidgreen text-black border-2 border-black shadow-brutal px-3 py-1.5 flex items-center justify-center hover:bg-acidgreen/90"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </article>
          );
        }))}
      </div>

      {/* Right Column: Sidebar (Aesthetic Info, Zine promo, Manifesto) */}
      <div className="space-y-8">
        {/* Anti-Style Manifesto */}
        <section className="bg-neutral-900 border-4 border-black p-6 shadow-brutal relative overflow-hidden">
          {/* Gritty background strip */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-acidgreen/10 rounded-full blur-xl pointer-events-none"></div>
          
          <h2 className="font-graffiti-header text-2xl text-acidgreen mb-3 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            {renderText('MANIFESTO', '宣言')}
          </h2>
          <div className="font-mono text-xs text-neutral-300 space-y-4 leading-relaxed">
            <p>
              {renderText(
                'ANTISTYLERZ celebrates "ignorant style" / anti-style. We reject the corporate clean visual sanitization. We find beauty in high pressure spray paint, rough concrete walls, photocopied fanzines, and broken guidelines.',
                'ANTISTYLERZは「イグノラント・スタイル」と「アンチスタイル」を讃えます。私たちは企業のクリーンで衛生的なビジュアルを拒絶します。高圧スプレー、粗いコンクリート、コピー機のファンジン、そして壊れたガイドラインに美を見出します。'
              )}
            </p>
            <div className="border-t border-neutral-800 pt-3">
              <span className="text-fluoorange font-bold">{renderText('NO PERMISSION REQUIRED.', '許可は一切不要。')}</span>
            </div>
          </div>
        </section>

        {/* Dynamic App Stats (Floppy / Vintage disk design) */}
        <section className="bg-neutral-900 border-4 border-black p-5 shadow-brutal font-mono text-xs relative">
          <div className="flex justify-between items-center bg-black p-2 border border-neutral-800 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-fluoorange rounded-full pixel-blink"></span>
              <span className="text-[10px] text-neutral-400 uppercase tracking-widest">STATION_ONLINE_AISTUDIO</span>
            </div>
            <span className="text-[10px] text-acidgreen">100% RAW</span>
          </div>

          <h3 className="text-white font-black text-sm mb-3 uppercase tracking-wider">
            {renderText('NETWORK METRICS', 'ネットワーク統計')}
          </h3>
          <ul className="space-y-2 text-neutral-400">
            <li className="flex justify-between">
              <span>{renderText('ACTIVE WRITERS', 'アクティブライター')}:</span>
              <span className="text-white font-bold">1,824</span>
            </li>
            <li className="flex justify-between">
              <span>{renderText('ZINES PRINTED', '印刷されたファンジン')}:</span>
              <span className="text-white font-bold">12,492 COPIES</span>
            </li>
            <li className="flex justify-between">
              <span>{renderText('STREET PIECES LOGGED', '記録されたストリート作品')}:</span>
              <span className="text-acidgreen font-bold">5,910</span>
            </li>
            <li className="flex justify-between">
              <span>{renderText('ANTI-STYLE SUBMISSIONS', 'アンチスタイル投稿')}:</span>
              <span className="text-neonmagenta font-bold">92%</span>
            </li>
          </ul>

          <div className="mt-4 pt-3 border-t border-neutral-800 text-[10px] text-neutral-500">
            SYSTEM ENGINE STABLE // SECTOR_TOK_PAR_BER
          </div>
        </section>

        {/* "STICKER SHEET" aesthetic panel */}
        <section className="bg-neutral-900 border-4 border-black p-4 shadow-brutal text-center relative overflow-hidden">
          <h3 className="font-mono text-xs text-neutral-500 uppercase tracking-widest mb-3">
            {renderText('STICKER BOMB', 'ステッカーボム')}
          </h3>
          <div className="flex flex-wrap justify-center gap-3 py-2">
            <span className="bg-acidgreen text-black font-mono font-black text-[10px] uppercase px-2 py-1 rotate-[-3deg] border border-black shadow-brutal select-none">
              NDS CREW // 東京
            </span>
            <span className="bg-neonmagenta text-white font-graffiti-header text-sm px-2 py-0.5 rotate-[5deg] border border-black shadow-brutal select-none">
              FUZI UV TPK
            </span>
            <span className="bg-fluoorange text-black font-mono font-bold text-xs px-2 py-1 rotate-[-2deg] border border-black shadow-brutal select-none">
              100% IGNORANT
            </span>
            <span className="bg-white text-black font-mono text-[9px] px-2 py-0.5 rotate-[4deg] border border-black shadow-brutal select-none">
              FANZINE // 2026
            </span>
            <span className="bg-zinc-800 text-acidgreen font-mono text-xs px-2 py-1 rotate-[-6deg] border border-black shadow-brutal select-none">
              WILDSTYLE!!!
            </span>
          </div>
        </section>
      </div>

      {/* Render the Expandable Zine Flip-Book view if active */}
      {activeZine && (
        <ZineReader
          zineTitle={activeZine.content}
          zineTitleJp={activeZine.contentJp || activeZine.content}
          author={activeZine.author}
          onClose={() => setActiveZine(null)}
          langMode={langMode}
        />
      )}
    </div>
  );
}
