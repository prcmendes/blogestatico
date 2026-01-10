
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import PostCard from './components/PostCard';
import { BlogPost, View } from './types';
import { generateContentSuggestion } from './services/geminiService';

const INITIAL_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Como Viver de Afiliado em 2025',
    excerpt: 'Descubra as estratégias mais quentes para gerar renda passiva recomendando produtos de qualidade.',
    content: 'O mercado de afiliados mudou. Hoje, autoridade e confiança valem mais do que qualquer link de spam...',
    category: 'Marketing',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
    affiliateUrl: 'https://exemplo.com/curso-afiliado',
    createdAt: Date.now() - 86400000 * 5,
  }
];

const App: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [view, setView] = useState<View>('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'loading'>('loading');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Partial<BlogPost>>({
    title: '', excerpt: '', content: '', category: 'Geral', imageUrl: '', affiliateUrl: '', ebookUrl: ''
  });

  useEffect(() => {
    const loadData = async () => {
      setSaveStatus('loading');
      const localData = localStorage.getItem('affiliate_blog_data');
      
      let finalPosts = INITIAL_POSTS;

      try {
        const response = await fetch('/data.json');
        if (response.ok) {
          const staticPosts = await response.json();
          if (Array.isArray(staticPosts) && staticPosts.length > 0) {
            finalPosts = staticPosts;
          }
        }
      } catch (e) {
        console.log("Aguardando data.json ou usando padrão.");
      }

      if (localData) {
        try {
          const parsedLocal = JSON.parse(localData);
          if (Array.isArray(parsedLocal) && parsedLocal.length > 0) {
            // Se o local for mais novo ou diferente, podemos mesclar ou preferir o local para edição
            finalPosts = parsedLocal;
          }
        } catch (e) {
          console.error("Erro no cache local");
        }
      }

      setPosts(finalPosts);
      setSaveStatus('saved');
    };

    loadData();
  }, []);

  useEffect(() => {
    if (saveStatus !== 'loading' && posts.length >= 0) {
      setSaveStatus('saving');
      localStorage.setItem('affiliate_blog_data', JSON.stringify(posts));
      const timer = setTimeout(() => setSaveStatus('saved'), 600);
      return () => clearTimeout(timer);
    }
  }, [posts, saveStatus]);

  const handleCreatePost = () => {
    if (!form.title) return alert("Título é obrigatório");
    const newPost: BlogPost = {
      ...(form as BlogPost),
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
    };
    setPosts([newPost, ...posts]);
    setView('admin');
    resetForm();
  };

  const handleUpdatePost = () => {
    if (!selectedPostId) return;
    setPosts(posts.map(p => p.id === selectedPostId ? { ...p, ...form } as BlogPost : p));
    setView('admin');
    resetForm();
  };

  const handleDeletePost = (id: string) => {
    if (window.confirm('Excluir este post permanentemente?')) {
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  const resetForm = () => {
    setForm({ title: '', excerpt: '', content: '', category: 'Geral', imageUrl: '', affiliateUrl: '', ebookUrl: '' });
    setSelectedPostId(null);
  };

  const handleEdit = (post: BlogPost) => {
    setForm(post);
    setSelectedPostId(post.id);
    setView('edit');
  };

  const exportData = () => {
    const dataStr = JSON.stringify(posts, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `data.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          if (window.confirm("Isso substituirá seus posts atuais. Continuar?")) {
            setPosts(json);
            alert("Posts importados com sucesso!");
          }
        }
      } catch (err) {
        alert("Arquivo JSON inválido.");
      }
    };
    reader.readAsText(file);
  };

  const handleAiSuggest = async () => {
    if (!form.title) return alert("Digite um título para a IA se basear.");
    setIsAiLoading(true);
    const suggestion = await generateContentSuggestion(form.title);
    if (suggestion) {
      setForm(prev => ({
        ...prev,
        title: suggestion.title,
        excerpt: suggestion.excerpt,
        content: `## Introdução\n${suggestion.excerpt}\n\n## Pontos Principais\n${suggestion.keyPoints.map((p: string) => `- ${p}`).join('\n')}\n\n## Conclusão\nEsperamos que este conteúdo ajude você a crescer seus resultados! [Link de Afiliado/Ebook aqui]`
      }));
    }
    setIsAiLoading(false);
  };

  return (
    <Layout currentView={view} setView={setView}>
      {saveStatus === 'loading' ? (
        <div className="flex items-center justify-center py-40">
          <i className="fas fa-spinner fa-spin text-4xl text-indigo-600"></i>
        </div>
      ) : (
        <>
          {view === 'home' && (
            <div className="space-y-12 animate-in fade-in duration-500">
              <section className="text-center max-w-3xl mx-auto py-10">
                <h1 className="text-5xl font-black text-slate-900 tracking-tight">Blog <span className="text-indigo-600 underline decoration-indigo-200 decoration-8 underline-offset-8">Premium</span></h1>
                <p className="text-lg text-slate-500 mt-6 leading-relaxed">As melhores recomendações de produtos digitais e ebooks para acelerar seu conhecimento.</p>
              </section>
              
              {posts.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                  <i className="fas fa-newspaper text-slate-200 text-6xl mb-4"></i>
                  <p className="text-slate-400 font-bold">Nenhum post publicado ainda.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {posts.map(post => (
                    <PostCard key={post.id} post={post} onClick={(id) => { setSelectedPostId(id); setView('post'); window.scrollTo(0,0); }} />
                  ))}
                </div>
              )}
            </div>
          )}

          {view === 'post' && (
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8">
              <button onClick={() => setView('home')} className="group text-slate-400 hover:text-indigo-600 font-bold mb-12 flex items-center gap-3 transition-colors">
                <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:border-indigo-100 group-hover:bg-indigo-50">
                  <i className="fas fa-arrow-left"></i>
                </div>
                <span>Voltar para o Início</span>
              </button>
              
              {posts.find(p => p.id === selectedPostId) && (
                <article className="space-y-12">
                  <div className="relative">
                    <img 
                      src={posts.find(p => p.id === selectedPostId)?.imageUrl || `https://picsum.photos/seed/${selectedPostId}/1200/600`} 
                      className="w-full aspect-video object-cover rounded-[3rem] shadow-2xl" 
                    />
                    <div className="absolute -bottom-6 left-10">
                      <span className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">
                        {posts.find(p => p.id === selectedPostId)?.category}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6 pt-4">
                    <h1 className="text-4xl md:text-7xl font-black text-slate-900 leading-[1.1] tracking-tighter">
                      {posts.find(p => p.id === selectedPostId)?.title}
                    </h1>
                    <div className="flex items-center gap-4 text-slate-400 font-bold text-sm uppercase tracking-widest">
                      <i className="far fa-clock"></i>
                      <span>{new Date(posts.find(p => p.id === selectedPostId)?.createdAt || 0).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="prose prose-slate prose-xl max-w-none text-slate-700 whitespace-pre-wrap font-serif leading-relaxed border-t border-slate-100 pt-12">
                    {posts.find(p => p.id === selectedPostId)?.content}
                  </div>

                  <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-100 space-y-6 text-center">
                    <h3 className="text-2xl font-black text-slate-900">Gostou deste conteúdo?</h3>
                    <p className="text-slate-500 font-medium">Aproveite nossas recomendações exclusivas abaixo:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {posts.find(p => p.id === selectedPostId)?.affiliateUrl && (
                        <a href={posts.find(p => p.id === selectedPostId)?.affiliateUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 p-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-3xl text-lg font-black shadow-xl shadow-emerald-100 transition-all hover:-translate-y-1">
                          <i className="fas fa-shopping-cart"></i>
                          Comprar Agora
                        </a>
                      )}
                      {posts.find(p => p.id === selectedPostId)?.ebookUrl && (
                        <a href={posts.find(p => p.id === selectedPostId)?.ebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 p-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-3xl text-lg font-black shadow-xl shadow-indigo-100 transition-all hover:-translate-y-1">
                          <i className="fas fa-download"></i>
                          Baixar Ebook
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )}
            </div>
          )}

          {view === 'admin' && (
            <div className="space-y-10 animate-in slide-in-from-bottom-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-10 rounded-[2.5rem] border shadow-sm">
                <div>
                  <h2 className="text-4xl font-black text-slate-900">Dashboard</h2>
                  <p className="text-slate-400 font-medium mt-1">Gerencie suas postagens e publicações.</p>
                </div>
                <div className="flex gap-3">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImportJson} 
                    accept=".json" 
                    className="hidden" 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()} 
                    className="bg-slate-100 text-slate-600 px-6 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-colors flex items-center gap-2"
                  >
                    <i className="fas fa-upload"></i> Importar JSON
                  </button>
                  <button 
                    onClick={() => { resetForm(); setView('create'); }} 
                    className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    + Novo Post
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
                {posts.length === 0 ? (
                  <div className="p-20 text-center text-slate-300">Nenhum post disponível.</div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Título do Post</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Categoria</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {posts.map(post => (
                        <tr key={post.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-8 py-6">
                            <div className="font-bold text-slate-900">{post.title}</div>
                            <div className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-tight">ID: {post.id}</div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest">
                              {post.category}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-right space-x-2">
                            <button onClick={() => handleEdit(post)} className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all">
                              <i className="fas fa-edit text-xs"></i>
                            </button>
                            <button onClick={() => handleDeletePost(post.id)} className="w-10 h-10 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all">
                              <i className="fas fa-trash text-xs"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-indigo-900 text-white p-10 rounded-[3rem] space-y-6 relative overflow-hidden group">
                  <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                  <div className="relative z-10 space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/30 rounded-xl text-xs font-black uppercase tracking-widest mb-4">
                      <i className="fas fa-globe"></i> Passo 1: Publicar
                    </div>
                    <h4 className="text-3xl font-black leading-tight">Como atualizar seu blog online?</h4>
                    <p className="text-indigo-200 text-sm leading-relaxed">
                      Sempre que você criar ou deletar posts aqui, eles ficam salvos apenas no seu navegador. 
                      Para que o mundo veja as mudanças, clique no botão abaixo para baixar o novo arquivo de dados.
                    </p>
                    <button 
                      onClick={exportData} 
                      className="w-full bg-white text-indigo-900 px-8 py-5 rounded-[1.5rem] font-black text-lg shadow-2xl hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
                    >
                      <i className="fas fa-file-download"></i>
                      Baixar data.json Atualizado
                    </button>
                  </div>
                </div>

                <div className="bg-slate-900 text-white p-10 rounded-[3rem] space-y-6">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 rounded-xl text-xs font-black uppercase tracking-widest mb-4">
                    <i className="fas fa-rocket"></i> Passo 2: Netlify
                  </div>
                  <h4 className="text-3xl font-black">Subir no Netlify</h4>
                  <ul className="space-y-4">
                    <li className="flex gap-4 items-start">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-black shrink-0">1</div>
                      <p className="text-slate-400 text-sm">Vá para a pasta do seu projeto no computador.</p>
                    </li>
                    <li className="flex gap-4 items-start">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-black shrink-0">2</div>
                      <p className="text-slate-400 text-sm">Substitua o arquivo <span className="text-white font-bold">data.json</span> antigo pelo que você acabou de baixar.</p>
                    </li>
                    <li className="flex gap-4 items-start">
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-black shrink-0">3</div>
                      <p className="text-slate-400 text-sm">Arraste a pasta inteira para o Netlify Drop ou faça o commit no seu GitHub.</p>
                    </li>
                  </ul>
                  <div className="pt-4">
                    <a href="https://app.netlify.com" target="_blank" className="text-indigo-400 font-black text-sm uppercase tracking-widest hover:text-indigo-300 flex items-center gap-2">
                      Abrir Netlify Dashboard <i className="fas fa-external-link-alt"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {(view === 'create' || view === 'edit') && (
            <div className="max-w-5xl mx-auto space-y-8 animate-in zoom-in-95 duration-300">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter">
                    {view === 'edit' ? 'Ajustar' : 'Novo'} <span className="text-indigo-600">Conteúdo</span>
                  </h2>
                  <p className="text-slate-400 font-medium mt-2">Crie experiências de leitura incríveis para seus clientes.</p>
                </div>
                <button 
                  onClick={handleAiSuggest} 
                  disabled={isAiLoading} 
                  className={`px-8 py-5 rounded-2xl font-black flex items-center gap-3 transition-all shadow-lg ${isAiLoading ? 'bg-slate-200 text-slate-400' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                >
                  {isAiLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-magic text-indigo-400"></i>}
                  {isAiLoading ? 'IA Pensando...' : 'Assistente de IA'}
                </button>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                 <div className="lg:col-span-2 space-y-6">
                   <div className="bg-white p-10 rounded-[3rem] border shadow-sm space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Título do Post</label>
                        <input type="text" placeholder="Ex: Melhores Gadgets de 2025..." className="w-full p-6 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 transition-all font-bold text-xl" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Conteúdo do Post (Markdown suportado)</label>
                        <textarea placeholder="Escreva aqui o corpo do seu texto..." className="w-full p-6 bg-slate-50 rounded-2xl border border-slate-100 min-h-[400px] outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 transition-all leading-relaxed" value={form.content} onChange={e => setForm({...form, content: e.target.value})} />
                      </div>
                   </div>
                 </div>

                 <div className="space-y-6">
                   <div className="bg-white p-8 rounded-[3rem] border shadow-sm space-y-6">
                      <h4 className="font-black text-slate-900 border-b border-slate-50 pb-4">Configurações</h4>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Categoria</label>
                        <input type="text" className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 font-bold" value={form.category} onChange={e => setForm({...form, category: e.target.value})} />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">URL da Imagem</label>
                        <input type="text" placeholder="https://..." className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 font-medium text-sm" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Breve Resumo</label>
                        <textarea className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 min-h-[100px] text-sm" value={form.excerpt} onChange={e => setForm({...form, excerpt: e.target.value})} />
                      </div>
                   </div>

                   <div className="bg-white p-8 rounded-[3rem] border border-emerald-100 shadow-sm space-y-6">
                      <h4 className="font-black text-emerald-900 border-b border-emerald-50 pb-4">Links de Conversão</h4>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-emerald-600 ml-2">Link de Afiliado</label>
                        <div className="relative">
                          <i className="fas fa-link absolute left-4 top-1/2 -translate-y-1/2 text-emerald-300"></i>
                          <input type="text" placeholder="https://amazon.com/..." className="w-full p-4 pl-12 bg-emerald-50/50 rounded-xl border border-emerald-100 font-medium text-sm focus:border-emerald-500 outline-none" value={form.affiliateUrl} onChange={e => setForm({...form, affiliateUrl: e.target.value})} />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-blue-600 ml-2">Link do Ebook</label>
                        <div className="relative">
                          <i className="fas fa-book absolute left-4 top-1/2 -translate-y-1/2 text-blue-300"></i>
                          <input type="text" placeholder="https://hotmart.com/..." className="w-full p-4 pl-12 bg-blue-50/50 rounded-xl border border-blue-100 font-medium text-sm focus:border-blue-500 outline-none" value={form.ebookUrl} onChange={e => setForm({...form, ebookUrl: e.target.value})} />
                        </div>
                      </div>
                   </div>

                   <div className="flex flex-col gap-3">
                    <button onClick={view === 'edit' ? handleUpdatePost : handleCreatePost} className="w-full p-6 bg-indigo-600 text-white rounded-[1.5rem] font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all">
                      Confirmar e Salvar
                    </button>
                    <button onClick={() => setView('admin')} className="w-full p-4 text-slate-400 font-bold hover:text-slate-600 transition-colors">
                      Descartar Alterações
                    </button>
                   </div>
                 </div>
               </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default App;
