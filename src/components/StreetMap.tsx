import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Shield, Send, Layers, HelpCircle, Check } from 'lucide-react';
import { Category } from '../types';

interface StreetPin {
  id: string;
  city: 'Tokyo' | 'Berlin' | 'Paris';
  title: string;
  titleJp: string;
  x: number; // 0 to 11
  y: number; // 0 to 11
  author: string;
  crew: string;
  category: Category;
  description: string;
  descriptionJp: string;
  timestamp: string;
}

const DEFAULT_PINS: StreetPin[] = [
  // Tokyo sector pins
  {
    id: 'pin_t1',
    city: 'Tokyo',
    title: 'SHIBUYA UNDERPASS SILVER BLAST',
    titleJp: '渋谷アンダーパス・シルバーブラスト',
    x: 3,
    y: 4,
    author: 'GHOST_156',
    crew: '156 CREW',
    category: 'STREET',
    description: 'High pressure fat cap silver burner. Quick 2-minute run before the metro sector security sweep.',
    descriptionJp: '高圧ファットキャップ・シルバーバーナー。地下鉄保安セクターの巡回前、わずか2分の強行。',
    timestamp: '2h ago'
  },
  {
    id: 'pin_t2',
    city: 'Tokyo',
    title: 'SHINJUKU VENTILATION SHAFTS',
    titleJp: '新宿換気口・ハンドスタイル',
    x: 8,
    y: 2,
    author: 'MUD_ONE',
    crew: 'NDS',
    category: 'STYLE',
    description: 'Messy handstyle markers directly on concrete ventilation structures. Raw street vandalism.',
    descriptionJp: 'コンクリート換気構造物への汚いハンドスタイル。生々しいストリート・ヴァンダリズム。',
    timestamp: '1d ago'
  },
  // Berlin sector pins
  {
    id: 'pin_b1',
    city: 'Berlin',
    title: 'KREUZBERG ABANDONED POWER HOUSE',
    titleJp: 'クロイツベルク・廃発電所アート',
    x: 5,
    y: 5,
    author: 'REBEL_ONE',
    crew: 'RAW',
    category: 'IGNORANT STYLE',
    description: 'Massive ignorant style mural celebrating beautiful chaos. Scaffolding climbing required.',
    descriptionJp: '美しいカオスを讃える巨大なイグノラント・スタイル。足場を登っての制作。',
    timestamp: '3d ago'
  },
  {
    id: 'pin_b2',
    city: 'Berlin',
    title: 'WARSCHAUER STRASSE SHUTTERS',
    titleJp: 'ヴァルシャウアー通り・シャッター爆撃',
    x: 2,
    y: 8,
    author: 'SAKE',
    crew: 'FTW',
    category: 'STYLE',
    description: 'Chrome bomb with thick black borders. Stands tall against commercial gallery noise.',
    descriptionJp: '太い黒い縁取りのクロームボム。ギャラリーの雑音に対抗してそびえ立つ。',
    timestamp: '4h ago'
  },
  // Paris sector pins
  {
    id: 'pin_p1',
    city: 'Paris',
    title: 'METRO LINE 13 ROOF RUN',
    titleJp: '地下鉄13号線ルーフ・ラン',
    x: 6,
    y: 3,
    author: 'FUZI',
    crew: 'TPK',
    category: 'IGNORANT STYLE',
    description: 'Original Ignorant Style stencil and tag signatures. Visible from transit lines.',
    descriptionJp: 'オリジナルのイグノラント・スタイル・ステンシルと署名。運行ラインから確認可能。',
    timestamp: '12h ago'
  },
  {
    id: 'pin_p2',
    city: 'Paris',
    title: 'BELLEVILLE ALLEYWAY SCRAWLS',
    titleJp: 'ベルヴィル路地裏・スクロール',
    x: 9,
    y: 7,
    author: 'MUD_ONE',
    crew: 'NDS',
    category: 'FANZINE',
    description: 'Paste-up poster containing previews of upcoming photocopy zine issue #4.',
    descriptionJp: '次号コピーZINE第4号のプレビューを含む貼り付けポスター。',
    timestamp: '2d ago'
  }
];

