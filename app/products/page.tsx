'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { ProductCard } from '@/components/product-card';
import { ProductModal } from '@/components/product-modal';
import { Button } from '@/components/ui/button';
import { Product } from '@/lib/db';
import { useRouter } from 'next/navigation';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Map<string, number>>(new Map());
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleAddToCart(product: Product, quantity: number) {
    const newCart = new Map(cart);
    const currentQty = newCart.get(product.id) || 0;
    newCart.set(product.id, currentQty + quantity);
    setCart(newCart);
    
    // Sauvegarder dans localStorage
    const cartData = Array.from(newCart.entries()).map(([productId, qty]) => ({
      productId,
      quantity: qty,
    }));
    localStorage.setItem('cart', JSON.stringify(cartData));
  }

  function openProductModal(product: Product) {
    setSelectedProduct(product);
    setIsModalOpen(true);
  }

  function closeProductModal() {
    setIsModalOpen(false);
    setSelectedProduct(null);
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <p>Chargement des produits...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Nos produits</h1>
            <p className="text-muted-foreground">
              Découvrez nos produits frais de nos agriculteurs locaux
            </p>
          </div>
          {cart.size > 0 && (
            <Button 
              onClick={() => router.push('/cart')}
              className="gap-2"
            >
              🛒 Panier ({cart.size})
            </Button>
          )}
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              Aucun produit disponible pour le moment
            </p>
            <Button onClick={() => router.push('/')}>
              Retour à l'accueil
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => openProductModal(product)}
                className="cursor-pointer"
              >
                <ProductCard
                  product={product}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          isOpen={isModalOpen}
          onClose={closeProductModal}
          onAddToCart={handleAddToCart}
        />
      )}
    </>
  );
}