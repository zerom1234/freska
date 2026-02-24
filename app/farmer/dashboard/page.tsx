'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function FarmerDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'farmer') {
      router.push('/');
      return;
    }

    // Vérifier si l'agriculteur est approuvé
    checkApprovalStatus();
  }, [isAuthenticated, user, router]);

  async function checkApprovalStatus() {
    try {
      const res = await fetch('/api/farmers');
      if (res.ok) {
        const data = await res.json();
        if (!data.farmer?.approved) {
          // Rediriger vers la page d'attente si non approuvé
          router.push('/farmer/waiting-approval');
          return;
        }
      }
    } catch (error) {
      console.error('Error checking approval:', error);
    }
    
    loadProducts();
  }

  async function loadProducts() {
    try {
      // Récupérer les produits de l'agriculteur
      const res = await fetch('/api/farmer/products');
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

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Mon espace fermier</h1>
            <p className="text-muted-foreground">
              Bienvenue, {user?.fullName}
            </p>
          </div>
          <Link href="/farmer/add-product">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Ajouter un produit
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6">
            <h3 className="font-semibold text-muted-foreground">Produits</h3>
            <p className="text-3xl font-bold mt-2">{products.length}</p>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold text-muted-foreground">Commandes</h3>
            <p className="text-3xl font-bold mt-2">0</p>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold text-muted-foreground">Revenus</h3>
            <p className="text-3xl font-bold mt-2">0 Ar</p>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Mes produits</h2>
          
          {loading ? (
            <p>Chargement...</p>
          ) : products.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">
                Vous n'avez pas encore ajouté de produits
              </p>
              <Link href="/farmer/add-product">
                <Button>Ajouter mon premier produit</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <Card key={product.id} className="p-4">
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-sm text-muted-foreground">{product.description}</p>
                  <div className="flex justify-between items-center mt-4">
                    <span className="font-bold">{product.price.toFixed(2)} Ar</span>
                    <span className="text-sm text-muted-foreground">
                      Stock: {product.quantity_available || product.stock}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