interface StreetMapProps {
  langMode: 'both' | 'en' | 'jp';
  currentUserTag?: string;
}

export default function StreetMap({ langMode, currentUserTag = 'GUEST_WRITER' }: StreetMapProps) {
  const [selectedCity, setSelectedCity] = useState<'Tokyo' | 'Berlin' | 'Paris'>('Tokyo');
  const [pins, setPins] = useState<StreetPin[]>(() => {
    const saved = localStorage.getItem('antistylerz_street_pins');
    return saved ? JSON.parse(saved) : DEFAULT_PINS;
  });

  const [hoveredPin, setHoveredPin] = useState<StreetPin | null>(null);
  const [selectedPin, setSelectedPin] = useState<StreetPin | null>(null);
  
  // Grid coordinates creation panel state
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCrew, setNewCrew] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('STREET');
  const [newDesc, setNewDesc] = useState('');
  const [justPinned, setJustPinned] = useState(false);

  useEffect(() => {
    localStorage.setItem('antistylerz_street_pins', JSON.stringify(pins));
  }, [pins]);

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const GRID_SIZE = 12; // 12x12 Grid map

  const currentPins = pins.filter((pin) => pin.city === selectedCity);

  const handleCellClick = (x: number, y: number) => {
    // Check if there is an existing pin on this cell
    const existingPin = currentPins.find((p) => p.x === x && p.y === y);
    if (existingPin) {
      setSelectedPin(existingPin);
      setSelectedCell(null);
    } else {
      setSelectedCell({ x, y });
      setSelectedPin(null);
      // Clear forms
      setNewTitle('');
      setNewDesc('');
      setNewCrew('');
    }
  };

  const handleCreatePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCell || !newTitle.trim()) return;

    const customPin: StreetPin = {
      id: `pin_${Date.now()}`,
      city: selectedCity,
      title: newTitle.toUpperCase(),
      titleJp: newTitle,
      x: selectedCell.x,
      y: selectedCell.y,
      author: currentUserTag === 'GUEST' ? 'GUEST_WRITER' : currentUserTag,
      crew: newCrew.trim() ? newCrew.toUpperCase() : 'IND',
      category: newCategory,
      description: newDesc.trim() || 'Raw street tag slapped on this sector coordinate grid.',
      descriptionJp: newDesc.trim() || 'セクター座標グリッド上に貼られたストリートタグ。',
      timestamp: 'Just now'
    };

    setPins((prev) => [...prev, customPin]);
    setSelectedPin(customPin);
    setSelectedCell(null);
    setJustPinned(true);
    setTimeout(() => setJustPinned(false), 3000);
  };

  // Helper colors for categories on map pins
  const getCategoryColor = (cat: Category) => {
    switch (cat) {
      case 'STYLE':
        return 'bg-acidgreen text-black border-acidgreen';
      case 'BLACK BOOK':
        return 'bg-neonmagenta text-white border-neonmagenta';
      case 'STREET':
        return 'bg-fluoorange text-black border-fluoorange';
      case 'IGNORANT STYLE':
        return 'bg-yellow-400 text-black border-yellow-400';
      case 'FANZINE':
        return 'bg-white text-black border-white';
      default:
        return 'bg-neutral-500 text-white border-neutral-500';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8 font-mono">
      {/* Introduction & City Selector */}
      <div className="bg-neutral-900 border-4 border-black p-5 md:p-6 shadow-brutal flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-acidgreen/5 rounded-full blur-2xl pointer-events-none"></div>
        <div>
          <h2 className="font-graffiti-header text-3xl text-acidgreen tracking-widest flex items-center gap-2">
            <MapPin className="w-6 h-6 animate-bounce" />
            {renderText('GRID STREET SECTORS', 'ストリートグリッド・セクター')}
          </h2>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            {renderText(
              'Interactive tactical map grid. Track anti-style bombings, raw handstyles, and paste-up tags. Click on empty grid coordinate cells to claim territory.',
              'インタラクティブな戦術マップグリッド。アンチスタイルの爆撃、生のハンドスタイル、ポスターを追跡。空いている座標をクリックしてテリトリーを主張せよ。'
            )}
          </p>
        </div>

        {/* City Selector Buttons */}
        <div className="flex border-2 border-black bg-neutral-950 p-1 font-black shadow-brutal w-full md:w-auto overflow-x-auto shrink-0">
          {(['Tokyo', 'Berlin', 'Paris'] as const).map((city) => (
            <button
              key={city}
              id={`map-city-${city}`}
              onClick={() => {
                setSelectedCity(city);
                setSelectedPin(null);
                setSelectedCell(null);
              }}
              className={`flex-1 md:flex-none px-4 py-1.5 text-xs font-black uppercase transition-all ${
                selectedCity === city
                  ? 'bg-acidgreen text-black border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                  : 'text-neutral-500 hover:text-white'
              }`}
            >
              {city === 'Tokyo' ? renderText('TOKYO', '東京') : city === 'Berlin' ? renderText('BERLIN', 'ベルリン') : renderText('PARIS', 'パリ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Visual Grid Map */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-black border-4 border-black p-4 relative shadow-brutal overflow-hidden select-none">
            
            {/* Horizontal & Vertical grid border lines header */}
            <div className="flex justify-between text-[9px] text-neutral-600 mb-2 border-b border-neutral-800 pb-1">
              <span>SYS_COORDINATES_V1.1</span>
              <span className="uppercase">{selectedCity} SECTOR MAP</span>
            </div>

            {/* Dotted sector canvas and coordinate lines */}
            <div className="grid grid-cols-12 gap-1 relative bg-neutral-950 p-2 border-2 border-neutral-900 rounded">
              
              {/* Background grid line patterns */}
              <div className="absolute inset-0 halftone-bg opacity-10 pointer-events-none"></div>

              {/* Draw cells */}
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
                const x = index % GRID_SIZE;
                const y = Math.floor(index / GRID_SIZE);

                // Find if a pin exists at this coordinate
                const cellPin = currentPins.find((p) => p.x === x && p.y === y);
                const isSelectedCell = selectedCell?.x === x && selectedCell?.y === y;
                const isSelectedPin = selectedPin?.id === cellPin?.id;

                return (
                  <div
                    key={index}
                    onClick={() => handleCellClick(x, y)}
                    onMouseEnter={() => cellPin && setHoveredPin(cellPin)}
                    onMouseLeave={() => setHoveredPin(null)}
                    className={`aspect-square border border-neutral-900/40 hover:border-acidgreen/40 cursor-pointer flex items-center justify-center relative transition-all ${
                      isSelectedCell
                        ? 'bg-fluoorange/20 border-fluoorange scale-[0.95] ring-2 ring-fluoorange'
                        : cellPin
                        ? isSelectedPin
                          ? 'bg-neonmagenta/20 scale-[0.95]'
                          : 'bg-neutral-900 hover:bg-neutral-800'
                        : 'bg-neutral-950/60 hover:bg-neutral-900'
                    }`}
                  >
                    {/* Small grid coordinate label invisible or subtle at bottom right */}
                    <span className="absolute bottom-0.5 right-0.5 text-[6px] text-neutral-700 pointer-events-none font-mono">
                      {x},{y}
                    </span>

                    {/* Pin visual markers */}
                    {cellPin && (
                      <div className="relative flex items-center justify-center">
                        <div className={`w-3.5 h-3.5 md:w-5 md:h-5 rounded-full flex items-center justify-center border-2 border-black font-extrabold text-[8px] md:text-[10px] shadow-brutal animate-pulse ${
                          cellPin.category === 'STYLE'
                            ? 'bg-acidgreen text-black'
                            : cellPin.category === 'BLACK BOOK'
                            ? 'bg-neonmagenta text-white'
                            : cellPin.category === 'STREET'
                            ? 'bg-fluoorange text-black'
                            : cellPin.category === 'IGNORANT STYLE'
                            ? 'bg-yellow-400 text-black'
                            : 'bg-white text-black'
                        }`}>
                          X
                        </div>
                        {/* Ping radar wave for fresh pin */}
                        {cellPin.timestamp === 'Just now' && (
                          <div className="absolute inset-0 rounded-full border-2 border-acidgreen animate-ping opacity-75"></div>
                        )}
                      </div>
                    )}

                    {/* Selected cell marker */}
                    {isSelectedCell && (
                      <Plus className="w-4 h-4 text-fluoorange animate-spin" />
                    )}
                  </div>
                );
              })}

            </div>

            {/* Radar Coordinates Guide Footnote */}
            <div className="mt-3 flex justify-between items-center text-[10px] text-neutral-500 font-mono">
              <div className="flex gap-4">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-acidgreen rounded-full"></span>
                  STYLE
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-fluoorange rounded-full"></span>
                  STREET BOMB
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-neonmagenta rounded-full"></span>
                  BLACK BOOK
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                  IGNORANT
                </span>
              </div>
              <span className="hidden sm:inline">CLAIM COORDS TO LEAVE MARK</span>
            </div>

          </div>
        </div>

        {/* Right 1 Column: Dossier Details & Pin Creator Panel */}
        <div className="space-y-6">
          {/* Pinned Artwork info box */}
          {selectedPin ? (
            <div className="bg-neutral-900 border-4 border-black p-5 shadow-brutal relative">
              <div className="absolute top-0 right-0 w-12 h-1.5 bg-neonmagenta"></div>
              
              <div className="flex justify-between items-center border-b border-neutral-800 pb-2 mb-3">
                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                  COORD SECTOR [{selectedPin.x}, {selectedPin.y}]
                </span>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 border border-black ${getCategoryColor(selectedPin.category)}`}>
                  {selectedPin.category}
                </span>
              </div>

              <h3 className="font-graffiti-header text-lg md:text-xl text-white tracking-wide break-words">
                {renderText(selectedPin.title, selectedPin.titleJp)}
              </h3>

              <div className="mt-3 space-y-2.5 text-xs text-neutral-400 font-mono">
                <div className="flex justify-between bg-black/40 p-2 border border-neutral-800">
                  <span>{renderText('WRITER TAG', 'ライタータグ')}:</span>
                  <span className="text-acidgreen font-black">{selectedPin.author}</span>
                </div>
                <div className="flex justify-between bg-black/40 p-2 border border-neutral-800">
                  <span>{renderText('CREW RELATION', '所属クルー')}:</span>
                  <span className="text-fluoorange font-black">[{selectedPin.crew}]</span>
                </div>
                <div className="bg-black/80 p-3 border border-neutral-850 text-neutral-300 mt-2 leading-relaxed">
                  <p>{renderText(selectedPin.description, selectedPin.descriptionJp)}</p>
                </div>
                <div className="text-[9px] text-neutral-600 text-right mt-1 font-bold">
                  LOGGED_STAMP // {selectedPin.timestamp}
                </div>
              </div>

              <button
                onClick={() => setSelectedPin(null)}
                className="w-full mt-4 bg-neutral-800 text-white font-bold border-2 border-black text-xs py-1.5 uppercase hover:bg-neutral-700 shadow-brutal"
              >
                {renderText('CLEAR SELECTION', '選択を解除')}
              </button>
            </div>
          ) : selectedCell ? (
            /* PIN NEW ARTWORK PANEL */
            <div className="bg-neutral-900 border-4 border-black p-5 shadow-brutal relative animate-fade-in">
              <div className="absolute top-0 right-0 w-12 h-1.5 bg-fluoorange animate-pulse"></div>

              <h3 className="font-graffiti-header text-lg text-fluoorange border-b border-neutral-800 pb-2 mb-4">
                {renderText('CLAIM SECTOR', 'セクターを占領する')} [{selectedCell.x}, {selectedCell.y}]
              </h3>

              <form onSubmit={handleCreatePin} className="space-y-4">
                {/* Artwork Title */}
                <div>
                  <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                    {renderText('ARTWORK NAME / TAG NAME', '作品名 / タグ名')} *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={35}
                    placeholder="e.g. SHIBUYA CHROME RUN"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-neutral-950 text-white font-mono text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen uppercase"
                  />
                </div>

                {/* Crew Tag */}
                <div>
                  <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                    {renderText('CREW (OPTIONAL)', '所属クルー (任意)')}
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. TPK"
                    value={newCrew}
                    onChange={(e) => setNewCrew(e.target.value)}
                    className="w-full bg-neutral-950 text-white font-mono text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen uppercase"
                  />
                </div>

                {/* Category Selector */}
                <div>
                  <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                    {renderText('STYLE METHOD', 'スタイル方法')}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Category)}
                    className="w-full bg-neutral-950 text-white font-mono text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                  >
                    <option value="STREET">STREET / WALLS</option>
                    <option value="STYLE">STYLE / WILDSTYLE</option>
                    <option value="IGNORANT STYLE">IGNORANT STYLE</option>
                    <option value="BLACK BOOK">BLACK BOOK</option>
                    <option value="FANZINE">FANZINE / POSTERS</option>
                  </select>
                </div>

                {/* Brief description */}
                <div>
                  <label className="text-[10px] text-neutral-400 font-bold uppercase block mb-1">
                    {renderText('DESPATCH MISSION REPORT', 'ミッションレポート・状況')}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={120}
                    placeholder="Quick raw description of the bombing run..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-neutral-950 text-white font-mono text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCell(null)}
                    className="flex-1 bg-neutral-800 text-neutral-400 font-bold border-2 border-black text-xs py-2 uppercase hover:text-white"
                  >
                    {renderText('CANCEL', '戻る')}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-fluoorange text-black font-black border-2 border-black text-xs py-2 uppercase hover:bg-fluoorange/90 shadow-brutal flex items-center justify-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>{renderText('PIN ART', 'ピンを打つ')}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* DEFAULT EMPTY INFORMATION BLOCK */
            <div className="bg-neutral-900 border-4 border-black p-5 shadow-brutal text-center space-y-4">
              <div className="w-12 h-12 bg-black border border-neutral-800 rounded-full flex items-center justify-center mx-auto text-neutral-400">
                <HelpCircle className="w-6 h-6 text-neutral-500" />
              </div>
              <div>
                <h3 className="font-graffiti-header text-base text-white uppercase">
                  {renderText('TACTICAL SECTOR HUD', 'セクターハドシステム')}
                </h3>
                <p className="text-[11px] text-neutral-500 font-mono mt-1 leading-relaxed">
                  {renderText(
                    'No coordinate cell selected. Hover on existing coordinates marked with "X" to audit crew footprints, or select any empty grid block to claim turf and pin your art.',
                    '座標セルが選択されていません。「X」マークの付いた既存の座標にホバーして活動フットプリントを監査するか、空いているグリッドブロックを選択して領土を主張し、ピンを打ちましょう。'
                  )}
                </p>
              </div>

              {justPinned && (
                <div className="bg-acidgreen/20 border border-acidgreen text-acidgreen p-2 text-xs flex items-center justify-center gap-1.5 font-bold animate-pulse">
                  <Check className="w-4 h-4" />
                  <span>{renderText('TERRITORY CLAIMED SUCCESS', 'テリトリー主張完了')}</span>
                </div>
              )}
            </div>
          )}

          {/* Quick HUD Metrics */}
          <div className="bg-black border border-neutral-800 p-4 space-y-3 font-mono text-xs text-neutral-400">
            <span className="text-[9px] text-neutral-600 font-black uppercase block border-b border-neutral-900 pb-1">
              TACTICAL_INFO_FEED_AISTUDIO
            </span>
            <div className="flex justify-between">
              <span>{renderText('ACTIVE TRACKED PINS', 'アクティブピン数')}:</span>
              <span className="text-white font-bold">{pins.length}</span>
            </div>
            <div className="flex justify-between">
              <span>{renderText('SECTOR SATURATION', 'セクター飽和度')}:</span>
              <span className="text-acidgreen font-bold">
                {((pins.length / (GRID_SIZE * GRID_SIZE)) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span>{renderText('AUTHORIZED WRITER', '認証済ライター')}:</span>
              <span className="text-fluoorange font-black">@{currentUserTag}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
