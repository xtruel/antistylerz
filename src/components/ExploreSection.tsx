import React, { useState } from 'react';
import { Search, MapPin, ZoomIn, Eye, Heart } from 'lucide-react';
import { Post, Category } from '../types';

interface ExploreSectionProps {
  posts: Post[];
  onSelectWriter: (writerTag: string) => void;
  langMode: 'both' | 'en' | 'jp';
  onLike: (postId: string) => void;
}

export default function ExploreSection({
  posts,
  onSelectWriter,
  langMode,
  onLike
}: ExploreSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [quickViewPost, setQuickViewPost] = useState<Post | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('#All');

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const categories: { id: Category | 'ALL'; en: string; jp: string; color: string }[] = [
    { id: 'ALL', en: 'ALL', jp: 'すべて', color: 'bg-white text-black' },
    { id: 'STYLE', en: 'STYLE / WILDSTYLE', jp: 'スタイル', color: 'bg-acidgreen text-black' },
    { id: 'BLACK BOOK', en: 'BLACK BOOK', jp: 'ブラックブック', color: 'bg-neonmagenta text-white' },
    { id: 'STREET', en: 'STREET / WALLS', jp: 'ストリート', color: 'bg-fluoorange text-black' },
    { id: 'IGNORANT STYLE', en: 'IGNORANT STYLE', jp: 'イグノラント', color: 'bg-zinepaper text-black' },
    { id: 'FANZINE', en: 'FANZINE', jp: 'ファンジン', color: 'bg-zinc-700 text-white' }
  ];

  // Filter posts based on search query, category, and active filter tag
  const filteredPosts = posts.filter((post) => {
    const matchesSearch = 
      post.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesCategory = selectedCategory === 'ALL' || post.category === selectedCategory;
    
    if (!matchesSearch || !matchesCategory) return false;

    if (activeFilter === '#All') return true;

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

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8">
      {/* Explore Filter Bar (persistent tag selector at top) */}
      <div id="explore-filter-bar-archive" className="bg-neutral-900 border-4 border-black p-4 flex flex-wrap items-center gap-2 shadow-brutal font-mono">
        <span className="text-neutral-300 text-xs font-black uppercase mr-2 flex items-center gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 bg-neonmagenta rounded-full pixel-blink"></span>
          {renderText('EXPLORE TAGS //', 'タグエクスプローラー //')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {['#All', '#Wildstyle', '#Ignorant', '#Street', '#Blackbook', '#Fanzine', '#TrainBombing'].map(filter => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                id={`explore-filter-${filter.substring(1).toLowerCase()}`}
                onClick={() => setActiveFilter(filter)}
                className={`px-2.5 py-1 text-[10px] font-black uppercase transition-all duration-100 border-2 border-black ${
                  isActive
                    ? 'bg-neonmagenta text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] translate-x-[-1px] translate-y-[-1px]'
                    : 'bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search and Categories Header */}
      <div className="bg-neutral-900 border-4 border-black p-6 shadow-brutal flex flex-col gap-6">
        <h2 className="font-graffiti-header text-3xl text-acidgreen tracking-wider">
          {renderText('EXPLORE ARCHIVE', '探検・アーカイブ')}
        </h2>
        
        {/* Search input bar */}
        <div className="relative border-4 border-black bg-black">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            id="explore-search-input"
            type="text"
            placeholder={renderText('SEARCH WRITER, TAG, CITY, CREW...', 'ライター、タグ、都市、クルーを検索...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-950 text-white font-mono text-sm pl-10 pr-4 py-3 focus:outline-none focus:bg-neutral-900 focus:text-acidgreen placeholder-neutral-500"
          />
        </div>

        {/* Category filtering tags */}
        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat-filter-${cat.id.replace(/\s+/g, '-')}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 font-mono text-xs font-bold uppercase transition-all duration-100 border-2 border-black ${
                  isActive
                    ? `${cat.color} shadow-brutal translate-x-[-2px] translate-y-[-2px]`
                    : 'bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700'
                }`}
              >
                {renderText(cat.en, cat.jp)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of pieces */}
      {filteredPosts.length === 0 ? (
        <div className="bg-neutral-900 border-4 border-black p-12 text-center shadow-brutal">
          <p className="font-mono text-neutral-400 text-sm">
            {renderText('NO ARCHIVES MATCHING YOUR RUN. TRY A DIFFERENT SIGNATURE.', 'アーカイブが見つかりません。別のタグをお試しください。')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-neutral-900 border-4 border-black p-4 shadow-brutal relative flex flex-col justify-between group overflow-hidden"
              onMouseEnter={() => setHoveredId(post.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Photo Area with overlay indicator on hover */}
              <div className="relative border-2 border-black bg-black aspect-square overflow-hidden mb-4">
                <img
                  src={post.imageUrl}
                  alt={post.author}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                {/* Overlay details that show up on hover */}
                <div className={`absolute inset-0 bg-black/80 transition-opacity duration-200 flex flex-col justify-between p-4 ${
                  hoveredId === post.id ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}>
                  <div className="flex justify-between items-start">
                    <span className="font-graffiti-header text-lg text-acidgreen tracking-wider">{post.author}</span>
                    <span className="bg-fluoorange text-black text-[9px] font-mono px-1 py-0.5 border border-black uppercase font-bold">
                      {renderText(post.category)}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-300 line-clamp-3 font-mono">
                    {renderText(post.content, post.contentJp)}
                  </p>

                  <div className="flex gap-2">
                    <button
                      id={`quick-view-btn-${post.id}`}
                      onClick={() => setQuickViewPost(post)}
                      className="flex-1 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[10px] font-black uppercase tracking-widest border border-neutral-600 flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {renderText('QUICK VIEW', 'クイック表示')}
                    </button>
                    <button
                      id={`explore-like-btn-${post.id}`}
                      onClick={() => onLike(post.id)}
                      className={`px-3 py-1.5 border border-black text-white font-mono text-xs ${
                        post.isLiked ? 'bg-neonmagenta' : 'bg-neutral-900 hover:bg-neutral-800'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>

                <div className="absolute inset-0 photocopy-texture pointer-events-none opacity-30 mix-blend-overlay"></div>
              </div>

              {/* Card Footer detail visible always */}
              <div className="space-y-2 font-mono">
                <div className="flex justify-between items-center">
                  <span
                    className="font-bold text-white hover:text-acidgreen cursor-pointer text-sm"
                    onClick={() => onSelectWriter(post.authorTag)}
                  >
                    {post.author}
                  </span>
                  <span className="text-[10px] text-neutral-500">{post.timestamp}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-neutral-400">
                  <span className="flex items-center gap-1 text-acidgreen text-[11px]">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {renderText(post.city, post.cityJp)}
                  </span>
                  <span className="text-xs font-bold text-neutral-300">⚡ {post.likes} LIKES</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QUICK VIEW OVERLAY DIALOG */}
      {quickViewPost && (
        <div id="quickview-overlay" className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto photocopy-texture backdrop-blur-sm">
          <div className="bg-neutral-900 border-4 border-black p-5 md:p-6 max-w-2xl w-full relative shadow-brutal-lg">
            {/* Header info */}
            <div className="flex justify-between items-start mb-4 pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <span 
                  className="font-graffiti-header text-2xl text-white tracking-widest cursor-pointer hover:text-acidgreen"
                  onClick={() => {
                    onSelectWriter(quickViewPost.authorTag);
                    setQuickViewPost(null);
                  }}
                >
                  {quickViewPost.author}
                </span>
                {quickViewPost.crew && (
                  <span className="text-xs font-mono bg-neutral-800 text-neutral-400 border border-neutral-700 px-1 py-0.5">
                    {quickViewPost.crew}
                  </span>
                )}
              </div>
              <button
                id="close-quickview-btn"
                onClick={() => setQuickViewPost(null)}
                className="font-mono text-sm bg-neutral-800 border-2 border-black hover:bg-neutral-700 text-white px-2 py-1 shadow-brutal"
              >
                [X]
              </button>
            </div>

            {/* Photo frame */}
            <div className="border-4 border-black bg-black overflow-hidden relative mb-4">
              <img
                src={quickViewPost.imageUrl}
                alt={quickViewPost.author}
                className="w-full max-h-[400px] object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 photocopy-texture pointer-events-none opacity-30 mix-blend-overlay"></div>
            </div>

            {/* Info and Tags */}
            <div className="space-y-3 font-mono text-xs md:text-sm text-neutral-200">
              <div className="flex justify-between text-xs text-neutral-400">
                <span className="flex items-center gap-1 text-acidgreen">
                  <MapPin className="w-3 h-3" />
                  {renderText(quickViewPost.city, quickViewPost.cityJp)}
                </span>
                <span>{quickViewPost.timestamp}</span>
              </div>
              <p className="bg-neutral-955 p-3 border-l-4 border-fluoorange leading-relaxed">
                {renderText(quickViewPost.content, quickViewPost.contentJp)}
              </p>
              <div className="flex flex-wrap gap-2 text-fluoorange">
                {quickViewPost.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              {/* Action buttons in Modal */}
              <div className="flex gap-3 pt-3 border-t border-neutral-800">
                <button
                  id={`quickview-like-btn-${quickViewPost.id}`}
                  onClick={() => onLike(quickViewPost.id)}
                  className={`flex-1 py-2 font-bold uppercase transition-all border-2 border-black shadow-brutal flex items-center justify-center gap-2 ${
                    quickViewPost.isLiked ? 'bg-neonmagenta text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${quickViewPost.isLiked ? 'fill-current' : ''}`} />
                  <span>{quickViewPost.likes} {renderText('LIKES', 'いいね')}</span>
                </button>
                <button
                  id="quickview-profile-btn"
                  onClick={() => {
                    onSelectWriter(quickViewPost.authorTag);
                    setQuickViewPost(null);
                  }}
                  className="flex-1 py-2 bg-acidgreen text-black font-black uppercase tracking-widest border-2 border-black shadow-brutal flex items-center justify-center gap-1 hover:bg-acidgreen/90"
                >
                  {renderText('VIEW WRITER PROFILE', 'プロフィールを見る')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
