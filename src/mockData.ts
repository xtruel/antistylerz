import { Post, ShopItem, WriterProfile } from './types';

export const CURRENT_WRITER: WriterProfile = {
  id: 'current_user',
  tag: 'MUD_ONE',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  bio: 'Anti-style terrorist. Ruining clean walls since 2008. Dedicated to photocopied fanzines & raw ignorance.',
  bioJp: 'アンチスタイルのテロリスト。2008年から綺麗な壁を破壊中。コピー機のファンジンと生（なま）のイグノラント・スタイルを追求。',
  city: 'Tokyo',
  cityJp: '東京',
  crew: 'NDS (Never Do Sobriety)',
  followers: 1240,
  following: 380,
  piecesCount: 15,
  styles: ['Ignorant Style', 'Throwups', 'Zines']
};

export const MOCK_WRITERS: WriterProfile[] = [
  {
    id: 'fuzi_tpk',
    tag: 'FUZI',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    bio: 'Creator of the Ignorant Style. Outlaw art. Paris to worldwide. Pure freedom of expression without academic constraints.',
    bioJp: 'イグノラント・スタイルの創始者。アウトローアート。パリから世界へ。学術的制約のない表現の純粋な自由。',
    city: 'Paris',
    cityJp: 'パリ',
    crew: 'TPK (The Psychopathic Killers)',
    followers: 24800,
    following: 120,
    piecesCount: 88,
    styles: ['Ignorant Style', 'Flash Tattoo', 'Handstyle']
  },
  {
    id: 'sake_osaka',
    tag: 'SAKE',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    bio: 'Osaka style burner mechanic. Heavy metallic letters and radioactive fills. Keeping the midnight trains alive.',
    bioJp: '大阪スタイルのバーナーメカニック。ヘビーメタリックレターと放射性カラーフィル。深夜の電車を走らせ続ける。',
    city: 'Osaka',
    cityJp: '大阪',
    crew: 'FTW (Fuck The World)',
    followers: 8900,
    following: 450,
    piecesCount: 42,
    styles: ['Wildstyle', 'Burners', 'Train Bombing']
  },
  {
    id: 'tokyo_ghost',
    tag: 'GHOST_156',
    avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=200&q=80',
    bio: 'Spectral tags and holographic drips in Tokyo subways. Raw marker enthusiast.',
    bioJp: '東京の地下鉄に現れる幽霊のタグとホログラフィックなドリップ。生のマーカー愛好家。',
    city: 'Tokyo',
    cityJp: '東京',
    crew: '156 CREW',
    followers: 15600,
    following: 900,
    piecesCount: 65,
    styles: ['Handstyle', 'Silver Pieces', 'Hologram Tags']
  },
  {
    id: 'nasty_rebel',
    tag: 'REBEL_ONE',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    bio: 'Dirty markers, bad lines, beautiful chaos. Real street vibe, no commercial gallery fake stuff.',
    bioJp: '汚れたマーカー、崩れたライン、美しいカオス。ギャラリー向けの偽物ではない、本物のストリートの空気。',
    city: 'Berlin',
    cityJp: 'ベルリン',
    crew: 'RAW (Rebels Against Walls)',
    followers: 5400,
    following: 1200,
    piecesCount: 23,
    styles: ['Ignorant Style', 'Cardboard Art', 'Tags']
  }
];

