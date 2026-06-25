import React, { useState } from 'react';
import { KeyRound, Mail, Sparkles, Disc, Skull, Eye, EyeOff } from 'lucide-react';
import { CURRENT_WRITER } from '../mockData';

interface LoginSectionProps {
  onLoginSuccess: (writerTag: string, crew?: string) => void;
  langMode: 'both' | 'en' | 'jp';
}

export default function LoginSection({
  onLoginSuccess,
  langMode
}: LoginSectionProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tag, setTag] = useState('');
  const [crew, setCrew] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUpMode, setIsSignUpMode] = useState(false);

  const renderText = (en: string, jp?: string) => {
    if (!jp) return en;
    if (langMode === 'en') return en;
    if (langMode === 'jp') return jp;
    return `${en} / ${jp}`;
  };

  const handleFakeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate authentication
    const writerTag = tag.trim() || CURRENT_WRITER.tag;
    const crewName = crew.trim() || CURRENT_WRITER.crew;
    
    // Trigger successful mock login
    onLoginSuccess(writerTag, crewName);
  };

  return (
    <div className="max-w-md mx-auto p-4 md:p-6 font-mono">
      {/* Floppy Disk Style Outer Container */}
      <div className="bg-neutral-900 border-4 border-black p-5 shadow-brutal relative overflow-hidden">
        
        {/* Metal slider bar of the floppy disk */}
        <div className="absolute top-0 left-12 w-28 h-8 bg-zinc-600 border-b-4 border-r-4 border-l-4 border-black flex items-center justify-center">
          <div className="w-12 h-3 bg-zinc-400 border border-black rounded"></div>
        </div>

        {/* Vintage floppy disk sticker area */}
        <div className="bg-zinepaper text-black p-4 border-4 border-black mt-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative">
          
          <div className="flex justify-between items-start mb-3 border-b-2 border-black pb-2">
            <h2 className="font-graffiti-header text-2xl tracking-wider leading-none">
              {isSignUpMode ? renderText('REGISTRATION', 'クルー登録') : renderText('WRITER AUTH', 'ログイン')}
            </h2>
            <Disc className="w-5 h-5 animate-spin text-black shrink-0" />
          </div>

          <p className="text-[10px] leading-tight text-neutral-700 font-bold uppercase">
            {renderText(
              'AUTHORIZED TAGGERS ONLY. SUBMISSIONS WILL BE LOGGED TO CONCRETE SECTORS.',
              '公認ライター専用。すべてのタグと痕跡はセクターデータベースに書き込まれます。'
            )}
          </p>
        </div>

        {/* Actual Form fields */}
        <form onSubmit={handleFakeLogin} className="space-y-4 mt-6">
          
          {/* Email input */}
          <div>
            <label className="text-[10px] text-neutral-400 block mb-1 uppercase">
              {renderText('STREET EMAIL ADDRESS', '連絡用メールアドレス')}
            </label>
            <div className="relative border-2 border-black bg-neutral-950">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2 text-neutral-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                required
                id="login-email-input"
                type="email"
                placeholder="tagger@antistylerz.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-white text-xs pl-8 pr-2 py-2 focus:outline-none focus:bg-neutral-900"
              />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="text-[10px] text-neutral-400 block mb-1 uppercase">
              {renderText('SECRET KEYWORD (PASSWORD)', '暗証用パスワード')}
            </label>
            <div className="relative border-2 border-black bg-neutral-950">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2 text-neutral-500">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                required
                id="login-password-input"
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-white text-xs pl-8 pr-10 py-2 focus:outline-none focus:bg-neutral-900"
              />
              <button
                type="button"
                id="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-2 text-neutral-500 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Writer Handstyle Tag (Custom Name) */}
          <div>
            <label className="text-[10px] text-neutral-400 block mb-1 uppercase">
              {renderText('WRITER SIGNATURE / TAG', 'ライターの署名 / タグ名')}
            </label>
            <div className="relative border-2 border-black bg-neutral-950">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2 text-neutral-500">
                <Skull className="w-4 h-4" />
              </span>
              <input
                required
                id="login-tag-input"
                type="text"
                placeholder="e.g. MUD_ONE"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full bg-transparent text-white text-xs pl-8 pr-2 py-2 focus:outline-none focus:bg-neutral-900"
              />
            </div>
          </div>

          {/* Crew signature (Optional) */}
          {isSignUpMode && (
            <div>
              <label className="text-[10px] text-neutral-400 block mb-1 uppercase">
                {renderText('CREW SIGNATURE (OPTIONAL)', '所属クルー (任意)')}
              </label>
              <input
                id="login-crew-input"
                type="text"
                placeholder="e.g. NDS CREW"
                value={crew}
                onChange={(e) => setCrew(e.target.value)}
                className="w-full bg-neutral-950 text-white text-xs p-2 border-2 border-black focus:outline-none focus:border-acidgreen"
              />
            </div>
          )}

          {/* Code Placeholder Commentary */}
          <div className="bg-black/85 p-3 border-l-2 border-acidgreen text-[9px] text-neutral-500 font-mono leading-relaxed">
            <div className="text-neutral-400 font-bold mb-1">🔌 CLOUD_FIREBASE_AUTH_API:</div>
            <code>
              // Firebase Auth hook connection placeholder:<br />
              // signInWithEmailAndPassword(firebaseAuth, email, password)<br />
              // .then((res) =&gt; updateWriterRef(res.user.uid, tag));
            </code>
          </div>

          {/* Action Button */}
          <button
            id="login-submit-btn"
            type="submit"
            className="w-full py-2.5 bg-acidgreen text-black font-black uppercase text-xs border-2 border-black shadow-brutal flex items-center justify-center gap-1 hover:bg-acidgreen/90"
          >
            <span>{isSignUpMode ? renderText('REGISTER SIGNATURE', '署名を新規登録') : renderText('ENTER THE SECTOR', 'セクターに入る')}</span>
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-4 text-center">
          <button
            id="toggle-auth-mode-btn"
            onClick={() => setIsSignUpMode(!isSignUpMode)}
            className="text-[10px] text-neutral-400 hover:text-acidgreen underline uppercase font-bold"
          >
            {isSignUpMode
              ? renderText('ALREADY REGISTERED? LOG IN WITH SIGNATURE', '登録済みですか？ ログインする')
              : renderText('NEW WRITER? CREATE SIGNATURE PROTOCOL', '新規ライターですか？ 署名プロトコルを作成する')}
          </button>
        </div>

      </div>
    </div>
  );
}
