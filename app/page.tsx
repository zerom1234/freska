import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Leaf, Users, TrendingUp } from 'lucide-react';

export const metadata = {
  title: 'FRESKA - Marché agricole en ligne',
  description: 'Achetez des produits agricoles frais directement des agriculteurs locaux',
};

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-green-50 to-emerald-50 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-6">
              <h1 className="text-5xl font-bold text-gray-900">
                Marché Agricole en Ligne
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Achetez des produits agricoles frais directement des agriculteurs locaux. 
                Supportez l'agriculture locale et savourez la qualité.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/products">
                  <Button size="lg" className="bg-green-600 hover:bg-green-700">
                    Explorer les produits
                  </Button>
                </Link>
                <Link href="/postuler">
                  <Button size="lg" variant="outline">
                    Postuler pour devenir fournisseur
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">
              Pourquoi choisir AgriBou ?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <Leaf className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Produits Frais</h3>
                <p className="text-gray-600">
                  Fruits et légumes frais cueillis directement des fermes locales
                </p>
              </div>
              <div className="text-center p-6">
                <Users className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Agriculteurs Locaux</h3>
                <p className="text-gray-600">
                  Soutenez les agriculteurs locaux en achetant directement
                </p>
              </div>
              <div className="text-center p-6">
                <TrendingUp className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Prix Équitables</h3>
                <p className="text-gray-600">
                  Meilleurs prix grâce à l'élimination des intermédiaires
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-green-600 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-3xl font-bold">Prêt à commencer ?</h2>
            <p className="text-lg opacity-90">
              Rejoignez notre communauté d'acheteurs passionnés par les produits frais et locaux
            </p>
            <Link href="/products">
              <Button size="lg" variant="secondary">
                Voir tous les produits
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
