'use client';

import React from 'react';
import { Product } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, ShoppingCart, Plus, Minus } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductModal({ product, isOpen, onClose, onAddToCart }: ProductModalProps) {
  const [quantity, setQuantity] = React.useState(1);
  const router = useRouter();

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isAvailable = product.is_available && product.quantity_available > 0;

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-background rounded-2xl shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-4 right-4 z-10 p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-accent transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Image section */}
          <div className="relative bg-gray-100 h-full min-h-[300px]">
            <img
              src={product.image_url || '/placeholder.jpg'}
              alt={product.product_name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
                {product.category}
              </span>
            </div>
          </div>

          {/* Details section */}
          <div className="p-8 space-y-6">
            <div>
              <h1 className="text-3xl font-bold leading-tight mb-2">
                {product.product_name}
              </h1>
            </div>

            {/* Price */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 p-4 rounded-xl">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-primary">
                  {product.price.toLocaleString('fr-FR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} Ar
                </span>
                {product.unit && (
                  <span className="text-muted-foreground">/{product.unit}</span>
                )}
              </div>
              {isAvailable ? (
                <p className="text-sm text-green-600 font-semibold mt-2">
                  ✓ {product.quantity_available} unité(s) disponible(s)
                </p>
              ) : (
                <p className="text-sm text-red-600 font-semibold mt-2">
                  ✗ Rupture de stock
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description || 'Aucune description disponible'}
              </p>
            </div>

            {/* Quantity selector */}
            {isAvailable && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="font-semibold">Quantité:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-10 h-10"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-12 text-center font-bold text-lg">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-10 h-10"
                      onClick={() => setQuantity(Math.min(product.quantity_available, quantity + 1))}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full gap-2 py-6 text-lg"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-5 h-5" />
                  Ajouter au panier - {(product.price * quantity).toLocaleString('fr-FR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} Ar
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}