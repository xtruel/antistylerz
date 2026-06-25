import React from 'react';
import { Sparkles, Upload, LogIn, Disc, Zap, Moon, User, Bell, Eye } from 'lucide-react';
import { WriterProfile } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  langMode: 'both' | 'en' | 'jp';
  setLangMode: (mode: 'both' | 'en' | 'jp') => void;
  currentUser: WriterProfile | null;
  onOpenUpload: () => void;
  onOpenLogin: () => void;
  isNightVision: boolean;
  onToggleNightVision: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  langMode,
  setLangMode,
  currentUser,
  onOpenUpload,
  onOpenLogin,
  isNightVision,
  onToggleNightVision
}: HeaderProps) {
  // Notification center local state
  const [notifications, setNotifications] = React.useState([
    {
      id: '1',
      type: 'like',
      text: '🔥 FUZI liked your "SILVER BLAST" post',
      textJp: '🔥 FUZIがあなたの「シルバーブラスト」投稿を「いいね」しました',
      time: '2m ago',
      timeJp: '2分前',
      read: false
    },
    {
      id: '2',
      type: 'mention',
      text: '💬 SAKE mentioned you in Tokyo Sector: "Need more zines!"',
      textJp: '💬 SAKEが東京セクターであなたをメンションしました：「ファンジンもっと必要！」',
      time: '1h ago',
      timeJp: '1時間前',
      read: false
    },
    {
      id: '3',
      type: 'follow',
      text: '➕ REBEL_ONE started following your tag profile',
      textJp: '➕ REBEL_ONEがあなたのタグプロフィールのフォローを開始しました',
      time: '3h ago',
      timeJp: '3時間前',
      read: false
    }
  ]);
  const [notifOpen, setNotifOpen] = React.useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Helper for bilingual rendering
  const renderText = (en: string, jp: string) => {
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b-4 border-black bg-dirtyblack p-3 md:p-4 text-white shadow-brutal">
      {/* Top Banner / Retro ticker */}
      <div className="absolute top-0 left-0 w-full bg-acidgreen text-black font-mono text-[10px] uppercase tracking-wider font-extrabold px-4 py-0.5 flex justify-between items-center overflow-hidden whitespace-nowrap">
        <div className="flex gap-8 animate-marquee">
          <span>⚡ ATTENTION WRITERS: ILLEGAL STYLE SUBMISSIONS OPEN ⚡</span>
          <span className="hidden md:inline">● ANTISTYLERZ IS NOT AN ART GALLERY — IT IS A STREET WAR ●</span>
          <span>⚡ KEEP SHUTTERS DIRTY ⚡</span>
          <span className="hidden md:inline">● 100% UNREGULATED STREET ARTWORK ●</span>
        </div>
        <div className="flex items-center gap-2 font-bold shrink-0 bg-acidgreen pl-4">
          <Disc className="w-3.5 h-3.5 animate-spin text-black" />
          <span className="pixel-blink font-mono">SYS_OK: 2026</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 mt-4">
        {/* Logo & Subtitle */}
        <div className="flex flex-col items-center md:items-start group cursor-pointer" onClick={() => setActiveTab('feed')}>
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-graffiti-header tracking-tight text-white select-none transition-transform active:scale-95">
              <span className="text-acidgreen stroke-black filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">ANTI</span>
              <span className="text-neonmagenta filter drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">STYLERZ</span>
            </h1>
            {/* Spray paint glow behind logo */}
            <div className="absolute -top-2 -left-2 w-12 h-12 rounded-full bg-fluoorange/30 filter blur-xl group-hover:bg-acidgreen/40 transition-colors pointer-events-none"></div>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="bg-fluoorange text-black text-[9px] font-bold px-1 py-0.5 font-mono uppercase tracking-widest leading-none">
              アンチスタイラーズ
            </span>
            <span className="text-neutral-500 text-[10px] font-mono">v1.0_photocopy</span>
          </div>
        </div>

        {/* Navigation Tabs - Retro Photocopied Style */}
        <nav className="flex flex-wrap justify-center gap-2 md:gap-3 bg-black/40 p-1 border-2 border-neutral-800 rounded">
          {[
            { id: 'feed', en: 'FEED', jp: 'タイムライン' },
            { id: 'explore', en: 'EXPLORE', jp: '探検' },
            { id: 'map', en: 'STREET MAP', jp: 'ストリートマップ' },
            { id: 'shop', en: 'SHOP', jp: 'ショップ' },
            { id: 'blackbook', en: 'MY BLACKBOOK', jp: 'ブラックブック' }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs md:text-sm font-mono font-bold uppercase transition-all duration-100 ${
                  isActive
                    ? 'bg-acidgreen text-black border-2 border-black shadow-brutal translate-x-[-2px] translate-y-[-2px]'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800 border-2 border-transparent'
                }`}
              >
                {renderText(tab.en, tab.jp)}
              </button>
            );
          })}
        </nav>

        {/* Language Toggles, Action Buttons & User Profile */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* 3-Way Bilingual Selector Switch */}
          <div className="flex border-2 border-black bg-neutral-900 text-[10px] font-mono overflow-hidden shadow-brutal">
            {(['both', 'en', 'jp'] as const).map((mode) => (
              <button
                key={mode}
                id={`lang-toggle-${mode}`}
                onClick={() => setLangMode(mode)}
                className={`px-2 py-1 font-bold uppercase transition-colors ${
                  langMode === mode
                    ? 'bg-neonmagenta text-white font-extrabold'
                    : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                {mode === 'both' ? 'BILINGUAL / 両方' : mode}
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 relative">
            
            {/* NIGHT VISION MODE TOGGLE */}
            <button
              id="night-vision-toggle"
              type="button"
              onClick={onToggleNightVision}
              className={`flex items-center gap-1.5 font-mono text-xs font-black px-2.5 py-1.5 border-2 border-black shadow-brutal transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                isNightVision
                  ? 'bg-yellow-400 text-black font-extrabold animate-pulse'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white'
              }`}
              title="Night Vision Toggle"
            >
              <Eye className={`w-4 h-4 ${isNightVision ? 'text-black' : 'text-acidgreen'}`} />
              <span className="hidden md:inline">{renderText('NIGHT VISION', '暗視モード')}</span>
            </button>

            {/* NOTIFICATION CENTER BELL */}
            <div className="relative">
              <button
                id="notification-bell-btn"
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className={`p-2 border-2 border-black shadow-brutal relative transition-all hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                  notifOpen ? 'bg-acidgreen text-black' : 'bg-neutral-900 text-white'
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-neonmagenta text-white text-[8px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-black animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN MENU */}
              {notifOpen && (
                <div id="notification-dropdown-menu" className="absolute right-0 mt-2 w-72 md:w-80 bg-neutral-900 border-4 border-black shadow-brutal-lg z-50 p-3 font-mono">
                  <div className="flex justify-between items-center border-b border-neutral-800 pb-2 mb-2">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase">RECENT BROADCASTS</span>
                    {unreadCount > 0 && (
                      <button
                        id="mark-all-read-btn"
                        onClick={handleMarkAllRead}
                        className="text-[9px] text-acidgreen hover:underline uppercase font-bold"
                      >
                        {renderText('CLEAR ALL', 'すべて既読')}
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        className={`p-2 border border-black text-[11px] leading-tight flex flex-col gap-1 transition-colors ${
                          n.read ? 'bg-black/20 text-neutral-400' : 'bg-neutral-950 text-white border-l-2 border-l-acidgreen'
                        }`}
                      >
                        <p>{renderText(n.text, n.textJp)}</p>
                        <span className="text-[8px] text-neutral-500 self-end">
                          {renderText(n.time, n.timeJp)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-neutral-800 text-center">
                    <span className="text-[8px] text-neutral-600 uppercase">CONNECTED_TO_STREET_NOTIFY_API</span>
                  </div>
                </div>
              )}
            </div>

            <button
              id="upload-button"
              onClick={onOpenUpload}
              className="flex items-center gap-1 bg-fluoorange text-black font-mono font-black text-xs px-3 py-1.5 border-2 border-black shadow-brutal hover:bg-fluoorange/90 hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{renderText('UPLOAD', 'アップロード')}</span>
            </button>

            {currentUser ? (
              <button
                id="my-profile-button"
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold border-2 border-black shadow-brutal transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-acidgreen text-black'
                    : 'bg-neutral-800 text-white hover:bg-neutral-700'
                }`}
              >
                <div className="w-4 h-4 rounded-full overflow-hidden border border-black bg-neutral-600">
                  <img src={currentUser.avatar} alt={currentUser.tag} className="w-full h-full object-cover" />
                </div>
                <span>{currentUser.tag}</span>
              </button>
            ) : (
              <button
                id="login-button"
                onClick={onOpenLogin}
                className="flex items-center gap-1 bg-neutral-800 hover:bg-neutral-700 text-white font-mono font-bold text-xs px-3 py-1.5 border-2 border-black shadow-brutal"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{renderText('ENTER TAG', 'ログイン')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
