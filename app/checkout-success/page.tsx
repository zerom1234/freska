'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { useEffect } from 'react';

export default function CheckoutSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // Rediriger après 5 secondes
    const timer = setTimeout(() => {
      router.push('/products');
    }, 5000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <Card className="max-w-md w-full mx-4 p-8 text-center space-y-6">
          <div className="flex justify-center">
            <CheckCircle className="w-16 h-16 text-green-600" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Commande confirmée !</h1>
            <p className="text-muted-foreground">
              Merci pour votre achat. Votre commande a été reçue et sera traitée rapidement.
            </p>
          </div>

          <div className="bg-accent p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Vous recevrez un email de confirmation avec les détails de votre commande.
            </p>
          </div>

          <div className="space-y-3">
            <Button className="w-full" onClick={() => router.push('/products')}>
              Continuer vos achats
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push('/')}
            >
              Retour à l'accueil
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Redirection dans 5 secondes...
          </p>
        </Card>
      </main>
    </>
  );
}
