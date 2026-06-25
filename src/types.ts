export type Category = 
  | 'STYLE' 
  | 'BLACK BOOK' 
  | 'STREET' 
  | 'IGNORANT STYLE' 
  | 'FANZINE';

export interface Comment {
  id: string;
  writer: string;
  writerTag: string;
  avatar: string;
  text: string;
  textJp?: string;
  timestamp: string;
}

export interface Post {
  id: string;
  author: string;
  authorTag: string;
  avatar: string;
  city: string;
  cityJp: string;
  crew?: string;
  content: string;
  contentJp?: string;
  imageUrl: string;
  drawnTagUrl?: string;
  category: Category;
  tags: string[];
  likes: number;
  commentsCount: number;
  comments: Comment[];
  timestamp: string;
  isLiked: boolean;
}

export interface ShopItem {
  id: string;
  title: string;
  titleJp: string;
  writer: string;
  writerTag: string;
  avatar: string;
  price: number; // in USD or JPY
  previewUrl: string;
  category: Category;
  original: boolean;
  description: string;
  descriptionJp?: string;
  tags: string[];
  isSoldOut: boolean;
  crew?: string;
}

export interface WriterProfile {
  id: string;
  tag: string;
  avatar: string;
  bio: string;
  bioJp: string;
  city: string;
  cityJp: string;
  crew: string;
  followers: number;
  following: number;
  piecesCount: number;
  styles: string[];
}