export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    author: 'FUZI',
    authorTag: 'FUZI',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    city: 'Paris',
    cityJp: 'パリ',
    crew: 'TPK',
    content: 'Rebellion has no rules. Ignorant Style is not "ugly" — it is the absolute freedom from academic perfection. A reminder of when we were kids just wanting to leave our mark. Stencil on rough concrete.',
    contentJp: '反逆にはルールがない。イグノラント・スタイルは「醜い」のではなく、アカデミックな完成度からの絶対的な自由。ただ自分の印を残したかった、子供の頃の記憶。粗いコンクリートの上のステンシル。',
    imageUrl: 'https://images.unsplash.com/photo-1572945281861-d7b1cf0335e2?auto=format&fit=crop&w=800&q=80',
    category: 'IGNORANT STYLE',
    tags: ['#ignorantstyle', '#tpk', '#rawart', '#paristags', '#antiart'],
    likes: 1240,
    commentsCount: 3,
    comments: [
      {
        id: 'c1',
        writer: 'MUD_ONE',
        writerTag: 'MUD_ONE',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        text: 'The pure essence of graffiti! Respect.',
        textJp: 'グラフィティの純粋な本質！リスペクト。',
        timestamp: '2 hours ago'
      },
      {
        id: 'c2',
        writer: 'GHOST_156',
        writerTag: 'GHOST_156',
        avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=200&q=80',
        text: 'Absolute classic lines. Inspired my latest tunnel run.',
        textJp: '絶対的クラシックライン。最近のトンネルランのインスピレーションになった。',
        timestamp: '1 hour ago'
      }
    ],
    timestamp: '3 hours ago',
    isLiked: false
  },
  {
    id: 'p2',
    author: 'SAKE',
    authorTag: 'SAKE',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    city: 'Osaka',
    cityJp: '大阪',
    crew: 'FTW',
    content: 'Fresh steel burner from last night. Saturated magenta highlights & acid green drop shadow. Clock was ticking but we stayed clean.',
    contentJp: '昨夜のスチール製バーナー。彩度の高いマゼンタのハイライトとアシッドグリーンのドロップシャドウ。制限時間との闘いだったが、クリーンに決まった。',
    imageUrl: 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=800&q=80',
    category: 'STYLE',
    tags: ['#wildstyle', '#burner', '#osakagraffiti', '#panel', '#ftw'],
    likes: 854,
    commentsCount: 2,
    comments: [
      {
        id: 'c3',
        writer: 'REBEL_ONE',
        writerTag: 'REBEL_ONE',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
        text: 'Colors are burning my eyes! Crazy fat cap work.',
        textJp: '色が目に染みる！クレイジーなファットキャップワーク。',
        timestamp: '4 hours ago'
      }
    ],
    timestamp: '5 hours ago',
    isLiked: true
  },
  {
    id: 'p3',
    author: 'GHOST_156',
    authorTag: 'GHOST_156',
    avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=200&q=80',
    city: 'Tokyo',
    cityJp: '東京',
    crew: '156 CREW',
    content: 'Black Book sketches for next week\'s industrial yard raid. Working on aggressive structural flow and flow connections. Acid marker experiment.',
    contentJp: '来週の工業地帯レイド用のブラックブック・スケッチ。攻撃的な構造の流れとフローの接続を調整中。アシッドマーカーの実験。',
    imageUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
    category: 'BLACK BOOK',
    tags: ['#blackbook', '#sketch', '#marker', '#stylefile', '#handstyle'],
    likes: 512,
    commentsCount: 1,
    comments: [
      {
        id: 'c4',
        writer: 'FUZI',
        writerTag: 'FUZI',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
        text: 'Tight structure. Send me a photocopy of this!',
        textJp: 'タイトな構造。コピーを一枚送ってくれ！',
        timestamp: '1 day ago'
      }
    ],
    timestamp: '1 day ago',
    isLiked: false
  },
  {
    id: 'p4',
    author: 'REBEL_ONE',
    authorTag: 'REBEL_ONE',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    city: 'Berlin',
    cityJp: 'ベルリン',
    crew: 'RAW',
    content: 'STREET ATTACK. Quick silver piece in an abandoned brick factory. Classic European spray can feeling, no dust, pure pressure.',
    contentJp: 'ストリート・アタック。放棄されたレンガ工場のクイック・シルバーピース。クラシックなヨーロッパ製スプレー缶の質感、ダストなし、純粋な高圧。',
    imageUrl: 'https://images.unsplash.com/photo-1500462908006-c224a415aef5?auto=format&fit=crop&w=800&q=80',
    category: 'STREET',
    tags: ['#streetart', '#berlingraffiti', '#silverpiece', '#raw'],
    likes: 670,
    commentsCount: 0,
    comments: [],
    timestamp: '2 days ago',
    isLiked: false
  },
  {
    id: 'p5',
    author: 'MUD_ONE',
    authorTag: 'MUD_ONE',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    city: 'Tokyo',
    cityJp: '東京',
    crew: 'NDS',
    content: 'Just finished "ANTI-STYLE CHRONICLES VOL. 4" fanzine! Photocopied on dirty grey paper, staple-bound. 40 pages of pure train runs, rooftop tags, and bad handstyles. Order in the shop section.',
    contentJp: '「アンチスタイル・クロニクルズ Vol.4」ファンジン完成！汚れたグレー紙にコピーしてホチキス留め。40ページにわたる電車のラン、屋上のタグ、下手なハンドスタイルの純粋な記録。ショップセクションで注文可能。',
    imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    category: 'FANZINE',
    tags: ['#fanzine', '#photocopy', '#zine', '#graffitizine', '#mudone'],
    likes: 420,
    commentsCount: 2,
    comments: [
      {
        id: 'c5',
        writer: 'FUZI',
        writerTag: 'FUZI',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
        text: 'Need 10 copies for my crew in France immediately.',
        textJp: 'フランスのクルー用に大至急10部必要だ。',
        timestamp: '2 days ago'
      }
    ],
    timestamp: '3 days ago',
    isLiked: true
  }
];

