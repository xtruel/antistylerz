import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FeedSection from './components/FeedSection';
import ExploreSection from './components/ExploreSection';
import ShopSection from './components/ShopSection';
import ProfileSection from './components/ProfileSection';
import UploadSection from './components/UploadSection';
import LoginSection from './components/LoginSection';
import StreetMap from './components/StreetMap';
import BlackbookSection from './components/BlackbookSection';
import ActivityLog from './components/ActivityLog';
import { MOCK_POSTS, MOCK_SHOP_ITEMS, CURRENT_WRITER, MOCK_WRITERS } from './mockData';
import { Post, ShopItem, WriterProfile, Category } from './types';
import { Disc, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('feed');
  const [langMode, setLangMode] = useState<'both' | 'en' | 'jp'>('both');
  const [isNightVision, setIsNightVision] = useState(false);
  
  // Local persistence states
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [shopItems, setShopItems] = useState<ShopItem[]>(MOCK_SHOP_ITEMS);
  const [currentUser, setCurrentUser] = useState<WriterProfile | null>(CURRENT_WRITER);
  const [selectedWriter, setSelectedWriter] = useState<WriterProfile | null>(null);

  // 'Save to Blackbook' bookmark state
  const [savedPostIds, setSavedPostIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('antistylerz_blackbook');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // 'Crew connections' filter state for feed
  const [feedCrewFilter, setFeedCrewFilter] = useState<string | null>(null);

  // Toggle saving to local Blackbook bookmarks
  const handleToggleSavePost = (postId: string) => {
    setSavedPostIds((prev) => {
      const exists = prev.includes(postId);
      const next = exists ? prev.filter((id) => id !== postId) : [...prev, postId];
      localStorage.setItem('antistylerz_blackbook', JSON.stringify(next));
      return next;
    });
  };

  // Auto-scroll to top when tab changes for fluid experience
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  // 1. Toggle Likes (interactive!)
  const handleLike = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          const isLiked = !post.isLiked;
          return {
            ...post,
            isLiked,
            likes: isLiked ? post.likes + 1 : post.likes - 1
          };
        }
        return post;
      })
    );
  };

  // 2. Add Comments (interactive!)
  const handleAddComment = (postId: string, commentText: string) => {
    if (!currentUser) {
      setActiveTab('login');
      return;
    }

    const newComment = {
      id: `comment_${Date.now()}`,
      writer: currentUser.tag,
      writerTag: currentUser.tag,
      avatar: currentUser.avatar,
      text: commentText,
      timestamp: 'Just now'
    };

    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            commentsCount: post.commentsCount + 1,
            comments: [...post.comments, newComment]
          };
        }
        return post;
      })
    );
  };

  // 3. Simulated checkout buy handler
  const handleBuyItem = (itemId: string) => {
    setShopItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          return { ...item, isSoldOut: true };
        }
        return item;
      })
    );
  };

  // 4. Submit new post & optional shop listing
  const handleAddPost = (newPostData: {
    title: string;
    content: string;
    category: Category;
    imageUrl: string;
    drawnTagUrl?: string;
    price?: number;
    tags: string[];
  }) => {
    const writer = currentUser || CURRENT_WRITER;
    
    // Create new post
    const newPostId = `post_${Date.now()}`;
    const newPost: Post = {
      id: newPostId,
      author: writer.tag,
      authorTag: writer.tag,
      avatar: writer.avatar,
      city: writer.city,
      cityJp: writer.cityJp,
      crew: writer.crew,
      content: newPostData.content,
      imageUrl: newPostData.imageUrl,
      drawnTagUrl: newPostData.drawnTagUrl,
      category: newPostData.category,
      tags: newPostData.tags,
      likes: 0,
      commentsCount: 0,
      comments: [],
      timestamp: 'Just now',
      isLiked: false
    };

    setPosts((prevPosts) => [newPost, ...prevPosts]);

    // If listing is for sale, append to shopItems
    if (newPostData.price !== undefined) {
      const newShopItem: ShopItem = {
        id: `shop_${Date.now()}`,
        title: newPostData.title,
        titleJp: newPostData.title, // Use same for mock
        writer: writer.tag,
        writerTag: writer.tag,
        avatar: writer.avatar,
        price: newPostData.price,
        previewUrl: newPostData.imageUrl,
        category: newPostData.category,
        original: true,
        description: newPostData.content,
        tags: newPostData.tags,
        isSoldOut: false,
        crew: writer.crew
      };
      setShopItems((prevItems) => [newShopItem, ...prevItems]);
    }

    // Switch view to see the new post in feed
    setActiveTab('feed');
  };

  // 5. Select and view Writer profile
  const handleSelectWriter = (writerTag: string) => {
    // Check if selecting current user
    if (currentUser && writerTag.toLowerCase() === currentUser.tag.toLowerCase()) {
      setSelectedWriter(currentUser);
      setActiveTab('profile');
      return;
    }

    // Search in mock writers
    const writer = MOCK_WRITERS.find((w) => w.tag.toLowerCase() === writerTag.toLowerCase());
    if (writer) {
      setSelectedWriter(writer);
    } else {
      // Create a quick dynamic profile for tag if not found
      const tempProfile: WriterProfile = {
        id: `writer_${Date.now()}`,
        tag: writerTag,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        bio: `Street writer active in urban sectors. Known for tag signature ${writerTag}.`,
        bioJp: `都市セクターで活動するストリートライター。タグ署名 ${writerTag} で知られる。`,
        city: 'Tokyo',
        cityJp: '東京',
        crew: 'UNKNOWN',
        followers: 120,
        following: 80,
        piecesCount: 5,
        styles: ['Handstyle', 'Tags']
      };
      setSelectedWriter(tempProfile);
    }
    setActiveTab('profile');
  };

  // 6. Handle successful mock login
  const handleLoginSuccess = (writerTag: string, crewName?: string) => {
    const customUser: WriterProfile = {
      id: `user_${Date.now()}`,
      tag: writerTag,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80', // Default tagger avatar
      bio: 'New Rebel on the sector block. Clean walls are my natural canvas.',
      bioJp: 'セクターブロックの新しい反逆者。何もないまっさらな壁こそが私のキャンバス。',
      city: 'Tokyo',
      cityJp: '東京',
      crew: crewName || 'IND (Independent)',
      followers: 1,
      following: 12,
      piecesCount: 0,
      styles: ['Throwups', 'Handstyles']
    };

    setCurrentUser(customUser);
    setActiveTab('feed');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-dirtyblack text-slate-100 relative selection:bg-acidgreen selection:text-black ${isNightVision ? 'night-vision-mode' : ''}`}>
      {/* Background CRT scanlines simulation */}
      <div className="fixed inset-0 crt-overlay pointer-events-none opacity-20"></div>
      
      {/* Photocopy grain texture overlay */}
      <div className="fixed inset-0 photocopy-texture pointer-events-none opacity-10"></div>

      {/* Main Header navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'profile') {
            setSelectedWriter(currentUser);
          }
          setActiveTab(tab);
        }}
        langMode={langMode}
        setLangMode={setLangMode}
        currentUser={currentUser}
        onOpenUpload={() => setActiveTab('upload')}
        onOpenLogin={() => setActiveTab('login')}
        isNightVision={isNightVision}
        onToggleNightVision={() => setIsNightVision(!isNightVision)}
      />

      {/* Main Content Sections */}
      <main className="flex-1 w-full relative">
        {activeTab === 'feed' && (
          <FeedSection
            posts={feedCrewFilter ? posts.filter(p => p.crew?.toUpperCase() === feedCrewFilter.toUpperCase() || p.crew?.toUpperCase().includes(feedCrewFilter.toUpperCase())) : posts}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onSelectWriter={handleSelectWriter}
            langMode={langMode}
            currentUserTag={currentUser?.tag || 'GUEST'}
            savedPostIds={savedPostIds}
            onToggleSave={handleToggleSavePost}
            feedCrewFilter={feedCrewFilter}
            onClearCrewFilter={() => setFeedCrewFilter(null)}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreSection
            posts={posts}
            onSelectWriter={handleSelectWriter}
            langMode={langMode}
            onLike={handleLike}
          />
        )}

        {activeTab === 'map' && (
          <StreetMap
            langMode={langMode}
            currentUserTag={currentUser?.tag || 'GUEST'}
          />
        )}

        {activeTab === 'shop' && (
          <ShopSection
            shopItems={shopItems}
            onBuyItem={handleBuyItem}
            langMode={langMode}
          />
        )}

        {activeTab === 'blackbook' && (
          <BlackbookSection
            posts={posts}
            savedPostIds={savedPostIds}
            onToggleSave={handleToggleSavePost}
            onLike={handleLike}
            onSelectWriter={handleSelectWriter}
            langMode={langMode}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSection
            profile={selectedWriter || currentUser || CURRENT_WRITER}
            posts={posts}
            shopItems={shopItems}
            onBackToFeed={() => setActiveTab('feed')}
            langMode={langMode}
            onLike={handleLike}
            onOpenQuickView={(post) => {
              // Quick view from profile triggers a tab switch or simple showcase.
              // To preserve context, we remain in profile but can display the info
              setActiveTab('explore');
            }}
            onOpenShopItem={(item) => {
              setActiveTab('shop');
            }}
            onFilterCrew={(crew) => {
              setFeedCrewFilter(crew);
              setActiveTab('feed');
            }}
          />
        )}

        {activeTab === 'upload' && (
          <UploadSection
            onAddPost={handleAddPost}
            langMode={langMode}
          />
        )}

        {activeTab === 'login' && (
          <LoginSection
            onLoginSuccess={handleLoginSuccess}
            langMode={langMode}
          />
        )}
      </main>

      {/* Retro-style scrolling Activity Log Feed */}
      <ActivityLog langMode={langMode} />

      {/* Street Art Raw Footer */}
      <footer className="border-t-4 border-black bg-black text-neutral-500 py-8 px-4 font-mono text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-acidgreen rounded-full pixel-blink"></span>
            <span className="text-neutral-400 font-bold uppercase tracking-widest">
              ANTISTYLERZ DISTRO // TOK_PAR_BER_OSK
            </span>
          </div>

          <div className="text-center md:text-right">
            <p className="text-neutral-400">
              {renderText(
                '© 2026 ANTISTYLERZ. RAW EXPRESSION FROM THE STREET SECTOR.',
                '© 2026 アンチスタイラーズ。ストリートセクターからの生（なま）の表現。'
              )}
            </p>
            <p className="text-[10px] text-neutral-600 uppercase mt-1">
              {renderText(
                'No algorithms. No sanitization. Only authentic spray can traces.',
                'アルゴリズムは存在しない。衛生的な管理もない。ただ本物のスプレー跡のみ。'
              )}
            </p>
          </div>

        </div>
      </footer>
    </div>
  );
}
