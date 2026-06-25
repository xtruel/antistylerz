import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { BookMarked, Trash2, Heart, MessageSquare, MapPin, Sparkles } from 'lucide-react';
import { Post, Category } from '../types';

interface BlackbookSectionProps {
  posts: Post[];
  savedPostIds: string[];
  onToggleSave: (postId: string) => void;
  onLike: (postId: string) => void;
  onSelectWriter: (writerTag: string) => void;
  langMode: 'both' | 'en' | 'jp';
}

export default function BlackbookSection({
  posts,
  savedPostIds,
  onToggleSave,
  onLike,
  onSelectWriter,
  langMode
}: BlackbookSectionProps) {
  // Filter the full posts stream down to only the ones saved in our bookmarked IDs array
  const bookmarkedPosts = posts.filter((post) => savedPostIds.includes(post.id));
  const [isGenerating, setIsGenerating] = useState(false);

  // Low-fidelity simulated printer interface states
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printContrast, setPrintContrast] = useState(55);
  const [printDither, setPrintDither] = useState<'THRESHOLD' | 'HALFTONE' | 'DITHER'>('THRESHOLD');
  const [printPaperSize, setPrintPaperSize] = useState<'A4' | 'A5' | 'POCKET'>('A4');
  const [printBinding, setPrintBinding] = useState<'STAPLE' | 'FOLD' | 'LOOSE'>('STAPLE');
  const [printStatus, setPrintStatus] = useState<'IDLE' | 'HEATING' | 'PRINTING' | 'COMPLETED'>('IDLE');
  const [printProgress, setPrintProgress] = useState(0);
  const [previewPage, setPreviewPage] = useState(0); // 0 = Cover, 1+ = Posts
  const [printerLogs, setPrinterLogs] = useState<string[]>([
    'SYSTEM ENGINE READY. PORT 3000 SPOOLER ARMED.',
    'WARNING: TONER CARTRIDGE (XEROX-900) INK IS AT 7% LEVEL.',
    'PRESS TRIGGER TO DEPLOY GHOST PRINT SEQUENCE.'
  ]);

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  // Convert an image URL to a high-contrast photocopy black & white style (CORS protected, falls back to empty)
  const convertImageToPhotocopy = (url: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve('');
            return;
          }
          ctx.drawImage(img, 0, 0);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          
          // Apply high-contrast grayscale photocopy threshold filter
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const v = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const finalVal = v > 125 ? 255 : 0;
            data[i] = finalVal;
            data[i + 1] = finalVal;
            data[i + 2] = finalVal;
          }
          
          ctx.putImageData(imgData, 0, 0);
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        } catch (e) {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = url;
    });
  };

  // Combines background post image and drawing layer transparent PNG, then applies photocopy filter
  const convertImageWithOverlay = (imgUrl: string, overlayUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const baseImg = new Image();
      baseImg.crossOrigin = 'anonymous';
      
      baseImg.onload = () => {
        const overlayImg = new Image();
        overlayImg.crossOrigin = 'anonymous';
        
        overlayImg.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = baseImg.naturalWidth || baseImg.width;
            canvas.height = baseImg.naturalHeight || baseImg.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve('');
              return;
            }
            // Draw background image
            ctx.drawImage(baseImg, 0, 0);
            // Draw overlay tag drawing
            ctx.drawImage(overlayImg, 0, 0, canvas.width, canvas.height);
            
            // Apply photocopy filter
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imgData.data;
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const v = 0.2126 * r + 0.7152 * g + 0.0722 * b;
              const finalVal = v > 125 ? 255 : 0;
              data[i] = finalVal;
              data[i + 1] = finalVal;
              data[i + 2] = finalVal;
            }
            ctx.putImageData(imgData, 0, 0);
            resolve(canvas.toDataURL('image/jpeg', 0.6));
          } catch (e) {
            resolve('');
          }
        };
        
        overlayImg.onerror = () => {
          // Fallback to photocopying only background
          convertImageToPhotocopy(imgUrl).then(resolve);
        };
        
        overlayImg.src = overlayUrl;
      };
      
      baseImg.onerror = () => resolve('');
      baseImg.src = imgUrl;
    });
  };

  const handleGenerateZine = async () => {
    if (bookmarkedPosts.length === 0) return;
    setIsGenerating(true);
    
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Page 1: COVER PAGE
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(1.5);
      doc.rect(8, 8, 194, 281);

      doc.setFillColor(0, 0, 0);
      doc.rect(8, 30, 194, 45, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('courier', 'bold');
      doc.setFontSize(22);
      doc.text('ANTISTYLERZ STREET PRESS', 15, 45);
      doc.setFontSize(14);
      doc.text('DIY COPIED BLACKBOOK FANZINE', 15, 58);
      doc.text('VOL. 01 // TOK_BER_PAR', 15, 68);

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.text('VANDAL DOCKET RECORD // SATELLITE COMPILE', 15, 95);
      
      doc.setLineWidth(0.5);
      for (let y = 110; y <= 160; y += 10) {
        doc.line(12, y, 198, y);
      }
      doc.line(40, 110, 40, 160);
      doc.line(100, 110, 100, 160);
      doc.line(160, 110, 160, 160);

      doc.rect(20, 175, 170, 75);
      doc.line(20, 175, 190, 250);
      doc.line(190, 175, 20, 250);
      
      doc.setFillColor(0, 0, 0);
      doc.rect(55, 205, 100, 15, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.text('DO NOT DISTRIBUTE // FOR THE STREETS ONLY', 58, 214);

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      doc.text('INSTRUCTIONS: PRINT ON BOTH SIDES / FOLD AND STAPLE IN THE MIDDLE', 15, 275);
      doc.text('DIY OR DIE // NO COPYRIGHTS RESERVED', 15, 281);

      // Loop over bookmarked posts and add pages
      for (let index = 0; index < bookmarkedPosts.length; index++) {
        const post = bookmarkedPosts[index];
        doc.addPage();

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(1.5);
        doc.rect(8, 8, 194, 281);

        doc.setFillColor(0, 0, 0);
        doc.rect(8, 8, 194, 20, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('courier', 'bold');
        doc.setFontSize(14);
        doc.text(`ENTRY ${String(index + 1).padStart(2, '0')} // CATEGORY: ${post.category}`, 15, 21);

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.text(`WRITER / TAG: ${post.author.toUpperCase()}`, 15, 45);
        if (post.crew) {
          doc.text(`CREW AFFIL.: ${post.crew.toUpperCase()}`, 15, 52);
        } else {
          doc.text('CREW AFFIL.: INDEPENDENT', 15, 52);
        }
        doc.text(`SECTOR/CITY: ${post.city.toUpperCase()}`, 15, 59);
        doc.text(`DOCKET NO. : STENCIL-${post.id.toUpperCase()}`, 15, 66);

        doc.setFontSize(9);
        doc.text(`TAGS: ${post.tags.join(' ')}`, 15, 76);

        doc.setFillColor(0, 0, 0);
        doc.rect(12, 82, 186, 2, 'F');

        const imageWidth = 140;
        const imageHeight = 140;
        const imageX = 35;
        const imageY = 92;

        doc.rect(imageX - 2, imageY - 2, imageWidth + 4, imageHeight + 4);
        doc.setLineWidth(0.5);
        doc.line(imageX - 4, imageY - 4, imageX + imageWidth + 4, imageY - 4);
        doc.line(imageX - 4, imageY - 4, imageX - 4, imageY + imageHeight + 4);

        let photocopyData = '';
        if (post.drawnTagUrl) {
          photocopyData = await convertImageWithOverlay(post.imageUrl, post.drawnTagUrl);
        } else {
          photocopyData = await convertImageToPhotocopy(post.imageUrl);
        }

        if (photocopyData) {
          try {
            doc.addImage(photocopyData, 'JPEG', imageX, imageY, imageWidth, imageHeight);
          } catch (addImageError) {
            doc.line(imageX, imageY, imageX + imageWidth, imageY + imageHeight);
            doc.line(imageX + imageWidth, imageY, imageX, imageY + imageHeight);
            doc.setFontSize(12);
            doc.text('PHOTOCOPY MACHINE ERROR', imageX + 35, imageY + 60);
          }
        } else {
          // CORS security popup block - Draw highly styled copy paste guidelines
          doc.line(imageX, imageY, imageX + imageWidth, imageY + imageHeight);
          doc.line(imageX + imageWidth, imageY, imageX, imageY + imageHeight);
          doc.setFontSize(11);
          doc.text('XEROX PHOTO PASTE-UP BOX', imageX + 36, imageY + 55);
          doc.setFontSize(9);
          doc.text('[CORS SECURITY PROTOCOL PREVENTED DIRECT RENDER]', imageX + 15, imageY + 65);
          doc.setFont('courier', 'normal');
          doc.text(`1. Print this zine on your local photocopier`, imageX + 10, imageY + 80);
          doc.text(`2. Cut out the original print from antistylerz.distro`, imageX + 10, imageY + 88);
          doc.text(`3. Glue/Tape the photo right into this Paste-Up frame`, imageX + 10, imageY + 96);
          doc.setFont('courier', 'bold');
        }

        doc.setFontSize(9);
        const textLines = doc.splitTextToSize(`CONTENT LOG: ${post.content}`, 180);
        doc.text(textLines, 15, 248);

        doc.setFillColor(0, 0, 0);
        doc.rect(8, 267, 194, 1.5, 'F');
        doc.setFontSize(8);
        doc.text(`DIY STREET PRESS CO. // PAGE ${index + 2} OF ${bookmarkedPosts.length + 1} // ${post.id.toUpperCase()}`, 15, 278);
      }

      doc.save('ANTISTYLERZ-BLACKBOOK-ZINE.pdf');
    } catch (e) {
      console.error('PDF generation error', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartSimulatedPrint = () => {
    if (printStatus !== 'IDLE' && printStatus !== 'COMPLETED') return;
    setPrintStatus('HEATING');
    setPrintProgress(0);
    setPreviewPage(0);
    setPrinterLogs([
      'INITIATING GHOST SPOOL PROTOCOL...',
      'HEATING ROLLER DRUM TO 180°C... STANDBY.',
      `PAPER TARGET DETECTED: [${printPaperSize}] // BINDING: [${printBinding}]`,
      `CONTRAST LEVEL ADJ: ${printContrast}% // FILTER: [${printDither}]`
    ]);

    // Heating stage
    setTimeout(() => {
      setPrintStatus('PRINTING');
      setPrintProgress(15);
      setPrinterLogs(prev => [
        ...prev,
        'DRUM AT TEMPERATURE. ENGAGING PAPER TRANSPORT MOTOR.',
        'PHOTOCOPY LAMP INITIALIZED.',
        'PRINTING PAGE 01 (COVER PAGE) - TRANSFERRING STATIC CHARGE...'
      ]);

      // Printing stages
      let page = 1;
      const interval = setInterval(() => {
        page++;
        const progressVal = Math.min(100, 15 + Math.floor((page / (bookmarkedPosts.length + 1)) * 80));
        
        if (page > bookmarkedPosts.length + 1) {
          clearInterval(interval);
          setPrintProgress(100);
          setPrintStatus('COMPLETED');
          setPrinterLogs(prev => [
            ...prev,
            'ALL PAGES TRANSLATED TO ANALOG MEDIUM.',
            'FINISHING BINDING STAPLES & TRIM CORNERS...',
            'ZINE PDF CONSTRUCTED SUCCESSFULLY! DISPATCHING DOWNLOAD.'
          ]);
          // Call the real PDF generator
          handleGenerateZine();
        } else {
          setPrintProgress(progressVal);
          setPreviewPage(page - 1); // Auto-flip page preview as it prints!
          setPrinterLogs(prev => [
            ...prev,
            `PRINTING PAGE ${String(page).padStart(2, '0')} OF ${String(bookmarkedPosts.length + 1).padStart(2, '0')} - DECIPHERING WRITER REBEL MARKINGS...`
          ]);
        }
      }, 900);
    }, 1500);
  };

  const getCategoryStyle = (category: Category) => {
    switch (category) {
      case 'STYLE':
        return { bg: 'bg-acidgreen', text: 'text-black', labelJp: 'スタイル' };
      case 'BLACK BOOK':
        return { bg: 'bg-neonmagenta', text: 'text-white', labelJp: 'ブラックブック' };
      case 'STREET':
        return { bg: 'bg-fluoorange', text: 'text-black', labelJp: 'ストリート' };
      case 'IGNORANT STYLE':
        return { bg: 'bg-yellow-400', text: 'text-black', labelJp: 'イグノラント' };
      case 'FANZINE':
        return { bg: 'bg-white', text: 'text-black', labelJp: 'ファンジン' };
      default:
        return { bg: 'bg-neutral-700', text: 'text-white', labelJp: 'その他' };
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8 font-mono">
      {/* Blackbook Title header */}
      <div className="bg-neutral-900 border-4 border-black p-5 md:p-6 shadow-brutal relative overflow-hidden">
        {/* Zebra striping elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-neonmagenta/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="flex items-center gap-3">
          <BookMarked className="w-8 h-8 text-neonmagenta shrink-0" />
          <div>
            <h2 className="font-graffiti-header text-3xl text-white tracking-widest uppercase">
              {renderText('MY BLACKBOOK', '私のブラックブック')}
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              {renderText(
                'A private, curated archive of raw street tags, zines, and style burners saved on this local terminal.',
                'このローカル端末に保存された、生のストリートタグ、ZINE、スタイルのプライベートな個人コレクション。'
              )}
            </p>
          </div>
        </div>
      </div>

      {bookmarkedPosts.length === 0 ? (
        /* Empty Blackbook State Card styled like a blank sketches page */
        <div className="bg-neutral-900 border-4 border-black p-10 md:p-16 text-center shadow-brutal space-y-6 relative overflow-hidden">
          {/* Faint halftone concentric grids for drawing style aesthetic */}
          <div className="absolute inset-0 halftone-bg opacity-5 pointer-events-none"></div>
          
          <div className="w-16 h-16 bg-neutral-950 border-2 border-dashed border-neutral-700 rounded-full flex items-center justify-center mx-auto text-neutral-500">
            <Sparkles className="w-8 h-8 text-neutral-600" />
          </div>

          <div className="space-y-2">
            <h3 className="font-graffiti-header text-xl text-neutral-300">
              {renderText('NO STICKERS IN THIS BOOK', 'ブラックブックは空欄です')}
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto leading-relaxed">
              {renderText(
                'Your digital black book is currently empty. Explore the street feed, find raw style pieces, and slap the "Save to Blackbook" button to bookmark them here.',
                '現在ブラックブックには何も保存されていません。ストリートフィードを探索し、本物のスタイルを発見したら「ブラックブックに保存」ボタンを押してください。'
              )}
            </p>
          </div>
        </div>
      ) : (
        /* Bookmarked Items stream / Grid */
        <div className="space-y-6">
          <div id="blackbook-actions-bar" className="bg-black p-4 border-4 border-black flex flex-col sm:flex-row items-center justify-between gap-4 shadow-brutal">
            <div className="font-mono text-xs text-neutral-400">
              <span className="text-acidgreen font-extrabold uppercase block">{renderText('CURATED SELECTIONS ON TERMINAL', '端末に保存されたセレクション')}</span>
              <span>{renderText(`${bookmarkedPosts.length} post(s) currently bookmarked. Ready for print layout compilation.`, `${bookmarkedPosts.length}個の保存済み投稿があります。プリント用コンパイルが可能。`)}</span>
            </div>
            
            <button
              id="generate-zine-pdf-btn"
              onClick={() => {
                setIsPrintModalOpen(true);
                setPrintStatus('IDLE');
                setPrintProgress(0);
                setPreviewPage(0);
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 border-2 border-black font-black text-xs uppercase bg-acidgreen text-black hover:bg-acidgreen/90 hover:scale-105 active:scale-95 shadow-brutal transition-all"
            >
              <Sparkles className="w-4 h-4 text-black animate-pulse" />
              <span>{renderText('PRINT MY BLACKBOOK (ZINE)', 'ZINEを印刷 / PDF生成')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookmarkedPosts.map((post) => {
            const catStyle = getCategoryStyle(post.category);
            return (
              <article
                key={post.id}
                className="bg-neutral-900 border-4 border-black p-4 shadow-brutal flex flex-col justify-between"
              >
                <div>
                  {/* Top line detail */}
                  <div className="flex justify-between items-start mb-3 pb-3 border-b border-neutral-800">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-black cursor-pointer"
                        onClick={() => onSelectWriter(post.authorTag)}
                      >
                        <img src={post.avatar} alt={post.author} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span 
                          className="font-graffiti-header text-md text-white tracking-wider cursor-pointer hover:text-acidgreen block"
                          onClick={() => onSelectWriter(post.authorTag)}
                        >
                          {post.author}
                        </span>
                        <span className="text-[8px] text-acidgreen font-mono flex items-center gap-0.5">
                          <MapPin className="w-2.5 h-2.5" />
                          {renderText(post.city, post.cityJp)}
                        </span>
                      </div>
                    </div>

                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 border border-black ${catStyle.bg} ${catStyle.text}`}>
                      {renderText(post.category, catStyle.labelJp)}
                    </span>
                  </div>

                  {/* Artwork Image thumbnail with glitch hover capability */}
                  <div className="border-2 border-black bg-black overflow-hidden relative mb-3 aspect-video">
                    <img
                      src={post.imageUrl}
                      alt={post.category}
                      className="w-full h-full object-cover glitch-image-hover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 photocopy-texture opacity-30 pointer-events-none"></div>
                  </div>

                  {/* Summary Text description */}
                  <p className="text-neutral-300 text-xs line-clamp-2 leading-relaxed mb-4">
                    {renderText(post.content, post.contentJp)}
                  </p>
                </div>

                {/* Footer Interactivity Actions for Curated Bookmarks */}
                <div className="flex justify-between items-center border-t border-neutral-800 pt-3 mt-auto">
                  <div className="flex gap-2">
                    {/* Quick Like Toggle */}
                    <button
                      onClick={() => onLike(post.id)}
                      className={`flex items-center gap-1.5 text-xs font-bold px-2 py-1 border border-black ${
                        post.isLiked ? 'bg-neonmagenta text-white' : 'bg-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${post.isLiked ? 'fill-white' : ''}`} />
                      <span>{post.likes}</span>
                    </button>

                    {/* Quick Comments Display counter */}
                    <div className="flex items-center gap-1.5 text-xs bg-neutral-800 border border-black text-neutral-400 px-2 py-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{post.comments.length}</span>
                    </div>
                  </div>

                  {/* Remove bookmark trash button */}
                  <button
                    onClick={() => onToggleSave(post.id)}
                    className="flex items-center gap-1.5 text-xs bg-neutral-950 border border-neutral-800 hover:border-red-600 text-neutral-500 hover:text-red-500 px-2 py-1 transition-colors"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{renderText('REMOVE', '削除')}</span>
                  </button>
                </div>
              </article>
            );
          })}
          </div>
        </div>
      )}

      {/* PRINT MY BLACKBOOK MODAL */}
      {isPrintModalOpen && (
        <div id="print-blackbook-modal" className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto photocopy-texture backdrop-blur-sm">
          <div className="bg-neutral-900 border-4 border-black max-w-4xl w-full p-4 md:p-6 shadow-brutal relative flex flex-col md:flex-row gap-6">
            {/* Header / close */}
            <button
              id="close-print-modal"
              onClick={() => {
                setIsPrintModalOpen(false);
                setPrintStatus('IDLE');
                setPrintProgress(0);
              }}
              className="absolute top-2 right-2 bg-neutral-800 border-2 border-black hover:bg-neutral-700 text-white px-2 py-1 font-mono text-xs shadow-brutal"
            >
              ✕ CLOSE SPOOLER
            </button>

            {/* Left Side: Printer Hardware Controls */}
            <div className="flex-1 space-y-4 font-mono text-left">
              <div>
                <span className="text-[10px] bg-acidgreen text-black px-1.5 py-0.5 font-bold uppercase tracking-widest inline-block border border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]">
                  DIY XEROX SPOOLER v0.9b
                </span>
                <h3 className="font-graffiti-header text-2xl text-white tracking-wider mt-1 uppercase">
                  {renderText('PRINT MY BLACKBOOK', 'ブラックブック印刷')}
                </h3>
                <p className="text-[10px] text-neutral-400">
                  {renderText('Reconfigure thermal transfer drums to simulate high pressure photocopy zine compilation.', 'トナードラムを設定し、高コントラストなコピー本ZINEの出力をシミュレート。')}
                </p>
              </div>

              {/* Hardware indicators */}
              <div className="bg-black border border-neutral-800 p-2.5 flex items-center justify-between text-[10px] text-neutral-400">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${printStatus === 'PRINTING' ? 'bg-acidgreen animate-ping' : printStatus === 'HEATING' ? 'bg-fluoorange animate-pulse' : 'bg-neonmagenta pixel-blink'}`}></span>
                  <span className="font-bold text-white uppercase">STATUS: {printStatus}</span>
                </div>
                <span className="text-red-500 font-extrabold animate-pulse">▲ INK_LEVEL: 7% (LOW)</span>
              </div>

              {/* Spooler Control options */}
              <div className="space-y-3 bg-neutral-950 p-3 border-2 border-black">
                {/* Contrast / Ink bleed Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-neutral-300">
                    <span>{renderText('INK INJECT INTENSITY', 'インク濃度 / コントラスト')}:</span>
                    <span className="text-acidgreen font-bold">{printContrast}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={printContrast}
                    onChange={(e) => setPrintContrast(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-800 accent-acidgreen rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Dither Mode Selector */}
                <div className="space-y-1">
                  <span className="text-[10px] text-neutral-500 block uppercase">{renderText('HALFTONE DITHERING ALGORITHM', 'ディザリング処理アルゴリズム')}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['THRESHOLD', 'HALFTONE', 'DITHER'] as const).map(mode => (
                      <button
                        key={mode}
                        onClick={() => setPrintDither(mode)}
                        className={`py-1 text-[9px] font-black uppercase border border-black ${
                          printDither === mode
                            ? 'bg-neonmagenta text-white font-extrabold'
                            : 'bg-neutral-900 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paper Size & Binding Options */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <span className="text-[10px] text-neutral-500 block uppercase">{renderText('PAPER FORMAT', '用紙サイズ')}</span>
                    <div className="flex border border-neutral-800">
                      {(['A4', 'A5', 'POCKET'] as const).map(size => (
                        <button
                          key={size}
                          onClick={() => setPrintPaperSize(size)}
                          className={`flex-1 py-1 text-[9px] font-bold ${printPaperSize === size ? 'bg-acidgreen text-black' : 'bg-neutral-900 text-neutral-400'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-neutral-500 block uppercase">{renderText('BINDING METHOD', '製本オプション')}</span>
                    <div className="flex border border-neutral-800">
                      {(['STAPLE', 'FOLD', 'LOOSE'] as const).map(bind => (
                        <button
                          key={bind}
                          onClick={() => setPrintBinding(bind)}
                          className={`flex-1 py-1 text-[9px] font-bold ${printBinding === bind ? 'bg-fluoorange text-black' : 'bg-neutral-900 text-neutral-400'}`}
                        >
                          {bind}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Scrolling Spooler Logs Console */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-neutral-500 block uppercase tracking-wider">{renderText('SPOOLER CORE CONSOLE FEED', 'スプーラーコンソール出力')}</span>
                <div className="bg-black border-2 border-black p-2 h-24 overflow-y-auto font-mono text-[9px] text-acidgreen leading-tight space-y-1 select-none scrollbar-thin">
                  {printerLogs.map((log, i) => (
                    <div key={i} className="flex gap-1.5">
                      <span className="text-neutral-600 shrink-0">[{i+1}]</span>
                      <span className="break-all">{log}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Print Progress bar */}
              {(printStatus === 'HEATING' || printStatus === 'PRINTING') && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-extrabold text-acidgreen">
                    <span>{printStatus === 'HEATING' ? renderText('WARMING ROLLERS (180°C)...', 'ヒーター加熱中...') : renderText('BOMBARDING CHARGE...', '電荷トナー転写中...')}</span>
                    <span>{printProgress}%</span>
                  </div>
                  <div className="w-full bg-neutral-950 border border-neutral-800 h-2">
                    <div className="bg-acidgreen h-full transition-all duration-150" style={{ width: `${printProgress}%` }}></div>
                  </div>
                </div>
              )}

              {/* TRIGGER BUTTON */}
              <button
                id="spooler-trigger-btn"
                onClick={handleStartSimulatedPrint}
                disabled={printStatus === 'HEATING' || printStatus === 'PRINTING'}
                className={`w-full py-3 font-black uppercase text-xs border-2 border-black shadow-brutal transition-all flex items-center justify-center gap-2 ${
                  printStatus === 'HEATING' || printStatus === 'PRINTING'
                    ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border-neutral-700 shadow-none scale-95'
                    : 'bg-acidgreen text-black hover:bg-acidgreen/90 hover:scale-[1.01] active:translate-y-0.5'
                }`}
              >
                📟 {printStatus === 'COMPLETED' ? renderText('RE-RUN PRINT MATRIX', '再度プリントを実行') : renderText('ENGAGE THERMAL PRINT & GENERATE PDF', 'プリント実行 & PDF生成')}
              </button>
            </div>

            {/* Right Side: High Contrast Layout Preview Box */}
            <div className="w-full md:w-[320px] bg-black border-4 border-black p-4 flex flex-col justify-between shadow-brutal relative overflow-hidden shrink-0">
              {/* Halftone / scanline cover overlay inside preview */}
              <div className="absolute inset-0 halftone-bg opacity-10 pointer-events-none"></div>

              {/* Dynamic B&W Grayscale Contrast styled frame */}
              <div className="space-y-3 flex-1 flex flex-col justify-center">
                <div className="flex justify-between text-[9px] font-mono text-neutral-400 border-b border-neutral-800 pb-1.5">
                  <span>PREVIEW: PAGE {String(previewPage + 1).padStart(2, '0')} / {String(bookmarkedPosts.length + 1).padStart(2, '0')}</span>
                  <span className="text-acidgreen uppercase">{previewPage === 0 ? 'COVER' : 'CONTENT'}</span>
                </div>

                {/* Simulated Zine Page Canvas */}
                <div
                  className="bg-neutral-100 p-4 border border-neutral-400 aspect-[3/4] flex flex-col justify-between text-black relative shadow-lg overflow-hidden select-none transition-all duration-150"
                  style={{
                    filter: `grayscale(1) contrast(${1 + printContrast / 45}) brightness(${0.8 + (100 - printContrast) / 280})`
                  }}
                >
                  {previewPage === 0 ? (
                    /* Cover Page layout preview */
                    <div className="flex-1 flex flex-col justify-between font-mono h-full">
                      <div className="border-4 border-black p-1 text-center font-black text-xs uppercase leading-tight bg-black text-white">
                        ANTISTYLERZ STREET PRESS
                      </div>
                      <div className="my-auto space-y-2 text-center text-black">
                        <span className="font-graffiti-header text-2xl tracking-widest block border-y-2 border-black py-2">BLACKBOOK</span>
                        <p className="text-[8px] font-bold uppercase leading-tight px-1 text-center">
                          DIY PHOTOCOPIED FANZINE VOL. 01<br />
                          SAVED FROM SECTORS OF THE METROPOLIS
                        </p>
                      </div>
                      <div className="border-t border-black pt-2 text-[7px] leading-tight uppercase font-black flex justify-between">
                        <span>PAGES: {bookmarkedPosts.length + 1}</span>
                        <span>[NO REPRODUCTION LIMITS]</span>
                      </div>
                    </div>
                  ) : (
                    /* Post/Content Page layout preview */
                    (() => {
                      const post = bookmarkedPosts[previewPage - 1];
                      if (!post) return null;
                      return (
                        <div className="flex-1 flex flex-col justify-between font-mono h-full text-left text-black">
                          <div className="border-b border-black pb-1 text-[8px] font-black uppercase flex justify-between items-center">
                            <span>ENTRY {String(previewPage).padStart(2, '0')}</span>
                            <span className="bg-black text-white px-1 py-0.5 text-[6px]">{post.category}</span>
                          </div>

                          <div className="my-auto space-y-2">
                            {/* Artist header */}
                            <div className="text-[8px] leading-none">
                              <p className="font-black">WRITER: {post.author.toUpperCase()}</p>
                              {post.crew && <p className="text-[7px] text-neutral-600">CREW: [{post.crew.toUpperCase()}]</p>}
                              <p className="text-[7px] text-neutral-600">SECTOR: {post.city.toUpperCase()}</p>
                            </div>

                            {/* Main preview image container */}
                            <div className="border border-black aspect-video bg-neutral-200 overflow-hidden relative">
                              <img src={post.imageUrl} alt="preview zine" className="w-full h-full object-cover grayscale" />
                              <div className="absolute inset-0 photocopy-texture opacity-50 mix-blend-overlay"></div>
                            </div>

                            {/* Caption content preview */}
                            <p className="text-[7px] leading-tight line-clamp-3 text-neutral-800">
                              CONTENT LOG: {post.content}
                            </p>
                          </div>

                          <div className="border-t border-black pt-1.5 text-[6px] leading-tight uppercase text-neutral-500 flex justify-between">
                            <span>ANTISTYLERZ PRINT CO.</span>
                            <span>PAGE {previewPage + 1}</span>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              </div>

              {/* Preview Nav bar */}
              <div className="flex justify-between items-center pt-3 border-t border-neutral-800 mt-3 font-mono text-[10px]">
                <button
                  onClick={() => setPreviewPage(prev => Math.max(0, prev - 1))}
                  disabled={previewPage === 0}
                  className="px-2 py-1 bg-neutral-900 border border-neutral-700 disabled:opacity-40 hover:bg-neutral-800 text-white"
                >
                  ◀ PREV
                </button>
                <span className="text-neutral-400">P. {previewPage + 1}</span>
                <button
                  onClick={() => setPreviewPage(prev => Math.min(bookmarkedPosts.length, prev + 1))}
                  disabled={previewPage === bookmarkedPosts.length}
                  className="px-2 py-1 bg-neutral-900 border border-neutral-700 disabled:opacity-40 hover:bg-neutral-800 text-white"
                >
                  NEXT ▶
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
