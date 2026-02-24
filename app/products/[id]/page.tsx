'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Product } from '@/lib/db';
import { ArrowLeft, ShoppingCart, Star } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    loadProduct();
  }, []);

  async function loadProduct() {
    try {
      const { id } = await params;
      const res = await fetch(`/api/products/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Produit non trouvé');
      }
    } catch (err) {
      setError('Erreur lors du chargement du produit');
    } finally {
      setLoading(false);
    }
  }

  function handleAddToCart() {
    if (!product) return;

    const cart = localStorage.getItem('cart');
    const cartItems = cart ? JSON.parse(cart) : [];
    const existingItem = cartItems.find((item: any) => item.productId === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cartItems.push({ productId: product.id, quantity });
    }

    localStorage.setItem('cart', JSON.stringify(cartItems));
    router.push('/cart');
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12">
          <p>Chargement...</p>
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">{error || 'Produit non trouvé'}</h1>
          <Link href="/products">
            <Button>Retour aux produits</Button>
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-12">
        <Link href="/products" className="flex items-center gap-2 text-primary hover:underline mb-8">
          <ArrowLeft className="w-4 h-4" />
          Retour aux produits
        </Link>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Image */}
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.product_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                <span className="text-6xl">🌱</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <span className="text-sm text-muted-foreground bg-accent px-3 py-1 rounded">
                {product.category}
              </span>
              <h1 className="text-4xl font-bold mt-2">{product.product_name}</h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 text-yellow-500 fill-yellow-500"
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">(4.5 - 12 avis)</span>
            </div>

            <div className="space-y-2">
              <p className="text-xl font-bold text-primary">
                {product.price.toFixed(2)} Ar
              </p>
              {product.quantity_available > 0 && product.is_available ? (
                <p className="text-sm text-green-600 font-semibold">
                  ✓ {product.quantity_available} unité(s) disponible(s)
                </p>
              ) : (
                <p className="text-sm text-red-600 font-semibold">
                  ✗ Rupture de stock
                </p>
              )}
            </div>

            <div className="border-t border-b py-6">
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>


            {product.quantity_available > 0 && product.is_available && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <label className="font-semibold">Quantité:</label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      −
                    </Button>
                    <span className="w-8 text-center font-semibold">{quantity}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full gap-2"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="w-5 h-5" />
                  Ajouter au panier
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}