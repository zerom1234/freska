'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Product } from '@/lib/db';
import { useAuth } from '@/hooks/use-auth';
import { Trash2, ArrowLeft } from 'lucide-react';

interface CartItem {
  productId: string;
  quantity: number;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Map<string, Product>>(new Map());
  const [loading, setLoading] = useState(true);
  const [processingOrder, setProcessingOrder] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    loadCart();
  }, [isAuthenticated]);

  function loadCart() {
    try {
      const cartData = localStorage.getItem('cart');
      if (cartData) {
        const items = JSON.parse(cartData) as CartItem[];
        setCartItems(items);
        loadProducts(items);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      setLoading(false);
    }
  }

  async function loadProducts(items: CartItem[]) {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        const productMap = new Map<string, Product>();
        (data.products || []).forEach((product: Product) => {
          productMap.set(product.id, product);
        });
        setProducts(productMap);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }

  function updateQuantity(productId: string, quantity: number) {
    const newCart = cartItems.filter((item) => item.productId !== productId);
    if (quantity > 0) {
      newCart.push({ productId, quantity });
    }
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  }

  function removeItem(productId: string) {
    updateQuantity(productId, 0);
  }

  async function handleCheckout() {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    setProcessingOrder(true);

    try {
      const total = cartItems.reduce((sum, item) => {
        const product = products.get(item.productId);
        return sum + (product?.price || 0) * item.quantity;
      }, 0);

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          total,
        }),
      });

      if (res.ok) {
        localStorage.removeItem('cart');
        router.push('/checkout-success');
      } else {
        const data = await res.json();
        alert('Erreur: ' + (data.error || 'Erreur lors de la commande'));
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Erreur lors de la création de la commande');
    } finally {
      setProcessingOrder(false);
    }
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <p>Chargement du panier...</p>
        </div>
      </>
    );
  }

  if (cartItems.length === 0) {
    return (
      <>
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center space-y-6">
            <h1 className="text-3xl font-bold">Votre panier est vide</h1>
            <p className="text-muted-foreground">
              Commencez vos achats en explorant nos produits frais
            </p>
            <Link href="/products">
              <Button className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Continuer vos achats
              </Button>
            </Link>
          </div>
        </main>
      </>
    );
  }

  const total = cartItems.reduce((sum, item) => {
    const product = products.get(item.productId);
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/products" className="flex items-center gap-2 text-primary hover:underline mb-8">
          <ArrowLeft className="w-4 h-4" />
          Continuer les achats
        </Link>

        <h1 className="text-3xl font-bold mb-8">Votre panier</h1>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="md:col-span-2 space-y-4">
            {cartItems.map((item) => {
              const product = products.get(item.productId);
              if (!product) return null;

              return (
                <Card key={item.productId} className="p-4">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-gray-100 rounded flex-shrink-0">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.product_name}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-green-100 to-emerald-100 rounded flex items-center justify-center">
                          🌱
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold">{product.product_name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {product.price.toFixed(2)} Ar x {item.quantity}
                      </p>
                      <p className="font-semibold text-lg mt-2">
                        {(product.price * item.quantity).toFixed(2)} Ar
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                        >
                          −
                        </Button>
                        <span className="w-8 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                        >
                          +
                        </Button>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeItem(item.productId)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="md:col-span-1">
            <Card className="p-6 sticky top-20 space-y-4">
              <h2 className="text-xl font-bold">Résumé</h2>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Articles ({cartItems.length})</span>
                  <span>{total.toFixed(2)} Ar</span>
                </div>
                <div className="flex justify-between">
                  <span>Livraison</span>
                  <span>Gratuite</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">{total.toFixed(2)} Ar</span>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleCheckout}
                disabled={processingOrder}
              >
                {processingOrder ? 'Traitement...' : 'Procéder au paiement'}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                🔒 Paiement sécurisé
              </p>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}