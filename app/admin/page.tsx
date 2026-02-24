'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

interface Application {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  farm_name: string;
  farm_location: string;
  farm_size: string;
  farm_type: string;
  description: string;
  form_url: string;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export default function AdminDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState({ users: 0, farmers: 0, products: 0, orders: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('applications');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'admin') {
      router.push('/');
      return;
    }

    loadAdminData();
  }, [isAuthenticated, user, router]);

  async function loadAdminData() {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }

      const appRes = await fetch('/api/applications');
      if (appRes.ok) {
        const data = await appRes.json();
        setApplications(data.applications || []);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateApplication(applicationId: string, status: string, notes?: string | null) {
    try {
      const res = await fetch('/api/admin/applications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: applicationId, status, notes: notes || undefined }),
      });

      if (res.ok) {
        // If approved or rejected, remove from list (auto-deleted)
        if (status === 'approved' || status === 'rejected') {
          setApplications((prev) => prev.filter((app) => app.id !== applicationId));
        } else {
          // For pending status, update the application
          setApplications((prev) =>
            prev.map((app) =>
              app.id === applicationId
                ? { ...app, status, notes: notes || null, reviewed_at: new Date().toISOString() }
                : app
            )
          );
        }
      }
    } catch (error) {
      console.error('Error updating application:', error);
    }
  }

  if (loading) {
    return (
      <>
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p>Chargement...</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-8">Tableau de bord Admin</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Utilisateurs</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{stats.users}</p>
              </div>
              <div className="bg-blue-500 p-3 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Fournisseurs</p>
                <p className="text-3xl font-bold text-green-900 mt-2">{stats.farmers}</p>
              </div>
              <div className="bg-green-500 p-3 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Produits</p>
                <p className="text-3xl font-bold text-orange-900 mt-2">{stats.products}</p>
              </div>
              <div className="bg-orange-500 p-3 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Commandes</p>
                <p className="text-3xl font-bold text-purple-900 mt-2">{stats.orders}</p>
              </div>
              <div className="bg-purple-500 p-3 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-1">
            <TabsTrigger value="applications">Candidatures en attente ({applications.filter(a => a.status === 'pending').length})</TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="space-y-4">
            {applications.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">
                  Aucune candidature soumise
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <Card key={application.id} className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {application.farm_name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          par {application.full_name} ({application.email})
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Soumis le {new Date(application.submitted_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          application.status === 'pending' ? 'bg-blue-100 text-blue-800' :
                          application.status === 'approved' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {application.status === 'pending' ? 'En attente' :
                           application.status === 'approved' ? 'Approuvé' :
                           'Rejeté'}
                        </span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-muted-foreground">Localisation</p>
                        <p className="font-medium">{application.farm_location}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Superficie</p>
                        <p className="font-medium">{application.farm_size} ha</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Type d'exploitation</p>
                        <p className="font-medium">{application.farm_type}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Téléphone</p>
                        <p className="font-medium">{application.phone}</p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-muted-foreground text-sm">Description</p>
                      <p className="text-sm">{application.description}</p>
                    </div>

                    {application.notes && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                        <p className="text-sm font-medium text-yellow-900">Notes:</p>
                        <p className="text-sm text-yellow-700">{application.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(application.form_url, '_blank')}
                      >
                        Voir le formulaire
                      </Button>
                      
                      {application.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => updateApplication(application.id, 'approved')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Approuver
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              const notes = prompt('Notes (optionnel):');
                              updateApplication(application.id, 'rejected', notes);
                            }}
                          >
                            Rejeter
                          </Button>
                        </>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="grid md:grid-cols-2 gap-8 mt-12">
          <Card className="p-6 border-0 shadow-lg bg-gradient-to-br from-gray-50 to-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Informations</h3>
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <p className="text-sm text-gray-600">📊 <span className="font-medium">Statistiques en temps réel</span></p>
                <p className="text-xs text-gray-500 mt-2">Données mises à jour automatiquement</p>
              </div>
              <div className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <p className="text-sm text-gray-600">🔒 <span className="font-medium">Sécurité renforcée</span></p>
                <p className="text-xs text-gray-500 mt-2">Accès réservé aux administrateurs</p>
              </div>
              <div className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                <p className="text-sm text-gray-600">📄 <span className="font-medium">Gestion des candidatures</span></p>
                <p className="text-xs text-gray-500 mt-2">Examinez les demandes d'agrément</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-6 border-0 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Navigation rapide</h3>
            <div className="space-y-4">
              <Link href="/admin/products">
                <Button variant="outline" className="w-full justify-start hover:bg-blue-50 hover:border-blue-300 hover:shadow-md transition-all duration-200 p-4">
                  <div className="flex items-center">
                    <div className="bg-blue-100 p-2 rounded-lg mr-4">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-800">Gestion des produits</p>
                      <p className="text-xs text-gray-500 mt-1">Ajouter, modifier, supprimer</p>
                    </div>
                  </div>
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" className="w-full justify-start hover:bg-green-50 hover:border-green-300 hover:shadow-md transition-all duration-200 p-4">
                  <div className="flex items-center">
                    <div className="bg-green-100 p-2 rounded-lg mr-4">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-800">Voir tous les produits</p>
                      <p className="text-xs text-gray-500 mt-1">Catalogue public</p>
                    </div>
                  </div>
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}