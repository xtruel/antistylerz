import React, { useState, useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { MapPin, Users, Heart, Layers, ArrowLeft } from 'lucide-react';
import { WriterProfile, Post, ShopItem } from '../types';

interface ProfileSectionProps {
  profile: WriterProfile;
  posts: Post[];
  shopItems: ShopItem[];
  onBackToFeed?: () => void;
  langMode: 'both' | 'en' | 'jp';
  onLike: (postId: string) => void;
  onOpenQuickView: (post: Post) => void;
  onOpenShopItem: (item: ShopItem) => void;
  onFilterCrew?: (crew: string) => void;
}

export default function ProfileSection({
  profile,
  posts,
  shopItems,
  onBackToFeed,
  langMode,
  onLike,
  onOpenQuickView,
  onOpenShopItem,
  onFilterCrew
}: ProfileSectionProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(profile.followers);
  const [activeSubTab, setActiveSubTab] = useState<'PIECES' | 'SHOP' | 'STREET_HUNT'>('PIECES');

  // Tag Scanner / Street Hunt States
  interface ScannedTag {
    id: string;
    tag: string;
    city: string;
    location: string;
    timestamp: string;
    rarity: 'COMMON' | 'RARE' | 'LEGENDARY';
    imageUrl: string;
  }

  const [scannedTags, setScannedTags] = useState<ScannedTag[]>([
    {
      id: 'hunt-1',
      tag: 'KUMA',
      city: 'Tokyo',
      location: 'Shibuya Crossing Underpass',
      timestamp: '2026-06-24 23:45',
      rarity: 'COMMON',
      imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=300&q=80'
    },
    {
      id: 'hunt-2',
      tag: 'FUZI',
      city: 'Paris',
      location: 'Belleville Metro Station',
      timestamp: '2026-06-25 04:12',
      rarity: 'RARE',
      imageUrl: 'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?auto=format&fit=crop&w=300&q=80'
    }
  ]);

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<ScannedTag | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const presetHuntPool = [
    {
      tag: 'SAKE',
      city: 'Stockholm',
      location: 'Gamla Stan Back Alley',
      rarity: 'RARE' as const,
      imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=300&q=80'
    },
    {
      tag: 'MUD_ONE',
      city: 'Tokyo',
      location: 'Harajuku Cat Street',
      rarity: 'COMMON' as const,
      imageUrl: 'https://images.unsplash.com/photo-1561055657-b9e0bf0fa360?auto=format&fit=crop&w=300&q=80'
    },
    {
      tag: 'GHOST_156',
      city: 'New York',
      location: 'Williamsburg Rooftop',
      rarity: 'LEGENDARY' as const,
      imageUrl: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=300&q=80'
    },
    {
      tag: 'TOXIC',
      city: 'Berlin',
      location: 'U-Bahn Tunnel Wall',
      rarity: 'LEGENDARY' as const,
      imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=300&q=80'
    },
    {
      tag: 'KID SULTAN',
      city: 'London',
      location: 'Shoreditch Brick Lane',
      rarity: 'COMMON' as const,
      imageUrl: 'https://images.unsplash.com/photo-1580136579312-94651dfd596d?auto=format&fit=crop&w=300&q=80'
    }
  ];

  const startCamera = async () => {
    setScannerError(null);
    setScannedResult(null);
    setIsCameraActive(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setScannerError('Webcam blocked or unavailable. Running in high-precision simulated scanning mode.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const handlePerformScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    setScannedResult(null);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          
          // Pick a random tag from presets
          const randomPreset = presetHuntPool[Math.floor(Math.random() * presetHuntPool.length)];
          const newTag: ScannedTag = {
            id: `hunt-${Date.now()}`,
            tag: randomPreset.tag,
            city: randomPreset.city,
            location: randomPreset.location,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            rarity: randomPreset.rarity,
            imageUrl: randomPreset.imageUrl
          };

          setScannedResult(newTag);
          setScannedTags((prevTags) => {
            if (prevTags.some(t => t.tag === newTag.tag)) {
              return prevTags;
            }
            return [newTag, ...prevTags];
          });
          setIsScanning(false);
          return 100;
        }
        return prev + 5;
      });
    }, 120);
  };

  const handleCloseScanner = () => {
    stopCamera();
    setIsScannerOpen(false);
    setIsScanning(false);
    setScanProgress(0);
    setScannedResult(null);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Compare mode states
  const [isComparing, setIsComparing] = useState(false);
  const [compareTargetTag, setCompareTargetTag] = useState<string>('');

  // Preset profiles for side-by-side comparison
  const otherWriters = [
    {
      tag: 'SAKE',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      crew: 'NDS',
      city: 'Stockholm',
      cityJp: 'ストックホルム',
      styles: ['CHROME BOMB', 'THROWUPS', 'STREET'],
      followers: 9800,
      stats: { bomb: 100, wild: 65, anti: 30, speed: 95, zines: 40 }
    },
    {
      tag: 'FUZI',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      crew: 'UV TPK',
      city: 'Paris',
      cityJp: 'パリ',
      styles: ['IGNORANT STYLE', 'WILDSTYLE', 'STREET'],
      followers: 15600,
      stats: { bomb: 95, wild: 40, anti: 100, speed: 90, zines: 95 }
    },
    {
      tag: 'MUD_ONE',
      avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80',
      crew: 'GHS',
      city: 'Tokyo',
      cityJp: '東京',
      styles: ['SUBWAYS', 'ROOFTOPS', 'STENCIL'],
      followers: 7400,
      stats: { bomb: 80, wild: 60, anti: 75, speed: 85, zines: 70 }
    },
    {
      tag: 'GHOST_156',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80',
      crew: 'TDS',
      city: 'New York',
      cityJp: 'ニューヨーク',
      styles: ['WILDSTYLE', 'FREIGHTS', 'BLACK BOOK'],
      followers: 23000,
      stats: { bomb: 75, wild: 100, anti: 20, speed: 60, zines: 60 }
    }
  ];

  const defaultCompareTag = otherWriters.find(w => w.tag.toUpperCase() !== profile.tag.toUpperCase())?.tag || 'SAKE';
  const activeCompareTag = compareTargetTag || defaultCompareTag;
  const compareWriter = otherWriters.find(w => w.tag.toUpperCase() === activeCompareTag.toUpperCase()) || otherWriters[0];

  // Map active profile to stats format
  const activeWriterStats = profile.tag.toUpperCase() === 'FUZI'
    ? { bomb: 95, wild: 40, anti: 100, speed: 90, zines: 95 }
    : profile.tag.toUpperCase() === 'SAKE'
    ? { bomb: 100, wild: 65, anti: 30, speed: 95, zines: 40 }
    : profile.tag.toUpperCase() === 'MUD_ONE'
    ? { bomb: 80, wild: 60, anti: 75, speed: 85, zines: 70 }
    : { bomb: 85, wild: 70, anti: 50, speed: 80, zines: 60 };

  // D3-based 4-axis stats converter
  const maxRadius = 90;
  const center = 150;
  const rScale = d3.scaleLinear()
    .domain([0, 100])
    .range([0, maxRadius]);

  const getD3Stats = (wTag: string, p: WriterProfile) => {
    const isFuzi = wTag.toUpperCase() === 'FUZI';
    const isSake = wTag.toUpperCase() === 'SAKE';
    const isMudOne = wTag.toUpperCase() === 'MUD_ONE';
    const isGhost = wTag.toUpperCase() === 'GHOST_156';

    let raw = { bomb: 85, wild: 70, anti: 50, speed: 80, zines: 60 };
    if (isFuzi) raw = { bomb: 95, wild: 40, anti: 100, speed: 90, zines: 95 };
    else if (isSake) raw = { bomb: 100, wild: 65, anti: 30, speed: 95, zines: 40 };
    else if (isMudOne) raw = { bomb: 80, wild: 60, anti: 75, speed: 85, zines: 70 };
    else if (isGhost) raw = { bomb: 75, wild: 100, anti: 20, speed: 60, zines: 60 };

    return {
      speed: raw.speed,
      precision: raw.wild,
      style: Math.max(raw.anti, 60),
      coverage: Math.min(100, Math.max(30, raw.bomb * 0.6 + raw.zines * 0.4))
    };
  };

  const getD3Coordinates = (val: number, idx: number) => {
    const angle = (idx * Math.PI / 2) - Math.PI / 2;
    const r = rScale(val);
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  const getD3AxisPosition = (idx: number, dist: number = 90) => {
    const angle = (idx * Math.PI / 2) - Math.PI / 2;
    const r = rScale((dist / 90) * 100);
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  const stats1 = getD3Stats(profile.tag, profile);
  const compStatsRaw = compareWriter.stats || { bomb: 85, wild: 70, anti: 50, speed: 80, zines: 60 };
  const stats2 = {
    speed: compStatsRaw.speed,
    precision: compStatsRaw.wild,
    style: Math.max(compStatsRaw.anti, 60),
    coverage: Math.min(100, Math.max(30, compStatsRaw.bomb * 0.6 + compStatsRaw.zines * 0.4))
  };

  const p1Points = [
    getD3Coordinates(stats1.speed, 0),
    getD3Coordinates(stats1.precision, 1),
    getD3Coordinates(stats1.style, 2),
    getD3Coordinates(stats1.coverage, 3)
  ];
  const p1Path = p1Points.map(p => `${p.x},${p.y}`).join(' ');

  const p2Points = [
    getD3Coordinates(stats2.speed, 0),
    getD3Coordinates(stats2.precision, 1),
    getD3Coordinates(stats2.style, 2),
    getD3Coordinates(stats2.coverage, 3)
  ];
  const p2Path = p2Points.map(p => `${p.x},${p.y}`).join(' ');

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const handleFollowToggle = () => {
    if (isFollowing) {
      setFollowersCount((prev) => prev - 1);
    } else {
      setFollowersCount((prev) => prev + 1);
    }
    setIsFollowing(!isFollowing);
  };

  // Filter posts and shop items specific to this writer tag
  const writerPosts = posts.filter((post) => post.authorTag.toLowerCase() === profile.tag.toLowerCase());
  const writerShopItems = shopItems.filter((item) => item.writerTag.toLowerCase() === profile.tag.toLowerCase());

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8 font-mono">
      {/* Back button (if available) */}
      {onBackToFeed && (
        <button
          id="profile-back-to-feed-btn"
          onClick={onBackToFeed}
          className="flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-acidgreen bg-neutral-900 border-2 border-black p-2 shadow-brutal transition-colors uppercase"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{renderText('BACK TO GENERAL STREAM', 'タイムラインに戻る')}</span>
        </button>
      )}

      {/* Main Profile Cover / Dossier */}
      <div className="bg-neutral-900 border-4 border-black p-5 md:p-8 shadow-brutal relative overflow-hidden">
        {/* Grungy backdrop element */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-neonmagenta/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start relative z-10">
          {/* Avatar frame */}
          <div className="relative shrink-0">
            <div className="w-28 h-28 md:w-32 md:h-32 border-4 border-black bg-neutral-800 overflow-hidden shadow-brutal relative">
              <img src={profile.avatar} alt={profile.tag} className="w-full h-full object-cover" />
              <div className="absolute inset-0 photocopy-texture opacity-30 pointer-events-none"></div>
            </div>
            {/* Tiny "active spray" state indicator */}
            <span className="absolute bottom-1 right-1 w-4 h-4 bg-acidgreen border-2 border-black rounded-full pixel-blink"></span>
          </div>

          {/* Dossier info */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div>
              <div className="flex flex-col md:flex-row md:items-center gap-2">
                <h2 className="font-graffiti-header text-4xl text-white tracking-widest">{profile.tag}</h2>
                {profile.crew && (
                  <span className="bg-fluoorange text-black font-mono text-xs font-bold px-2 py-0.5 border-2 border-black uppercase self-center rotate-[-1deg]">
                    [{profile.crew}]
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 flex items-center justify-center md:justify-start gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-acidgreen" />
                <span className="text-acidgreen font-bold">{renderText(profile.city, profile.cityJp)}</span>
              </p>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs md:text-sm bg-black/40 p-3 border border-neutral-800">
              <div className="text-center md:text-left">
                <span className="text-neutral-500 uppercase block text-[9px]">{renderText('FOLLOWERS', 'フォロワー')}</span>
                <span className="text-white font-bold">{followersCount}</span>
              </div>
              <div className="w-px bg-neutral-800 self-stretch"></div>
              <div className="text-center md:text-left">
                <span className="text-neutral-500 uppercase block text-[9px]">{renderText('FOLLOWING', 'フォロー中')}</span>
                <span className="text-white font-bold">{profile.following}</span>
              </div>
              <div className="w-px bg-neutral-800 self-stretch"></div>
              <div className="text-center md:text-left">
                <span className="text-neutral-500 uppercase block text-[9px]">{renderText('PIECES LOGGED', '作品数')}</span>
                <span className="text-acidgreen font-bold">{writerPosts.length}</span>
              </div>
            </div>

            {/* Biography */}
            <p className="text-neutral-300 text-xs md:text-sm leading-relaxed max-w-xl">
              {renderText(profile.bio, profile.bioJp)}
            </p>

            {/* Favorite tags/styles list */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
              {profile.styles.map((style) => (
                <span key={style} className="bg-neutral-800 text-neutral-300 border border-neutral-700 text-[10px] px-2 py-1 uppercase font-bold">
                  ⚡ {style}
                </span>
              ))}
            </div>

            {/* Follow & Compare Action Row */}
            <div className="pt-3 flex flex-wrap justify-center md:justify-start gap-3">
              <button
                id="profile-follow-btn"
                onClick={handleFollowToggle}
                className={`px-5 py-2 border-2 border-black font-black text-xs uppercase shadow-brutal transition-all ${
                  isFollowing 
                    ? 'bg-neutral-800 text-neutral-400 border-neutral-700 shadow-none' 
                    : 'bg-acidgreen text-black hover:bg-acidgreen/90 hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]'
                }`}
              >
                {isFollowing ? renderText('FOLLOWING', 'フォロー中') : renderText('FOLLOW WRITER', 'ライターをフォロー')}
              </button>

              <button
                id="compare-writers-toggle-btn"
                onClick={() => setIsComparing(true)}
                className="px-5 py-2 bg-neutral-950 hover:bg-neutral-800 text-white border-2 border-black font-black text-xs uppercase shadow-brutal hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-1.5"
              >
                <Layers className="w-4 h-4 text-fluoorange animate-pulse" />
                <span>{renderText('COMPARE WRITER', 'ライターを比較')}</span>
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Crew Connections Tag Cloud */}
      <div className="bg-neutral-900 border-4 border-black p-5 shadow-brutal relative overflow-hidden">
        {/* Spray paint effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-acidgreen/5 rounded-full blur-3xl pointer-events-none"></div>

        <h3 className="font-graffiti-header text-2xl text-acidgreen mb-3 flex items-center gap-2 border-b border-neutral-800 pb-2">
          <Users className="w-5 h-5 text-acidgreen" />
          {renderText('CREW NETWORKS', '所属クルーの提携関係')}
        </h3>
        
        <p className="text-[11px] text-neutral-400 font-mono mb-4">
          {renderText(
            'Dynamic street affiliation index. Click any crew tag to scan and filter the timeline feed for their specific street art bombings.',
            '提携ストリート・インデックス。クルータグをクリックして、タイムラインフィードからそのクルーの投下作品をスキャン・フィルタリングします。'
          )}
        </p>

        {/* Dynamic Tag Cloud */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 bg-black/60 p-5 border-2 border-black rounded min-h-[120px] relative">
          {[
            { tag: 'TPK', size: 'text-xl md:text-2xl', rotate: 'rotate-[-2deg]', color: 'text-neonmagenta hover:text-white', label: 'THE PSYCHOPATHIC KILLERS' },
            { tag: 'NDS', size: 'text-lg md:text-xl', rotate: 'rotate-[3deg]', color: 'text-acidgreen hover:text-white', label: 'NEVER DO SOBRIETY' },
            { tag: 'FTW', size: 'text-xl', rotate: 'rotate-[-3deg]', color: 'text-fluoorange hover:text-white', label: 'FUCK THE WORLD' },
            { tag: '156', size: 'text-2xl md:text-3xl font-black', rotate: 'rotate-[1deg]', color: 'text-white hover:text-acidgreen', label: '156 STREET BOMBING NETWORK' },
            { tag: 'RAW', size: 'text-base md:text-lg', rotate: 'rotate-[-1deg]', color: 'text-yellow-400 hover:text-white', label: 'REBELS AGAINST WALLS' },
            { tag: 'MDR', size: 'text-lg', rotate: 'rotate-[2deg]', color: 'text-red-500 hover:text-white', label: 'METRO DESTROY RUNS' },
            { tag: 'ALS', size: 'text-base', rotate: 'rotate-[-4deg]', color: 'text-blue-400 hover:text-white', label: 'ANTI LINE SOLDIERS' },
            { tag: 'GHS', size: 'text-xl', rotate: 'rotate-[4deg]', color: 'text-purple-400 hover:text-white', label: 'GRAFFITI HONEY SYNDICATE' },
            { tag: 'TDS', size: 'text-lg md:text-xl', rotate: 'rotate-[-2deg]', color: 'text-pink-400 hover:text-white', label: 'TRAIN DESTROY SQUAD' },
            { tag: 'UV TPK', size: 'text-xl font-extrabold', rotate: 'rotate-[3deg]', color: 'text-acidgreen hover:text-white', label: 'ULTRA VANDALS' }
          ].map((crewItem) => {
            const isAssociated = profile.crew.toUpperCase().includes(crewItem.tag.toUpperCase()) || 
                                crewItem.tag.toUpperCase().includes(profile.crew.toUpperCase().split(' ')[0]);
            
            return (
              <button
                key={crewItem.tag}
                id={`crew-tag-cloud-${crewItem.tag}`}
                onClick={() => onFilterCrew && onFilterCrew(crewItem.tag)}
                className={`font-graffiti-header select-none tracking-widest transition-all duration-150 transform hover:scale-110 active:scale-95 flex flex-col items-center ${crewItem.size} ${crewItem.rotate} ${crewItem.color} ${
                  isAssociated ? 'ring-2 ring-acidgreen/40 px-3 py-1.5 bg-neutral-900 border border-acidgreen/30 rounded-sm' : ''
                }`}
                title={crewItem.label}
              >
                <span>{crewItem.tag}</span>
                {isAssociated && (
                  <span className="text-[7px] font-mono font-bold tracking-normal uppercase text-acidgreen mt-0.5">
                    ★ {renderText('CURRENT AFFILIATE', '直属のアフィリエイト')}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of pieces from specific writer */}
      <div className="space-y-4">
        {/* Toggle between feed posts and shop items */}
        {/* Toggle between feed posts, shop items, and street hunt */}
        <div className="flex flex-col sm:flex-row border-b-4 border-black bg-neutral-950 p-1 gap-1">
          <button
            id="profile-subtab-pieces"
            onClick={() => setActiveSubTab('PIECES')}
            className={`flex-1 py-2 font-black uppercase text-xs transition-colors ${
              activeSubTab === 'PIECES'
                ? 'bg-acidgreen text-black font-extrabold'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            {renderText('STREET RUNS / ARTWORKS', '作品グリッド')} ({writerPosts.length})
          </button>
          <button
            id="profile-subtab-shop"
            onClick={() => setActiveSubTab('SHOP')}
            className={`flex-1 py-2 font-black uppercase text-xs transition-colors ${
              activeSubTab === 'SHOP'
                ? 'bg-fluoorange text-black font-extrabold'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            {renderText('MARKET ITEMS', 'ショップ掲載')} ({writerShopItems.length})
          </button>
          <button
            id="profile-subtab-streethunt"
            onClick={() => {
              setActiveSubTab('STREET_HUNT');
              handleCloseScanner();
            }}
            className={`flex-1 py-2 font-black uppercase text-xs transition-colors ${
              activeSubTab === 'STREET_HUNT'
                ? 'bg-neonmagenta text-white font-extrabold border-b-2 border-white'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            🎯 {renderText('STREET HUNT', 'ストリートハント')} ({scannedTags.length})
          </button>
        </div>

        {activeSubTab === 'PIECES' ? (
          writerPosts.length === 0 ? (
            <div className="bg-neutral-900 border-4 border-black p-8 text-center text-neutral-500 text-xs">
              {renderText('NO PIECES SUBMITTED BY THIS TAG YET.', 'このライターはまだ作品を投稿していません。')}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {writerPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-neutral-900 border-2 border-black p-2 shadow-brutal hover:scale-[1.02] cursor-pointer transition-transform group relative"
                  onClick={() => onOpenQuickView(post)}
                >
                  <div className="aspect-square bg-black overflow-hidden relative border border-black mb-2">
                    <img src={post.imageUrl} alt={post.category} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 photocopy-texture opacity-25"></div>
                    
                    {/* Hover detail */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-[10px] bg-acidgreen text-black font-bold px-2 py-1 uppercase border border-black">
                        {renderText('QUICK VIEW', '詳細表示')}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between text-[10px] text-neutral-400">
                    <span className="font-bold uppercase leading-none truncate max-w-[60%]">{post.category}</span>
                    <span className="text-acidgreen">❤️ {post.likes}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeSubTab === 'SHOP' ? (
          writerShopItems.length === 0 ? (
            <div className="bg-neutral-900 border-4 border-black p-8 text-center text-neutral-500 text-xs">
              {renderText('NO PHYSICAL ITEMS LISTED IN DISTRO CURRENTLY.', 'ショップ用の出品アイテムはありません。')}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {writerShopItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-neutral-900 border-2 border-black p-2 shadow-brutal hover:scale-[1.02] cursor-pointer transition-transform group relative"
                  onClick={() => onOpenShopItem(item)}
                >
                  <div className="aspect-square bg-black overflow-hidden relative border border-black mb-2">
                    <img src={item.previewUrl} alt={item.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 photocopy-texture opacity-25"></div>
                    
                    {/* Sold out overlay */}
                    {item.isSoldOut && (
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -rotate-12 bg-neonmagenta text-white text-[10px] font-black px-2 py-1 border border-black">
                        {renderText('SOLD', '完売')}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-white truncate max-w-[65%]">{renderText(item.title, item.titleJp)}</span>
                    <span className="text-acidgreen font-bold font-mono">${item.price}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* STREET HUNT Tab Content with virtual tag scanning system */
          <div className="bg-neutral-900 border-4 border-black p-4 space-y-6 relative overflow-hidden shadow-brutal">
            <div className="absolute top-0 right-0 w-32 h-32 bg-neonmagenta/5 rounded-full blur-2xl pointer-events-none"></div>
            
            {/* HUD Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-800 pb-3 gap-2">
              <div>
                <h4 className="font-graffiti-header text-lg text-neonmagenta tracking-widest uppercase">
                  {renderText('STREET VANDAL SCANNER // HUD v1.4', 'ストリートタグ・スキャナー')}
                </h4>
                <p className="text-[10px] text-neutral-400 font-mono">
                  {renderText('Scan virtual graffiti tags in physical spaces to decrypt the writers and claim rare collections.', '実空間に潜むストリートタグをスキャン・解読し、希少なコレクションを収集します。')}
                </p>
              </div>
              <span className="text-[10px] font-mono text-acidgreen bg-black px-2 py-0.5 border border-neutral-800">
                ACTIVE_SYS: SECURE_SCAN_3
              </span>
            </div>

            {/* Camera Viewfinder Module */}
            {isScannerOpen ? (
              <div className="bg-black border-2 border-black p-4 relative overflow-hidden">
                <div className="absolute inset-0 halftone-bg opacity-5 pointer-events-none"></div>
                
                {/* HUD Corners */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-acidgreen pointer-events-none"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-acidgreen pointer-events-none"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-acidgreen pointer-events-none"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-acidgreen pointer-events-none"></div>

                <div className="max-w-md mx-auto aspect-video sm:aspect-square bg-neutral-950 relative border border-neutral-800 flex flex-col justify-center items-center overflow-hidden">
                  {/* Real Video Element */}
                  {isCameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                    />
                  ) : (
                    /* High precision simulated scan fallback */
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900 p-6 text-center space-y-4">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <div className="absolute inset-0 border-2 border-dashed border-acidgreen rounded-full animate-spin"></div>
                        <span className="text-xl">📡</span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-acidgreen font-black">{renderText('SATELLITE SYNC ACTIVE', '衛星同調アクティブ')}</p>
                        <p className="text-[9px] font-mono text-neutral-500 max-w-xs mx-auto">
                          {renderText(
                            scannerError || 'Webcam feed offline. Using deep-space tag recognition algorithms.',
                            scannerError || 'ウェブカメラ非接続。深宇宙タグ認識アルゴリズムに切り替え中。'
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Scanning Laser Line Overlay */}
                  {isScanning && (
                    <div className="absolute left-0 right-0 h-1 bg-acidgreen/80 shadow-[0_0_10px_#39ff14] animate-bounce pointer-events-none z-10"></div>
                  )}

                  {/* Decrypted result popup */}
                  {scannedResult && (
                    <div className="absolute inset-0 bg-black/95 p-4 flex flex-col items-center justify-center text-center space-y-3 z-20 animate-fade-in border-2 border-acidgreen">
                      <div className="text-xs bg-acidgreen text-black font-black px-2 py-0.5 uppercase tracking-widest">
                        {renderText(`TAG DECRYPTED [${scannedResult.rarity}]`, `タグ解読完了 [${scannedResult.rarity}]`)}
                      </div>
                      <h5 className="font-graffiti-header text-3xl text-white tracking-widest">{scannedResult.tag}</h5>
                      <div className="space-y-0.5 text-[10px] font-mono text-neutral-400">
                        <p>📍 {scannedResult.city} ({scannedResult.location})</p>
                        <p>🕒 {scannedResult.timestamp}</p>
                      </div>
                      <p className="text-[10px] text-acidgreen font-black animate-pulse">
                        ★ SUCCESSFULLY COLLECTED! ★
                      </p>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                {isScanning && (
                  <div className="max-w-md mx-auto mt-4 space-y-1.5 font-mono">
                    <div className="flex justify-between text-[9px] text-acidgreen font-bold">
                      <span>{renderText('DECRYPTING GRAFFITI MATRIX...', '落書きマトリックスを解析中...')}</span>
                      <span>{scanProgress}%</span>
                    </div>
                    <div className="w-full bg-neutral-950 border border-neutral-800 h-2.5">
                      <div className="bg-acidgreen h-full transition-all duration-100" style={{ width: `${scanProgress}%` }}></div>
                    </div>
                  </div>
                )}

                {/* Control Row inside scanner */}
                <div className="mt-5 flex justify-center gap-3 font-mono">
                  <button
                    onClick={handlePerformScan}
                    disabled={isScanning || scannedResult !== null}
                    className={`px-4 py-2 text-xs font-black uppercase border-2 border-black shadow-brutal transition-transform active:translate-y-0.5 ${
                      isScanning || scannedResult !== null
                        ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border-neutral-700 shadow-none'
                        : 'bg-acidgreen text-black hover:scale-105'
                    }`}
                  >
                    ⚡ {renderText('TRIGGER SCAN', 'スキャン実行')}
                  </button>

                  <button
                    onClick={handleCloseScanner}
                    className="px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-black uppercase border-2 border-black shadow-brutal active:translate-y-0.5"
                  >
                    ✕ {renderText('ABORT SCAN', '閉じる')}
                  </button>
                </div>
              </div>
            ) : (
              /* Scanning Landing Launcher Frame */
              <div className="bg-black/80 border-2 border-black p-6 md:p-8 text-center space-y-4 shadow-brutal">
                <div className="w-16 h-16 bg-neutral-950 border-2 border-dashed border-neutral-700 rounded-full flex items-center justify-center mx-auto text-neutral-500 animate-pulse">
                  <span className="text-3xl text-neonmagenta">📷</span>
                </div>
                <div className="space-y-1 max-w-sm mx-auto">
                  <h5 className="font-mono text-sm text-white font-bold">{renderText('ACTIVATE TAG DECRYPTION SENSOR', 'タグ解読センサーをアクティブにする')}</h5>
                  <p className="text-[10px] text-neutral-500 leading-relaxed font-mono">
                    {renderText(
                      'Ready to sync device optical lenses or satellite telemetry coordinates to log rare virtual street markings.',
                      'デバイスのカメラまたは衛星テレメトリを同期し、珍しい仮想ストリートマークを収集できます。'
                    )}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsScannerOpen(true);
                    startCamera();
                  }}
                  className="px-6 py-3 bg-neonmagenta text-white font-black text-xs uppercase border-2 border-black shadow-brutal hover:bg-neonmagenta/90 hover:scale-105 active:scale-95 transition-all"
                >
                  🚀 {renderText('INITIATE RADAR CAMERA SCAN', 'カメラを起動してスキャン')}
                </button>
              </div>
            )}

            {/* Collected street tags bento list */}
            <div className="space-y-4">
              <h5 className="font-mono text-xs text-neutral-400 font-extrabold uppercase tracking-widest border-b border-neutral-800 pb-1.5 flex justify-between items-center">
                <span>{renderText('COLLECTED STREET MARKS', '収集されたストリートハント')}</span>
                <span className="text-neonmagenta">({scannedTags.length} / 7 DECIPHERED)</span>
              </h5>

              {scannedTags.length === 0 ? (
                <p className="text-center py-6 text-xs text-neutral-600 font-mono">
                  {renderText('NO COLLECTIBLES ACQUIRED YET. RUN SCANNER SYSTEM.', '収集されたストリートマークはありません。スキャナーを起動してください。')}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {scannedTags.map((tag) => (
                    <div
                      key={tag.id}
                      className={`bg-black/60 border-2 p-3 flex items-center gap-3 shadow-brutal transition-all hover:scale-[1.01] ${
                        tag.rarity === 'LEGENDARY'
                          ? 'border-neonmagenta/80 ring-1 ring-neonmagenta/30'
                          : tag.rarity === 'RARE'
                          ? 'border-fluoorange/80'
                          : 'border-neutral-800'
                      }`}
                    >
                      <div className="w-16 h-16 bg-neutral-900 border border-neutral-700 shrink-0 overflow-hidden relative">
                        <img src={tag.imageUrl} alt={tag.tag} className="w-full h-full object-cover grayscale contrast-125" />
                        <div className="absolute inset-0 photocopy-texture opacity-35"></div>
                      </div>

                      <div className="flex-1 min-w-0 font-mono text-left space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-graffiti-header text-sm text-white leading-none block truncate">{tag.tag}</span>
                          <span className={`text-[7px] font-black uppercase px-1 py-0.5 rounded-sm shrink-0 ${
                            tag.rarity === 'LEGENDARY'
                              ? 'bg-neonmagenta text-white'
                              : tag.rarity === 'RARE'
                              ? 'bg-fluoorange text-black'
                              : 'bg-neutral-800 text-neutral-400'
                          }`}>
                            {tag.rarity}
                          </span>
                        </div>
                        <p className="text-[9px] text-acidgreen truncate">📍 {tag.city}</p>
                        <p className="text-[8px] text-neutral-500 truncate">{tag.location}</p>
                        <p className="text-[7px] text-neutral-600 font-bold">{tag.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Side-by-side Writer Comparison Modal */}
      {isComparing && (
        <div id="writer-compare-dialog" className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-md photocopy-texture">
          <div className="bg-neutral-900 border-4 border-black max-w-2xl w-full p-4 md:p-6 shadow-brutal-lg relative my-8">
            
            {/* Red hazard close bar */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-fluoorange via-black to-fluoorange bg-[length:30px_6px]"></div>

            {/* Header */}
            <div className="flex justify-between items-center border-b-2 border-black pb-3 mt-1.5">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-fluoorange" />
                <h3 className="font-graffiti-header text-lg md:text-xl text-white">
                  {renderText('Dossier Side-by-Side', 'ライター比較ダッシュボード')}
                </h3>
              </div>
              <button
                id="close-compare-dialog-btn"
                onClick={() => setIsComparing(false)}
                className="bg-neutral-800 text-white border-2 border-black px-2 py-0.5 text-xs font-mono font-black shadow-brutal hover:bg-neutral-700"
              >
                [X]
              </button>
            </div>

            {/* Writer Dropdown Selector to compare with */}
            <div className="my-4 bg-black p-3 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-neutral-400 font-bold uppercase">
                {renderText('SELECT TAG TO COMPARE WITH:', '比較対象のライターを選択:')}
              </span>
              <select
                id="compare-writer-select"
                value={activeCompareTag}
                onChange={(e) => setCompareTargetTag(e.target.value)}
                className="bg-neutral-900 text-white font-mono text-xs p-1.5 border-2 border-black focus:outline-none focus:border-acidgreen w-full sm:w-48"
              >
                {otherWriters
                  .filter((w) => w.tag.toUpperCase() !== profile.tag.toUpperCase())
                  .map((w) => (
                    <option key={w.tag} value={w.tag}>
                      {w.tag} [{w.crew}]
                    </option>
                  ))}
              </select>
            </div>

            {/* Main Side-by-side Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 items-center">
              
              {/* Left Column: Visual stats comparison info */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Active Profile Writer */}
                  <div className="bg-black/40 p-2.5 border-l-4 border-acidgreen text-center">
                    <div className="w-10 h-10 border border-black mx-auto overflow-hidden rounded-full mb-1 bg-neutral-800">
                      <img src={profile.avatar} alt={profile.tag} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-graffiti-header text-sm text-white block">{profile.tag}</span>
                    <span className="text-[9px] text-neutral-500 font-mono block">[{profile.crew}]</span>
                    <span className="text-[10px] text-acidgreen font-mono block mt-1 font-bold">
                      {followersCount.toLocaleString()} FLWR
                    </span>
                  </div>

                  {/* Comparison target */}
                  <div className="bg-black/40 p-2.5 border-l-4 border-neonmagenta text-center">
                    <div className="w-10 h-10 border border-black mx-auto overflow-hidden rounded-full mb-1 bg-neutral-800">
                      <img src={compareWriter.avatar} alt={compareWriter.tag} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-graffiti-header text-sm text-white block">{compareWriter.tag}</span>
                    <span className="text-[9px] text-neutral-500 font-mono block">[{compareWriter.crew}]</span>
                    <span className="text-[10px] text-neonmagenta font-mono block mt-1 font-bold">
                      {compareWriter.followers.toLocaleString()} FLWR
                    </span>
                  </div>
                </div>

                {/* Common Attributes Highlight Cards */}
                <div className="bg-neutral-950 p-3 border border-neutral-800 space-y-2.5 text-xs font-mono">
                  <div className="border-b border-neutral-900 pb-1.5 flex justify-between items-center text-[10px] text-neutral-500">
                    <span>COMMONALITIES</span>
                    <span>TAG_METRIC_v1.0</span>
                  </div>

                  {/* Shared styles */}
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase block">{renderText('SHARED STYLE FOCUS', '共通のスタイル')}</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {profile.styles.filter(s => compareWriter.styles.includes(s)).length > 0 ? (
                        profile.styles.filter(s => compareWriter.styles.includes(s)).map(s => (
                          <span key={s} className="bg-neutral-800 text-acidgreen text-[8px] font-black px-1.5 py-0.5 border border-black shadow-brutal rotate-[-1deg]">
                            ⚡ {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-neutral-500 text-[9px] font-bold">NONE DETECTED (RAW INDEPENDENT)</span>
                      )}
                    </div>
                  </div>

                  {/* Shared crew */}
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase block">{renderText('CREW RELATION', '所属クルーの関係')}</span>
                    {profile.crew.toUpperCase() === compareWriter.crew.toUpperCase() ? (
                      <span className="text-fluoorange text-[10px] font-bold mt-1 block">
                        ★ SAME CREW MEMBERS [{profile.crew}] ★
                      </span>
                    ) : (
                      <span className="text-neutral-400 text-[10px] mt-1 block">
                        Independent (No overlapping crews)
                      </span>
                    )}
                  </div>

                  {/* Shared city */}
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase block">{renderText('CITY OVERLAP', '活動都市の重複')}</span>
                    {profile.city.toUpperCase() === compareWriter.city.toUpperCase() ? (
                      <span className="text-acidgreen text-[10px] font-bold mt-1 block">
                        🎯 MUTUAL SECTOR: {renderText(profile.city, profile.cityJp)}
                      </span>
                    ) : (
                      <span className="text-neutral-400 text-[10px] mt-1 block">
                        Different territories ({profile.city} vs {compareWriter.city})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Custom SVG Radar Chart */}
              <div className="bg-black/60 p-4 border border-black flex flex-col items-center justify-center relative shadow-brutal">
                <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider absolute top-2 left-2">
                  STYLE RADAR // レーダー分析
                </span>
                
                <svg viewBox="0 0 300 300" className="w-56 h-56 md:w-64 md:h-64 overflow-visible my-3 select-none">
                  {/* Concentric grid lines using D3 */}
                  {[20, 40, 60, 80, 100].map((level, i) => {
                    const points = [0, 1, 2, 3].map(idx => {
                      const pos = getD3AxisPosition(idx, (level / 100) * 90);
                      return `${pos.x},${pos.y}`;
                    }).join(' ');
                    return (
                      <polygon
                        key={level}
                        points={points}
                        fill="none"
                        stroke="#262626"
                        strokeWidth="1"
                        strokeDasharray={i === 4 ? '0' : '2,2'}
                      />
                    );
                  })}

                  {/* Grid lines from center to outer edges */}
                  {[0, 1, 2, 3].map(idx => {
                    const pos = getD3AxisPosition(idx, 90);
                    return (
                      <line
                        key={idx}
                        x1="150"
                        y1="150"
                        x2={pos.x}
                        y2={pos.y}
                        stroke="#262626"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Vertex Label texts mapped using D3 */}
                  {[
                    { label: 'SPEED', labelJp: '爆破速度', offset: { x: 0, y: -12 }, align: 'middle' },
                    { label: 'PRECISION', labelJp: '描写精度', offset: { x: 10, y: 3 }, align: 'start' },
                    { label: 'STYLE', labelJp: '自己流儀', offset: { x: 0, y: 15 }, align: 'middle' },
                    { label: 'COVERAGE', labelJp: '活動網羅', offset: { x: -10, y: 3 }, align: 'end' }
                  ].map((axis, idx) => {
                    const pos = getD3AxisPosition(idx, 105);
                    return (
                      <text
                        key={axis.label}
                        x={pos.x + axis.offset.x}
                        y={pos.y + axis.offset.y}
                        fill="#A3A3A3"
                        fontSize="9"
                        fontWeight="bold"
                        fontFamily="var(--font-mono)"
                        textAnchor={axis.align}
                      >
                        {renderText(axis.label, axis.labelJp)}
                      </text>
                    );
                  })}

                  {/* Active profile stats polygon (Neon green) */}
                  <polygon
                    points={p1Path}
                    fill="rgba(57, 255, 20, 0.22)"
                    stroke="#39FF14"
                    strokeWidth="2.5"
                  />

                  {/* Compared target stats polygon (Neon Magenta) */}
                  <polygon
                    points={p2Path}
                    fill="rgba(255, 0, 127, 0.22)"
                    stroke="#FF007F"
                    strokeWidth="2"
                    strokeDasharray="3,3"
                  />

                  {/* Center Dot */}
                  <circle cx="150" cy="150" r="3" fill="#ffffff" />
                </svg>

                {/* Legend indicator badges */}
                <div className="flex gap-4 text-[9px] font-mono mt-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-acidgreen border border-black"></span>
                    <span className="text-white font-bold">{profile.tag}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-neonmagenta border border-dashed border-black"></span>
                    <span className="text-white font-bold">{compareWriter.tag}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Note at bottom */}
            <div className="bg-black/90 p-3 border-t border-neutral-800 text-[10px] text-neutral-500 font-mono flex justify-between items-center">
              <span>COMPARATIVE METRIC COMPLETED</span>
              <span>100% UNBIASED STREET INDEX</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
