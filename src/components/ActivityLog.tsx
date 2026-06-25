import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageSquare, UserPlus, Radio, Flame } from 'lucide-react';

interface NotificationItem {
  id: string;
  type: 'LIKE' | 'COMMENT' | 'FOLLOW' | 'BOMB';
  timestamp: string;
  en: string;
  jp: string;
}

interface ActivityLogProps {
  langMode: 'both' | 'en' | 'jp';
}

const INITIAL_LOGS: NotificationItem[] = [
  {
    id: 'init-1',
    type: 'BOMB',
    timestamp: '12:04:12',
    en: 'STATION_NODE: Connected with Shibuya Underpass camera feed.',
    jp: 'STATION_NODE: 渋谷アンダーパス監視カメラフィードに接続。'
  },
  {
    id: 'init-2',
    type: 'FOLLOW',
    timestamp: '12:04:15',
    en: 'Writer "UTAH" is now tracking NDS Crew profile.',
    jp: 'ライター「UTAH」がNDSクルーのプロフィールを追跡中。'
  },
  {
    id: 'init-3',
    type: 'LIKE',
    timestamp: '12:04:19',
    en: 'STREET piece #942 in Shinjuku received 12 new likes.',
    jp: '新宿のストリート作品#942が新たに12件の「いいね」を獲得。'
  },
  {
    id: 'init-4',
    type: 'COMMENT',
    timestamp: '12:04:25',
    en: 'Writer "COPE2" left a comment: "Authentic Bronx throwups!"',
    jp: 'ライター「COPE2」がコメントを残しました：「本物のブロンクス・スローアップだ！」'
  }
];

const WRITERS = ['UTAH', 'ETHER', 'FUZI', 'MOSES', 'TAPS', 'TOX', 'SENTO', 'BLADE', 'REVOK', 'SABER', 'Earsnot', 'Katsu', 'NoseGo', 'Zephyr', 'Dondi'];
const CITIES = ['Tokyo / 東京', 'Berlin / ベルリン', 'Paris / パリ', 'New York / ニューヨーク', 'Osaka / 大阪', 'London / ロンドン'];
const CREWS = ['NDS CREW', 'TPK', '1UP', 'MSK', 'SDF', 'MTA', 'CAC'];

