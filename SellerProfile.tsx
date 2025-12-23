
import React, { useState } from 'react';
import { Seller, Product } from '../types';
import { ProductCard } from './ProductCard';

interface SellerProfileProps {
  seller: Seller;
  products: Product[];
  onProductClick: (p: Product) => void;
  onBack: () => void;
  isTrusted: boolean;
  onToggleTrust: () => void;
  onRate: (rating: number) => void;
  currentUserRating?: number;
}

export const SellerProfile: React.FC<SellerProfileProps> = ({ 
  seller, 
  products, 
  onProductClick, 
  onBack,
  isTrusted,
  onToggleTrust,
  onRate,
  currentUserRating
}) => {
  const [showFullAvatar, setShowFullAvatar] = useState(false);
  const sellerProducts = products.filter(p => p.seller.id === seller.id);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fadeIn">
      {showFullAvatar && (
        <div className="fixed inset-0 bg-black/95 z-[3000] flex items-center justify-center p-4" onClick={() => setShowFullAvatar(false)}>
          <img src={seller.avatar} className="max-w-full max-h-full rounded-3xl shadow-2xl" alt={seller.name} />
          <button className="absolute top-10 right-10 text-white text-4xl hover:scale-110 transition"><i className="fa-solid fa-xmark"></i></button>
        </div>
      )}

      <button onClick={onBack} className="mb-8 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-green-700 transition flex items-center">
        <i className="fa-solid fa-arrow-left mr-3"></i> Voltar ao Mercado
      </button>

      <div className="bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-gray-100">
        <div className={`h-48 md:h-64 ${seller.isVip ? 'gold-shimmer-bg gold-ultra-lite' : 'bg-green-700'}`}></div>
        <div className="px-8 md:px-20 pb-16">
          <div className="relative -mt-24 mb-10 flex flex-col md:flex-row items-end gap-8 text-center md:text-left">
            <div className="relative group cursor-pointer mx-auto md:mx-0" onClick={() => setShowFullAvatar(true)}>
              <img src={seller.avatar} className="w-48 h-48 rounded-[3rem] border-8 border-white shadow-2xl object-cover transition-transform group-hover:scale-105" />
              {seller.isVip && (
                <div className="absolute -top-4 -right-4 bg-yellow-950 text-yellow-400 w-12 h-12 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl">
                  <i className="fa-solid fa-crown"></i>
                </div>
              )}
            </div>
            <div className="flex-1 pb-4">
              <h1 className="text-4xl font-black uppercase tracking-tighter mb-1">{seller.fullName || seller.name}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                <span><i className="fa-solid fa-store mr-2 text-green-700"></i>{seller.name}</span>
                <span><i className="fa-solid fa-location-dot mr-2 text-green-700"></i>{seller.location}</span>
                <span className={seller.isVip ? 'text-amber-600' : 'text-gray-400'}>
                  <i className={`fa-solid ${seller.isVip ? 'fa-crown' : 'fa-user'} mr-2`}></i>
                  {seller.isVip ? 'Vendedor VIP Gold' : 'Vendedor Grátis'}
                </span>
              </div>
            </div>
            <div className="flex gap-4 pb-4 mx-auto md:mx-0">
              <button 
                onClick={onToggleTrust}
                className={`px-10 py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all shadow-xl active:scale-95 ${
                  isTrusted ? 'bg-red-50 text-red-600 border-2 border-red-100' : 'bg-green-700 text-white'
                }`}
              >
                <i className={`fa-solid ${isTrusted ? 'fa-heart-crack' : 'fa-handshake-angle'} mr-2`}></i>
                {isTrusted ? 'Deixar de Confiar' : 'Confiar no Vendedor'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-1 space-y-8">
              <div className="p-10 bg-gray-50 rounded-[2.5rem] border border-gray-100">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">Classificar Vendedor</h3>
                <div className="flex items-center gap-2 text-3xl font-black text-amber-500 mb-6">
                  <i className="fa-solid fa-star"></i>
                  <span>{seller.rating}</span>
                  <span className="text-gray-300 text-sm">/ 5.0</span>
                </div>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(star => (
                    <button 
                      key={star} 
                      onClick={() => onRate(star)}
                      className={`w-10 h-10 rounded-xl border transition-all flex items-center justify-center ${
                        currentUserRating && currentUserRating >= star 
                        ? 'bg-amber-100 border-amber-300 text-amber-500 shadow-sm' 
                        : 'bg-white border-gray-100 text-gray-300 hover:text-amber-400 hover:border-amber-200'
                      }`}
                      title={currentUserRating === star ? "Remover avaliação" : `Classificar com ${star} estrelas`}
                    >
                      <i className="fa-solid fa-star"></i>
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-[9px] font-bold text-gray-500 uppercase tracking-widest">
                  {seller.reviewsCount} {seller.reviewsCount === 1 ? 'Avaliação' : 'Avaliações'} • {currentUserRating ? 'Tu classificaste' : 'Classifica agora'}
                </p>
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-relaxed italic">
                    * Sistema justo: 1 avaliação por utilizador. Clica novamente no valor para desmarcar.
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-10">Montra de {seller.name}</h3>
              <div className="grid grid-cols-2 gap-4">
                {sellerProducts.length > 0 ? (
                  sellerProducts.map(p => (
                    <ProductCard key={p.id} product={p} onClick={onProductClick} onSellerClick={() => {}} />
                  ))
                ) : (
                  <div className="col-span-full py-20 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
                    <p className="text-gray-400 font-black uppercase text-[10px] tracking-widest">Este vendedor ainda não tem produtos ativos.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
