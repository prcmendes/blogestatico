
import React from 'react';
import { BlogPost } from '../types';

interface PostCardProps {
  post: BlogPost;
  onClick: (id: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onClick }) => {
  return (
    <article 
      className="group bg-white rounded-[2rem] border border-slate-100 overflow-hidden hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500 cursor-pointer"
      onClick={() => onClick(post.id)}
    >
      <div className="relative h-56 overflow-hidden">
        <img 
          src={post.imageUrl || `https://picsum.photos/seed/${post.id}/800/400`} 
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-5 left-5">
          <span className="px-4 py-2 bg-white/95 backdrop-blur-sm text-indigo-600 text-[10px] font-black rounded-xl uppercase tracking-widest shadow-lg">
            {post.category}
          </span>
        </div>
      </div>
      
      <div className="p-8">
        <div className="flex items-center gap-2 text-slate-400 text-xs mb-4 font-bold uppercase tracking-tighter">
          <i className="far fa-calendar"></i>
          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        </div>
        <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors mb-4 line-clamp-2 leading-tight">
          {post.title}
        </h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-8 line-clamp-3">
          {post.excerpt}
        </p>
        
        <div className="flex gap-2">
          {post.affiliateUrl && (
            <span className="text-[9px] bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg font-black uppercase tracking-widest border border-emerald-100">
              <i className="fas fa-tag mr-1"></i> Afiliado
            </span>
          )}
          {post.ebookUrl && (
            <span className="text-[9px] bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg font-black uppercase tracking-widest border border-blue-100">
              <i className="fas fa-book mr-1"></i> Ebook
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default PostCard;