export default function ActivityLog({ langMode }: ActivityLogProps) {
  const [logs, setLogs] = useState<NotificationItem[]>(INITIAL_LOGS);
  const containerRef = useRef<HTMLDivElement>(null);

  const renderText = (en: string, jp: string) => {
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} // ${jp}`;
  };

  useEffect(() => {
    // Auto scroll the console to the bottom on new logs
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    const generateRandomActivity = () => {
      const now = new Date();
      const timestamp = now.toTimeString().split(' ')[0];
      const randType = (['LIKE', 'COMMENT', 'FOLLOW', 'BOMB'] as const)[Math.floor(Math.random() * 4)];
      
      const writer = WRITERS[Math.floor(Math.random() * WRITERS.length)];
      const targetWriter = WRITERS[Math.floor(Math.random() * WRITERS.length)];
      const city = CITIES[Math.floor(Math.random() * CITIES.length)];
      const crew = CREWS[Math.floor(Math.random() * CREWS.length)];

      let en = '';
      let jp = '';

      if (randType === 'LIKE') {
        en = `Writer "${writer}" liked a fresh piece by "${targetWriter}" in ${city.split(' / ')[0]}.`;
        jp = `ライター「${writer}」が${city.split(' / ')[1]}の「${targetWriter}」の最新作に「いいね」しました。`;
      } else if (randType === 'COMMENT') {
        const comments = [
          'Vandalism is beautiful!',
          'Pure ignorant style burner!',
          'Clean line work, pure static!',
          'Nice color fill, 100% anti-style.',
          'Underground pressure is real!'
        ];
        const commentsJp = [
          'ヴァンダリズムは美しい！',
          '純粋なイグノラント・スタイルの傑作！',
          'きれいなラインワーク、完全な静寂！',
          'いい配色だ、100%アンチスタイル。',
          'アンダーグラウンドの圧力がリアル！'
        ];
        const idx = Math.floor(Math.random() * comments.length);
        en = `Writer "${writer}" commented: "${comments[idx]}" on "${targetWriter}" pieces.`;
        jp = `ライター「${writer}」が「${targetWriter}」の作品に「${commentsJp[idx]}」とコメントしました。`;
      } else if (randType === 'FOLLOW') {
        en = `Writer "${writer}" started following crew "${crew}" updates.`;
        jp = `ライター「${writer}」がクルー「${crew}」のアップデートの追跡を開始しました。`;
      } else {
        en = `BOMB SQUAD REPORT: Heavy aerosol bomb detected in ${city.split(' / ')[0]} underpass by "${writer}".`;
        jp = `ボム分隊警報：${city.split(' / ')[1]}の地下道で「${writer}」による強力なエアゾールボムを検知。`;
      }

      const newLog: NotificationItem = {
        id: `log-${Date.now()}-${Math.random()}`,
        type: randType,
        timestamp,
        en,
        jp
      };

      setLogs(prev => {
        const nextLogs = [...prev, newLog];
        if (nextLogs.length > 15) {
          return nextLogs.slice(nextLogs.length - 15);
        }
        return nextLogs;
      });
    };

    // Set interval to push simulated updates every 4.5 seconds
    const interval = setInterval(generateRandomActivity, 4500);
    return () => clearInterval(interval);
  }, []);

  const getLogTag = (type: NotificationItem['type']) => {
    switch (type) {
      case 'LIKE':
        return {
          icon: <Heart className="w-3.5 h-3.5 text-neonmagenta fill-neonmagenta shrink-0 animate-pulse" />,
          label: 'LIKE',
          color: 'text-neonmagenta bg-neonmagenta/10 border-neonmagenta/30'
        };
      case 'COMMENT':
        return {
          icon: <MessageSquare className="w-3.5 h-3.5 text-acidgreen shrink-0" />,
          label: 'COMMENT',
          color: 'text-acidgreen bg-acidgreen/10 border-acidgreen/30'
        };
      case 'FOLLOW':
        return {
          icon: <UserPlus className="w-3.5 h-3.5 text-blue-400 shrink-0" />,
          label: 'FOLLOW',
          color: 'text-blue-400 bg-blue-400/10 border-blue-400/30'
        };
      default:
        return {
          icon: <Flame className="w-3.5 h-3.5 text-fluoorange shrink-0 animate-bounce" />,
          label: 'BOMB',
          color: 'text-fluoorange bg-fluoorange/10 border-fluoorange/30'
        };
    }
  };

  return (
    <div id="activity-log-component" className="bg-neutral-950 border-t-4 border-black p-4 font-mono select-none relative overflow-hidden">
      {/* Aesthetic CRT scanline overlays */}
      <div className="absolute inset-0 halftone-bg opacity-5 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch gap-4">
        {/* Header Label with spinning radar icon */}
        <div className="flex items-center gap-3 shrink-0 lg:border-r border-neutral-800 lg:pr-6">
          <div className="relative">
            <Radio className="w-5 h-5 text-acidgreen animate-pulse" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-acidgreen rounded-full animate-ping"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-acidgreen rounded-full"></span>
              <span className="text-white text-xs font-black uppercase tracking-widest">
                {renderText('STREET NETWORK RADER', 'ストリート・ネットワーク・レーダー')}
              </span>
            </div>
            <p className="text-[9px] text-neutral-500 uppercase mt-0.5">
              {renderText('Real-Time Aerosol Telemetry Feed', 'リアルタイムエアゾール検知ストリーム')}
            </p>
          </div>
        </div>

        {/* Scrolling Console Area */}
        <div 
          ref={containerRef}
          className="flex-1 min-h-[70px] max-h-[110px] overflow-y-auto border border-neutral-800 bg-black/80 p-2 space-y-1.5 rounded scrollbar-thin scroll-smooth text-left"
        >
          {logs.map((log) => {
            const tag = getLogTag(log.type);
            return (
              <div 
                key={log.id} 
                className="flex items-start md:items-center gap-2 text-[10px] leading-tight transition-all duration-150 animate-fade-in border-b border-neutral-900 pb-1 last:border-0"
              >
                {/* Timestamp */}
                <span className="text-neutral-600 text-[9px] shrink-0 font-mono tracking-tighter">[{log.timestamp}]</span>

                {/* Event Badge */}
                <span className={`px-1.5 py-0.5 border text-[8px] font-black uppercase flex items-center gap-1 leading-none rounded shrink-0 ${tag.color}`}>
                  {tag.icon}
                  <span>{tag.label}</span>
                </span>

                {/* Log message */}
                <span className="text-neutral-300 font-mono flex-1">
                  {renderText(log.en, log.jp)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
