'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function SetupPage() {
  const [adminCreated, setAdminCreated] = useState(false);
  const [dataSeeded, setDataSeeded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function createAdmin() {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch('/api/setup/create-admin', { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        setAdminCreated(true);
        setMessage(`Admin créé! Email: ${data.admin.email} | Mot de passe: ${data.admin.password}`);
      } else {
        setError(data.error || 'Erreur lors de la création du compte admin');
      }
    } catch (err) {
      setError('Erreur lors de la création du compte admin');
    } finally {
      setLoading(false);
    }
  }

  async function seedProducts() {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch('/api/setup/seed-products', { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        setDataSeeded(true);
        setMessage(`Données créées! Agriculteur: ${data.farmer.email} | Mot de passe: ${data.farmer.password} | ${data.productsCount} produits créés`);
      } else {
        setError(data.error || 'Erreur lors de la création des données');
      }
    } catch (err) {
      setError('Erreur lors de la création des données');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Configuration AgriBou</CardTitle>
            <CardDescription>
              Initialisez votre application avec des comptes et données de test
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {message && (
              <div className="bg-green-50 border border-green-200 text-green-900 px-4 py-3 rounded-lg">
                <p className="font-mono text-sm">{message}</p>
              </div>
            )}

            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg flex gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div className="border rounded-lg p-6 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">1. Créer un compte Admin</h3>
                    <p className="text-sm text-muted-foreground">
                      Crée un compte administrateur pour gérer la plateforme
                    </p>
                  </div>
                  {adminCreated && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
                <Button
                  onClick={createAdmin}
                  disabled={loading || adminCreated}
                  className="w-full"
                >
                  {loading ? 'Création...' : adminCreated ? 'Compte créé ✓' : 'Créer le compte admin'}
                </Button>
              </div>

              <div className="border rounded-lg p-6 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">2. Générer des données de test</h3>
                    <p className="text-sm text-muted-foreground">
                      Crée un agriculteur de test avec 6 produits frais
                    </p>
                  </div>
                  {dataSeeded && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
                <Button
                  onClick={seedProducts}
                  disabled={loading || dataSeeded}
                  className="w-full"
                >
                  {loading ? 'Création...' : dataSeeded ? 'Données créées ✓' : 'Générer les données'}
                </Button>
              </div>
            </div>

            {adminCreated && dataSeeded && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold">Configuration terminée !</h4>
                <div className="space-y-2 text-sm">
                  <p>Vous pouvez maintenant tester l'application:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Admin: admin@freska.fr / admin123</li>
                    <li>Farmer: farmer1@freska.fr / farmer123</li>
                    <li>Visitez <a href="/products" className="text-primary hover:underline">/products</a> pour voir les produits</li>
                    <li>Visitez <a href="/admin-access" className="text-primary hover:underline">/admin-access</a> pour accéder à l'admin (URL secrète)</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