export const MOCK_SHOP_ITEMS: ShopItem[] = [
  {
    id: 's1',
    title: 'ANTI-STYLE CHRONICLES VOL. 4',
    titleJp: 'アンチスタイル・クロニクルズ Vol. 4',
    writer: 'MUD_ONE',
    writerTag: 'MUD_ONE',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    price: 15,
    previewUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    category: 'FANZINE',
    original: false,
    description: 'A5 Size staple-bound zine. Printed in high-contrast photocopy machines. Limited edition of 100 hand-numbered copies.',
    descriptionJp: 'A5サイズ、ホチキス留め。高コントラストコピー機で印刷。手書きナンバリング入り100部限定。',
    tags: ['#fanzine', '#photocopy', '#underground', '#zine'],
    isSoldOut: false,
    crew: 'NDS'
  },
  {
    id: 's2',
    title: 'THE COLD CONCRETE STENCIL BOARD',
    titleJp: '冷たいコンクリートのステンシルボード',
    writer: 'FUZI',
    writerTag: 'FUZI',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    price: 320,
    previewUrl: 'https://images.unsplash.com/photo-1572945281861-d7b1cf0335e2?auto=format&fit=crop&w=800&q=80',
    category: 'IGNORANT STYLE',
    original: true,
    description: 'Original spray & acrylic paint on reclaimed concrete sheet. Authentic street signature. Signed on reverse.',
    descriptionJp: '再生コンクリートシートにオリジナルのスプレーとアクリル。本物のストリート・シグネチャー。裏面にサイン入り。',
    tags: ['#original', '#canvas', '#concrete', '#ignorantstyle'],
    isSoldOut: false,
    crew: 'TPK'
  },
  {
    id: 's3',
    title: 'AGGRESSIVE LEAF BLACK BOOK INK',
    titleJp: '攻撃的リーフ・ブラックブック・インク',
    writer: 'GHOST_156',
    writerTag: 'GHOST_156',
    avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=200&q=80',
    price: 120,
    previewUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
    category: 'BLACK BOOK',
    original: true,
    description: 'Original sketch extracted from personal diary. Hard acid markers on heavyweight cartridge paper. Raw drips.',
    descriptionJp: '個人日記から切り出したオリジナルスケッチ。厚手ペーパーの上に強力なアシッドマーカー。生の液だれ。',
    tags: ['#original', '#sketch', '#marker', '#blackbook'],
    isSoldOut: true,
    crew: '156 CREW'
  },
  {
    id: 's4',
    title: 'METALLIC METEOR BOMB SHUTTER PRINT',
    titleJp: 'メタリック・メテオ ボム・シャッタープリント',
    writer: 'SAKE',
    writerTag: 'SAKE',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    price: 45,
    previewUrl: 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=800&q=80',
    category: 'STYLE',
    original: false,
    description: 'High-quality giclée print on 310gsm archive matte paper. Capture of the famous Osaka harbor shutter burner.',
    descriptionJp: '310gsmアーカイブマット紙への高品質ジークレープリント。有名な大阪港シャッターバーナーの記録。',
    tags: ['#print', '#osakaburner', '#giclee'],
    isSoldOut: false,
    crew: 'FTW'
  }
];
