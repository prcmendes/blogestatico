
export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  affiliateUrl?: string;
  ebookUrl?: string;
  createdAt: number;
}

export type View = 'home' | 'post' | 'admin' | 'create' | 'edit';

export interface AppState {
  posts: BlogPost[];
  currentView: View;
  selectedPostId: string | null;
}
