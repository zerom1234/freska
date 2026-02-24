'use client';

import React from 'react';
import { Product } from '@/lib/db';
import { Plus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [isAdding, setIsAdding] = React.useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Empêche l'ouverture du modal
    setIsAdding(true);
    onAddToCart(product);
    setTimeout(() => setIsAdding(false), 500);
  };

  const isAvailable = product.is_available && product.quantity_available > 0;

  // Formater le prix avec espaces pour les milliers
  const formattedPrice = product.price.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="card bg-base-100 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group border-2 border-emerald-100 hover:border-emerald-300 rounded-2xl h-full flex flex-col">
      {/* Image avec overlay de catégorie et prix */}
      <figure className="relative">
        <img
          src={product.image_url || '/placeholder.jpg'}
          alt={product.product_name}
          className="w-full h-40 object-cover rounded-t-2xl"
        />
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
          <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-md shadow-md">
            {product.category}
          </span>
          <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-md">
            {formattedPrice} Ar
            {product.unit && <span className="text-xs">/{product.unit}</span>}
          </span>
        </div>
        {!isAvailable && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent flex items-end justify-center pb-10 rounded-t-2xl">
            <span className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg transform hover:scale-105 transition-transform">
              Rupture
            </span>
          </div>
        )}
      </figure>

      <div className="card-body p-4 space-y-3 flex-1 flex flex-col">
        {/* Nom du produit */}
        <h2 className="card-title text-lg font-bold leading-tight text-foreground">
          {product.product_name}
        </h2>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed flex-1">
          {product.description || 'Aucune description disponible'}
        </p>

        {/* Séparateur décoratif */}
        <div className="flex items-center gap-2 my-2">
          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent flex-1"></div>
          <div className="w-2 h-2 bg-primary rounded-full"></div>
          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent flex-1"></div>
        </div>

        {/* Bouton principal */}
        <div className="flex items-center gap-2 mt-auto">
          <button
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed"
            onClick={handleAddToCart}
            disabled={!isAvailable}
          >
            {isAdding ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Ajout...</span>
              </div>
            ) : !isAvailable ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Indisponible</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Ajouter</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}