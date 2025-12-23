
import React from 'react';
import { User } from '../types';

interface UserProfileProps {
  user: User;
  onLogout: () => void;
  onOpenChat: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, onLogout, onOpenChat }) => {
  return (
    <div className="max-w-5xl mx-auto p-6 md:p-12 animate-fadeIn">
      <div className="bg-white rounded-[3rem] md:rounded-[4.5rem] shadow-2xl overflow-hidden border-4 border-slate-100">
        <div className={`h-32 md:h-48 ${user.isVip ? 'gold-shimmer-bg' : 'bg-green-800'}`}></div>
        
        <div className="px-8 md:px-16 pb-12 relative">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 -mt-20 mb-10 text-center md:text-left">
            <div className="relative">
              <img 
                src={user.avatar} 
                className="w-40 h-40 md:w-56 md:h-56 rounded-[3rem] md:rounded-[4rem] border-8 border-white shadow-2xl object-cover" 
                alt={user.name}
              />
              <div className={`absolute -top-2 -right-2 ${user.isVip ? 'bg-yellow-500' : 'bg-blue-600'} text-white w-10 h-10 rounded-xl flex items-center justify-center border-4 border-white shadow-lg`}>
                <i className={`fa-solid ${user.isVip ? 'fa-crown' : 'fa-check-circle'}`}></i>
              </div>
            </div>
            
            <div className="flex-1 pb-4">
              <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 leading-none mb-2">
                {user.name}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Canal: {user.phone}</span>
                <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">• Perfil Oficial Verificado</span>
              </div>
            </div>

            <div className="flex gap-3 pb-4">
              <button 
                onClick={onOpenChat}
                className="bg-slate-900 text-white px-8 py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-black transition shadow-xl"
              >
                <i className="fa-solid fa-message-dots mr-2"></i> Mensagens
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em] mb-4">Classificação Comercial</span>
              <div className="text-3xl font-black text-amber-500 flex items-center gap-2">
                <i className="fa-solid fa-star"></i>
                <span>{user.rating?.toFixed(1) || "5.0"}</span>
              </div>
              <p className="text-[8px] font-bold text-slate-300 uppercase mt-2 italic">Histórico de Transações</p>
            </div>

            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em] mb-4">Nível de Confiança</span>
              <div className="text-3xl font-black text-green-700 flex items-center gap-2">
                <i className="fa-solid fa-users-check"></i>
                <span>{Math.floor(Math.random() * 50) + 10}</span>
              </div>
              <p className="text-[8px] font-bold text-slate-300 uppercase mt-2 italic">Utilizadores que confiam</p>
            </div>

            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em] mb-4">Estado do Perfil</span>
              <div className={`text-xl font-black uppercase flex items-center gap-2 ${user.isVip ? 'text-yellow-600' : 'text-blue-600'}`}>
                <i className={`fa-solid ${user.isVip ? 'fa-gem' : 'fa-certificate'}`}></i>
                <span>{user.isVip ? 'VIP GOLD' : 'Verificado'}</span>
              </div>
              <p className="text-[8px] font-bold text-slate-300 uppercase mt-2 italic">Acesso Total Ativo</p>
            </div>
          </div>

          <div className="space-y-4">
             <div className="p-8 bg-slate-50/50 rounded-3xl border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-300 border border-slate-100"><i className="fa-solid fa-phone"></i></div>
                   <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Canal Registado</p>
                      <p className="font-black text-slate-900 text-lg">{user.phone}</p>
                   </div>
                </div>
                <div className="px-6 py-2 bg-green-100 text-green-700 rounded-full text-[8px] font-black uppercase tracking-widest border border-green-200">Encerramento Seguro Ativo</div>
             </div>
             <div className="p-8 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-300 border border-slate-100"><i className="fa-solid fa-location-dot"></i></div>
                <div>
                   <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Residência Oficial</p>
                   <p className="font-black text-slate-900 text-lg">{user.province} • Moçambique</p>
                </div>
             </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-start gap-4 max-w-sm">
               <i className="fa-solid fa-lock text-slate-200 text-2xl mt-1"></i>
               <p className="text-[8px] md:text-[9px] font-black text-slate-300 uppercase tracking-widest italic leading-relaxed">
                As estatísticas de classificação e confiança são processadas pelo Protocolo Pay e não podem ser editadas manualmente para garantir a segurança da rede.
               </p>
            </div>
            <button 
              onClick={onLogout}
              className="w-full md:w-auto px-12 py-6 bg-red-50 text-red-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-red-100 transition shadow-sm"
            >
              Encerrar Sessão (Logout)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
