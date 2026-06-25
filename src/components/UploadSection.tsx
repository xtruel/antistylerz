import React, { useState, useRef, useEffect } from 'react';
import { Upload, Camera, Tag, DollarSign, Image as ImageIcon, Sparkles, Check, Paintbrush, Trash2 } from 'lucide-react';
import { Category } from '../types';

interface UploadSectionProps {
  onAddPost: (newPostData: {
    title: string;
    content: string;
    category: Category;
    imageUrl: string;
    drawnTagUrl?: string;
    price?: number;
    tags: string[];
  }) => void;
  langMode: 'both' | 'en' | 'jp';
}

export default function UploadSection({
  onAddPost,
  langMode
}: UploadSectionProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<Category>('STYLE');
  const [imageUrl, setImageUrl] = useState('');
  const [price, setPrice] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [isForSale, setIsForSale] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Digital Spray Can States
  const [isSprayActive, setIsSprayActive] = useState(false);
  const [sprayColor, setSprayColor] = useState('#39FF14'); // Default Acid Green
  const [sprayWidth, setSprayWidth] = useState(14); // Thickness cap
  const [drawnTag, setDrawnTag] = useState<string | undefined>(undefined);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, visible: false });
  const [isDrawing, setIsDrawing] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sticker & Frame customization state
  const [selectedBorder, setSelectedBorder] = useState<'none' | 'acid' | 'staple' | 'caution' | 'tape'>('none');
  const [selectedSplatter, setSelectedSplatter] = useState<'none' | 'light' | 'heavy'>('none');
  const [selectedDecal, setSelectedDecal] = useState<'none' | 'raw' | 'approved' | 'warning' | 'antisystem'>('none');

  // Preset graffiti images to make it super easy for testing
  const presets = [
    { name: 'Acid Bomb', url: 'https://images.unsplash.com/photo-1544006659-f0b21f04cb1d?auto=format&fit=crop&w=800&q=80' },
    { name: 'Concrete Tag', url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80' },
    { name: 'Neon Slime', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80' }
  ];

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  // Spray painting particle algorithm
  const drawSpray = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, width: number) => {
    ctx.fillStyle = color;
    const radius = width;
    const density = Math.min(50, Math.floor(width * 3)); // Splatters density based on cap width
    for (let i = 0; i < density; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 1.6) * radius; // Dense at center, sparse splatters outwards
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      
      // Randomize splatter size to mimic gas pressure
      const size = Math.random() > 0.7 ? 1.5 : 1;
      ctx.fillRect(px, py, size, size);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSpray(ctx, x, y, sprayColor, sprayWidth);
    const dataUrl = canvas.toDataURL('image/png');
    setDrawnTag(dataUrl);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Track cursor location for the CSS overlay
    setCursorPos({ x, y, visible: true });

    if (!isDrawing) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSpray(ctx, x, y, sprayColor, sprayWidth);
    const dataUrl = canvas.toDataURL('image/png');
    setDrawnTag(dataUrl);
  };

  const handleCanvasTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSpray(ctx, x, y, sprayColor, sprayWidth);
    const dataUrl = canvas.toDataURL('image/png');
    setDrawnTag(dataUrl);
  };

  const handleCanvasTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    if (!isDrawing) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSpray(ctx, x, y, sprayColor, sprayWidth);
    const dataUrl = canvas.toDataURL('image/png');
    setDrawnTag(dataUrl);
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDrawnTag(undefined);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    // Simulate drop: pick a preset image randomly as "uploaded" file
    const randomPreset = presets[Math.floor(Math.random() * presets.length)].url;
    setImageUrl(randomPreset);
    handleClearCanvas();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const randomPreset = presets[Math.floor(Math.random() * presets.length)].url;
    setImageUrl(randomPreset);
    handleClearCanvas();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final tags list
    const tags = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    onAddPost({
      title,
      content,
      category,
      imageUrl: imageUrl || presets[0].url,
      drawnTagUrl: drawnTag,
      price: isForSale ? parseFloat(price) || undefined : undefined,
      tags
    });

    setUploadSuccess(true);
  };

  const handleResetForm = () => {
    setTitle('');
    setContent('');
    setCategory('STYLE');
    setImageUrl('');
    setPrice('');
    setTagInput('');
    setIsForSale(false);
    setUploadSuccess(false);
    setSelectedBorder('none');
    setSelectedSplatter('none');
    setSelectedDecal('none');
    setDrawnTag(undefined);
    setIsSprayActive(false);
  };

  return (
    <div className="max-w-xl mx-auto p-4 md:p-6 font-mono">
      <div className="bg-neutral-900 border-4 border-black p-6 shadow-brutal relative overflow-hidden">
        
        {/* Header decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-acidgreen/5 rounded-full blur-2xl pointer-events-none"></div>

        {!uploadSuccess ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-b-2 border-black pb-3 flex items-center gap-2">
              <Upload className="w-6 h-6 text-acidgreen" />
              <h2 className="font-graffiti-header text-2xl text-white tracking-widest">
                {renderText('TRANSMIT WORK', '作品アップロード')}
              </h2>
            </div>

            {/* DRAG AND DROP FILE UPLOAD AREA */}
            <div className="space-y-2">
              <label className="text-xs text-neutral-400 uppercase tracking-wider block">
                {renderText('1. ARTWORK MEDIA ATTACHMENT', '1. アートワーク・メディアの添付')}
              </label>

              <div
                id="drag-drop-area"
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-4 border-dashed p-6 text-center transition-colors relative cursor-pointer ${
                  dragActive ? 'border-acidgreen bg-neutral-950' : 'border-neutral-700 hover:border-neutral-500'
                }`}
              >
                <input
                  id="file-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <label htmlFor="file-upload-input" className="cursor-pointer space-y-2 block">
                  <Camera className="w-8 h-8 text-neutral-500 mx-auto" />
                  <div className="text-xs text-neutral-300">
                    {renderText('DRAG & DROP STREET PHOTO HERE OR CLICK TO BROWSE', 'ストリート写真をここにドラッグ＆ドロップ、またはクリックして参照')}
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    PNG, JPG, GIF (MAX 5MB)
                  </div>
                </label>
              </div>

              {/* URL or Presets fallback */}
              <div className="space-y-2 pt-2 bg-black/30 p-3 border border-neutral-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-neutral-400 block uppercase">
                    {renderText('OR USE AN INSTANT PRESET PHOTO FOR TESTING', 'またはテスト用のクイックプリセット写真を使用:')}
                  </span>
                </div>
                <div className="flex gap-2">
                  {presets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      id={`preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => setImageUrl(preset.url)}
                      className={`flex-1 py-1 text-[10px] font-bold border ${
                        imageUrl === preset.url
                          ? 'bg-acidgreen text-black border-black font-extrabold'
                          : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <label className="text-[9px] text-neutral-500 block mb-1">
                    {renderText('OR ENTER DIRECT IMAGE URL LINK', 'または直接画像のURLリンクを入力')}
                  </label>
                  <input
                    id="image-url-input"
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                  />
                </div>
              </div>
            </div>

            {/* STICKER CREATOR / CUSTOMIZER WORKBENCH */}
            {imageUrl && (
              <div id="sticker-creator-module" className="bg-black/50 border-2 border-black p-4 space-y-4 shadow-brutal relative">
                <div className="absolute top-0 right-0 bg-acidgreen text-black text-[9px] font-black uppercase px-2 py-0.5 border-b border-l border-black">
                  LIVE WORKBENCH // ライブ編集
                </div>
                
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-neutral-800 pb-2">
                  <Sparkles className="w-4 h-4 text-acidgreen animate-pulse" />
                  <span>{renderText('STICKER CREATOR & BORDER LAB', 'ステッカー・フレーム加工')}</span>
                </h3>

                {/* Live Styled Preview Container */}
                <div className="relative flex justify-center bg-neutral-950 p-6 border-2 border-black overflow-hidden select-none">
                  <div className="absolute inset-0 photocopy-texture opacity-30 pointer-events-none"></div>

                  {/* Frame Wrapper based on selection */}
                  <div 
                    id="sticker-preview-frame-wrapper"
                    className={`relative max-w-[240px] w-full aspect-square bg-black overflow-hidden transition-all duration-300 ${
                      selectedBorder === 'acid' 
                        ? 'border-8 border-acidgreen shadow-[0_0_15px_rgba(57,255,20,0.5)]' 
                        : selectedBorder === 'staple' 
                        ? 'border-[12px] border-zinepaper shadow-brutal' 
                        : selectedBorder === 'caution' 
                        ? 'border-8 border-yellow-500' 
                        : selectedBorder === 'tape' 
                        ? 'border-2 border-neutral-600' 
                        : 'border border-neutral-800'
                    }`}
                  >
                    {/* Caution stripes wrapper simulation */}
                    {selectedBorder === 'caution' && (
                      <div className="absolute inset-0 border-4 border-dashed border-black z-10 pointer-events-none"></div>
                    )}

                    {/* Duct tape corners simulation */}
                    {selectedBorder === 'tape' && (
                      <>
                        <div className="absolute top-[-4px] left-[-4px] w-10 h-4 bg-neutral-400 opacity-85 border border-neutral-600 rotate-[-40deg] z-10 shadow-sm"></div>
                        <div className="absolute bottom-[-4px] right-[-4px] w-10 h-4 bg-neutral-400 opacity-85 border border-neutral-600 rotate-[-40deg] z-10 shadow-sm"></div>
                      </>
                    )}

                    {/* Stapled paper corners simulation */}
                    {selectedBorder === 'staple' && (
                      <>
                        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-4 h-1 bg-zinc-400 border border-zinc-600 z-10"></div>
                        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-1 bg-zinc-400 border border-zinc-600 z-10"></div>
                      </>
                    )}

                    {/* Splatters simulation on top of image */}
                    {selectedSplatter === 'light' && (
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,#39FF14_4px,transparent_4px),radial-gradient(circle_at_70%_80%,#39FF14_3px,transparent_3px)] opacity-60 z-10 pointer-events-none"></div>
                    )}
                    {selectedSplatter === 'heavy' && (
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#FF007F_8px,transparent_8px),radial-gradient(circle_at_20%_70%,#FF007F_5px,transparent_5px),radial-gradient(circle_at_80%_20%,#FF007F_12px,transparent_12px)] opacity-75 z-10 pointer-events-none">
                        <div className="absolute top-[40%] left-1/2 w-[3px] h-10 bg-neonmagenta"></div>
                        <div className="absolute top-[20%] right-[20%] w-[4px] h-14 bg-neonmagenta"></div>
                      </div>
                    )}

                    {/* Actual image */}
                    <img
                      src={imageUrl}
                      alt="Sticker Creator Preview"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />

                    {/* Interactive Canvas Overlay */}
                    {isSprayActive && (
                      <canvas
                        ref={canvasRef}
                        id="digital-can-canvas"
                        width={240}
                        height={240}
                        onMouseDown={handleCanvasMouseDown}
                        onMouseMove={handleCanvasMouseMove}
                        onMouseUp={() => setIsDrawing(false)}
                        onMouseLeave={() => {
                          setIsDrawing(false);
                          setCursorPos(prev => ({ ...prev, visible: false }));
                        }}
                        onTouchStart={handleCanvasTouchStart}
                        onTouchMove={handleCanvasTouchMove}
                        onTouchEnd={() => setIsDrawing(false)}
                        className="absolute inset-0 z-20 cursor-none w-full h-full"
                        style={{ touchAction: 'none' }}
                      />
                    )}

                    {/* CSS Tracked Spray Nozzle Cursor */}
                    {isSprayActive && cursorPos.visible && (
                      <div
                        id="digital-can-cursor"
                        className="absolute pointer-events-none z-30 rounded-full border border-dashed flex items-center justify-center transition-all duration-75 -translate-x-1/2 -translate-y-1/2"
                        style={{
                          left: `${cursorPos.x}px`,
                          top: `${cursorPos.y}px`,
                          width: `${sprayWidth * 2}px`,
                          height: `${sprayWidth * 2}px`,
                          borderColor: sprayColor,
                          boxShadow: `0 0 10px ${sprayColor}`,
                          backgroundColor: `${sprayColor}15`
                        }}
                      >
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sprayColor }}></div>
                      </div>
                    )}

                    {/* Stencil decals/stickers inside frame */}
                    {selectedDecal === 'raw' && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-acidgreen text-black border border-black font-mono text-[8px] font-black px-2 py-0.5 shadow-brutal rotate-[-3deg] uppercase z-10">
                        100% RAW STYLE
                      </div>
                    )}
                    {selectedDecal === 'approved' && (
                      <div className="absolute top-3 right-3 bg-black text-white border border-white font-mono text-[7px] font-black px-1.5 py-0.5 rounded-full rotate-[6deg] z-10">
                        ★ APPROVED BY NDS ★
                      </div>
                    )}
                    {selectedDecal === 'warning' && (
                      <div className="absolute bottom-3 left-3 bg-yellow-500 text-black border border-black font-mono text-[7px] font-black px-1.5 py-0.5 rotate-[12deg] z-10">
                        ☠ WARNING: IGNORANT ☠
                      </div>
                    )}
                    {selectedDecal === 'antisystem' && (
                      <div className="absolute top-3 left-3 bg-neonmagenta text-white border border-black font-mono text-[8px] font-black px-2 py-0.5 shadow-brutal rotate-[-8deg] uppercase z-10">
                        ANTI-SYSTEM
                      </div>
                    )}
                  </div>
                </div>

                {/* Digital Spray Can Workbench Controls */}
                <div className="bg-neutral-950 p-3 border border-neutral-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      id="toggle-spray-can-btn"
                      onClick={() => setIsSprayActive(!isSprayActive)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 border-black uppercase shadow-brutal hover:scale-105 transition-all ${
                        isSprayActive 
                          ? 'bg-acidgreen text-black font-extrabold' 
                          : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                      }`}
                    >
                      <Paintbrush className="w-4 h-4" />
                      <span>{renderText(isSprayActive ? 'SPRAY CAN ON' : 'ACTIVATE SPRAY CAN', isSprayActive ? 'デジタル缶 有効中' : 'デジタル缶を起動')}</span>
                    </button>

                    {isSprayActive && (
                      <button
                        type="button"
                        id="clear-spray-canvas-btn"
                        onClick={handleClearCanvas}
                        className="flex items-center gap-1 bg-neutral-900 border border-neutral-700 text-red-400 hover:text-red-500 text-[10px] uppercase font-bold px-2 py-1"
                        title="Reset Drawing"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{renderText('WIPE TAG', 'タグを消去')}</span>
                      </button>
                    )}
                  </div>

                  {isSprayActive && (
                    <div className="space-y-3 pt-2 border-t border-neutral-900 animate-fadeIn">
                      <p className="text-[10px] text-neutral-400 leading-relaxed font-mono">
                        {renderText(
                          '🎨 Click & Drag inside the preview image area above. Custom CSS tracks your spray nozzle to lay down a realistic digital aerosol tag.',
                          '🎨 プレビュー画像の内側をクリック＆ドラッグ。CSSカーソルトラッキングにより、選択したキャップ幅に合わせたリアルな噴射でタグ描きができます。'
                        )}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {/* Color Picker */}
                        <div>
                          <label className="text-[9px] text-neutral-500 block uppercase mb-1">SPRAY COLOR / スプレーカラー</label>
                          <div className="flex gap-1.5">
                            {[
                              { label: 'Acid', hex: '#39FF14' },
                              { label: 'Magenta', hex: '#FF007F' },
                              { label: 'NeonBlue', hex: '#00FFFF' },
                              { label: 'Chrome', hex: '#FFFFFF' },
                              { label: 'Black', hex: '#000000' }
                            ].map((col) => (
                              <button
                                key={col.hex}
                                type="button"
                                id={`spray-color-${col.label.toLowerCase()}`}
                                onClick={() => setSprayColor(col.hex)}
                                className={`w-6 h-6 rounded-full border-2 transition-all relative ${
                                  sprayColor === col.hex ? 'border-white scale-110' : 'border-black hover:scale-105'
                                }`}
                                style={{ backgroundColor: col.hex }}
                                title={col.label}
                              >
                                {sprayColor === col.hex && (
                                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-black mix-blend-difference">✓</span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Cap Selector / Width */}
                        <div>
                          <label className="text-[9px] text-neutral-500 block uppercase mb-1">SPRAY CAP WIDTH / ノズル幅</label>
                          <div className="flex gap-1">
                            {[
                              { label: 'Skinny', size: 6 },
                              { label: 'Medium', size: 14 },
                              { label: 'Fat', size: 26 }
                            ].map((cap) => (
                              <button
                                key={cap.label}
                                type="button"
                                id={`spray-cap-${cap.label.toLowerCase()}`}
                                onClick={() => setSprayWidth(cap.size)}
                                className={`flex-1 py-1 text-[9px] font-bold border ${
                                  sprayWidth === cap.size
                                    ? 'bg-neutral-100 text-black border-black font-extrabold'
                                    : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                                }`}
                              >
                                {cap.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Control Panel Buttons */}
                <div className="space-y-3">
                  {/* Row 1: Borders */}
                  <div>
                    <span className="text-[10px] text-neutral-400 block mb-1 uppercase">BORDERS / 外枠フレーム</span>
                    <div className="grid grid-cols-5 gap-1">
                      {(['none', 'acid', 'staple', 'caution', 'tape'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          id={`border-btn-${b}`}
                          onClick={() => setSelectedBorder(b)}
                          className={`py-1 text-[9px] uppercase border transition-colors font-bold leading-tight ${
                            selectedBorder === b
                              ? 'bg-acidgreen text-black border-black font-extrabold'
                              : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row 2: Splatters */}
                  <div>
                    <span className="text-[10px] text-neutral-400 block mb-1 uppercase">SPRAY TEXTURES / スプレー飛沫</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['none', 'light', 'heavy'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          id={`splatter-btn-${s}`}
                          onClick={() => setSelectedSplatter(s)}
                          className={`py-1 text-[9px] uppercase border transition-colors font-bold ${
                            selectedSplatter === s
                              ? 'bg-neonmagenta text-white border-black font-extrabold'
                              : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                          }`}
                        >
                          {s} splatter
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Row 3: Decals/Stamps */}
                  <div>
                    <span className="text-[10px] text-neutral-400 block mb-1 uppercase">DECALS & STAMPS / ステンシルスタンプ</span>
                    <div className="grid grid-cols-5 gap-1">
                      {(['none', 'raw', 'approved', 'warning', 'antisystem'] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          id={`decal-btn-${d}`}
                          onClick={() => setSelectedDecal(d)}
                          className={`py-1 text-[9px] uppercase border transition-colors font-bold ${
                            selectedDecal === d
                              ? 'bg-fluoorange text-black border-black font-extrabold'
                              : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ARTWORK METADATA DETAILS */}
            <div className="space-y-4">
              <label className="text-xs text-neutral-400 uppercase tracking-wider block border-b border-neutral-800 pb-1">
                {renderText('2. METADATA PROFILE', '2. メタデータプロフィール')}
              </label>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-1">{renderText('PIECE TITLE', '作品名')}</label>
                  <input
                    required
                    id="artwork-title-input"
                    type="text"
                    placeholder="e.g. SILVER BLAST"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-neutral-400 block mb-1">{renderText('CATEGORY / STYLE', 'カテゴリー')}</label>
                  <select
                    id="artwork-category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                  >
                    <option value="STYLE">STYLE / WILDSTYLE — スタイル</option>
                    <option value="BLACK BOOK">BLACK BOOK — ブラックブック</option>
                    <option value="STREET">STREET / WALLS — ストリート</option>
                    <option value="IGNORANT STYLE">IGNORANT STYLE — イグノラント</option>
                    <option value="FANZINE">FANZINE — ファンジン</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 block mb-1">{renderText('DESCRIPTION / BACKSTORY', '作品の背景・ストーリー')}</label>
                <textarea
                  required
                  id="artwork-desc-input"
                  rows={3}
                  placeholder="Where was it? What caps did you use? What is the story of this run..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen resize-none"
                ></textarea>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 block mb-1">
                  {renderText('HASHTAGS (SEPARATED BY COMMAS)', 'ハッシュタグ（カンマ区切り）')}
                </label>
                <input
                  id="artwork-tags-input"
                  type="text"
                  placeholder="wildstyle, trainyard, overnight"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
                />
              </div>

              {/* MARKETPLACE FOR SALE TOGGLE */}
              <div className="bg-black/40 p-4 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      id="for-sale-toggle"
                      type="checkbox"
                      checked={isForSale}
                      onChange={(e) => setIsForSale(e.target.checked)}
                      className="accent-acidgreen w-4 h-4"
                    />
                    <label htmlFor="for-sale-toggle" className="text-xs font-bold text-white uppercase cursor-pointer select-none">
                      {renderText('LIST WORK FOR SALE IN SHOP', 'この作品をショップで販売する')}
                    </label>
                  </div>
                </div>

                {isForSale && (
                  <div className="flex gap-2 items-center">
                    <span className="text-xs text-neutral-400 uppercase">{renderText('PRICE (USD)', '価格設定 (USD)')}:</span>
                    <div className="relative border-2 border-black bg-neutral-950 max-w-[120px]">
                      <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-acidgreen">$</span>
                      <input
                        required={isForSale}
                        id="artwork-price-input"
                        type="number"
                        min="1"
                        placeholder="15"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full bg-transparent text-white text-xs pl-5 pr-2 py-1.5 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Back-end code placeholders */}
            <div className="bg-black/85 p-3 border-l-2 border-fluoorange text-[9px] text-neutral-500 font-mono leading-relaxed">
              <div className="text-neutral-400 font-bold mb-1">🔌 CLOUD_UPLOAD_STATION_API:</div>
              <code>
                // Cloud storage upload placeholder:<br />
                // const fileRef = ref(storage, `graffiti/$&#123;fileName&#125;`);<br />
                // await uploadBytes(fileRef, imageFileBuffer);<br />
                // const downloadURL = await getDownloadURL(fileRef);
              </code>
            </div>

            <button
              id="submit-upload-btn"
              type="submit"
              className="w-full py-3 bg-fluoorange text-black font-black uppercase text-xs border-2 border-black shadow-brutal flex items-center justify-center gap-1 hover:bg-fluoorange/90"
            >
              <Upload className="w-4 h-4" />
              <span>{renderText('TRANSMIT TO THE STREETS', 'ストリートに送信 / 投稿完了')}</span>
            </button>
          </form>
        ) : (
          <div className="text-center py-8 space-y-6">
            <div className="w-12 h-12 bg-acidgreen text-black border-2 border-black flex items-center justify-center rounded-full mx-auto shadow-brutal">
              <Check className="w-6 h-6 stroke-[3px]" />
            </div>

            <h3 className="font-graffiti-header text-2xl text-acidgreen">
              {renderText('TRANSMISSION COMPLETED', '送信完了')}
            </h3>

            <p className="text-xs text-neutral-300 leading-relaxed px-4">
              {renderText(
                'Artwork broadcasted successfully! In a live applet, storage buckets write to Firebase Cloud Storage, then triggers security rules verification before indexing.',
                'アートワークのストリート配信に成功しました！ライブアプリでは、画像ファイルがFirebase Cloud Storageに書き込まれ、セキュリティルールでの自動検証を経てインデックス登録されます。'
              )}
            </p>

            <div className="flex gap-3 justify-center pt-2">
              <button
                id="view-post-btn"
                onClick={handleResetForm}
                className="px-4 py-2 bg-neutral-800 border-2 border-black hover:bg-neutral-700 text-white font-mono text-xs shadow-brutal uppercase font-black"
              >
                {renderText('UPLOAD ANOTHER', '別の作品をアップロード')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
