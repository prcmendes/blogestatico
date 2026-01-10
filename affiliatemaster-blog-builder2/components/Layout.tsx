
import React from 'react';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: View;
  setView: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, setView }) => {
  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div 
              className="flex items-center cursor-pointer group" 
              onClick={() => { setView('home'); window.scrollTo(0,0); }}
            >
              <div className="bg-slate-900 p-2.5 rounded-2xl mr-3 group-hover:rotate-12 transition-transform duration-300 shadow-lg">
                <i className="fas fa-rocket text-indigo-400 text-xl"></i>
              </div>
              <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-900 tracking-tighter">
                AffiliateMaster
              </span>
            </div>
            
            <nav className="flex items-center space-x-8">
              <button 
                onClick={() => { setView('home'); window.scrollTo(0,0); }}
                className={`text-sm font-black uppercase tracking-widest transition-colors ${currentView === 'home' ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-900'}`}
              >
                Blog
              </button>
              <button 
                onClick={() => { setView('admin'); window.scrollTo(0,0); }}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
              >
                <i className="fas fa-cog"></i>
                Dashboard
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-100 py-16 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex justify-center items-center gap-2 text-slate-900 font-black text-xl mb-4">
            <i className="fas fa-rocket text-indigo-600"></i>
            <span>AffiliateMaster</span>
          </div>
          <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
            Seu blog de alta performance para vendas de afiliados e produtos digitais. Estático, seguro e focado em resultados.
          </p>
          <div className="pt-8 text-[10px] text-slate-300 font-bold uppercase tracking-widest">
            &copy; 2024 AffiliateMaster. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
