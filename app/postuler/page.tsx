'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, CheckCircle } from 'lucide-react';

export default function PostulerPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    farmName: '',
    farmLocation: '',
    farmSize: '',
    farmType: '',
    description: '',
    hasLandDoc: false,
    hasIdDoc: false,
    hasTaxDoc: false,
    hasCertifications: false,
    certificationList: '',
    commitQuality: false,
    commitDelivery: false,
    commitRules: false,
    commitHonest: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Envoyer les données du formulaire à l'endpoint qui va générer le PDF et créer la candidature
      const res = await fetch('/api/applications/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la soumission');
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <>
        <Header />
        <main className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-green-50 to-emerald-50 p-4">
          <div className="max-w-2xl mx-auto">
            <Card className="p-8 text-center space-y-6">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
              <div>
                <h1 className="text-2xl font-bold text-green-900">Candidature Soumise!</h1>
                <p className="text-muted-foreground mt-2">
                  Votre demande pour devenir fournisseur agréé Freska a été envoyée avec succès.
                </p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                <p className="text-sm text-green-800">
                  <strong>Prochaines étapes :</strong>
                </p>
                <ul className="text-sm text-green-700 space-y-1 list-disc list-inside">
                  <li>Notre équipe examinera votre candidature</li>
                  <li>Vous recevrez une réponse par email sous 24-48 heures</li>
                  <li>Si approuvé, vous pourrez ajouter vos produits sur la plateforme</li>
                </ul>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Référence de candidature: Enregistrée</p>
                <p>Date: {new Date().toLocaleDateString('fr-FR')}</p>
              </div>
              <Button onClick={() => window.location.href = '/'}>
                Retour à l'accueil
              </Button>
            </Card>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-green-50 to-emerald-50 p-4">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Postuler pour devenir Fournisseur Agréé</CardTitle>
              <CardDescription>
                Remplissez le formulaire ci-dessous et soumettez votre candidature
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded mb-6 flex gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">1. Informations Personnelles</h3>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Nom complet *</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Téléphone *</Label>
                        <Input
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="farmName">Nom de l'exploitation *</Label>
                        <Input
                          id="farmName"
                          name="farmName"
                          value={formData.farmName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Adresse postale *</Label>
                      <Textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        required
                        rows={2}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button type="button" onClick={() => setStep(2)}>
                        Suivant
                      </Button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">2. Informations sur l'Exploitation</h3>
                    
                    <div className="space-y-2">
                      <Label htmlFor="farmLocation">Localisation (Région/Ville) *</Label>
                      <Input
                        id="farmLocation"
                        name="farmLocation"
                        value={formData.farmLocation}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="farmSize">Superficie (hectares) *</Label>
                        <Input
                          id="farmSize"
                          name="farmSize"
                          value={formData.farmSize}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="farmType">Type d'exploitation *</Label>
                        <select
                          id="farmType"
                          name="farmType"
                          value={formData.farmType}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-2 border rounded-md bg-background"
                          title="Type d'exploitation"
                        >
                          <option value="">Sélectionnez...</option>
                          <option value="cereals">Céréales</option>
                          <option value="vegetables">Légumes</option>
                          <option value="fruits">Fruits</option>
                          <option value="livestock">Élevage</option>
                          <option value="mixed">Mixte</option>
                          <option value="organic">Biologique</option>
                          <option value="other">Autre</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description de vos activités *</Label>
                      <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        required
                        rows={4}
                        placeholder="Décrivez vos principales cultures, méthodes de production, etc."
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="button" variant="outline" onClick={() => setStep(1)}>
                        Retour
                      </Button>
                      <Button type="button" onClick={() => setStep(3)}>
                        Suivant
                      </Button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold">3. Documents et Certifications</h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="hasLandDoc"
                          name="hasLandDoc"
                          checked={formData.hasLandDoc}
                          onChange={handleInputChange}
                          className="mt-1"
                        />
                        <Label htmlFor="hasLandDoc" className="font-normal">
                          Titre de propriété ou bail foncier (copie)
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="hasIdDoc"
                          name="hasIdDoc"
                          checked={formData.hasIdDoc}
                          onChange={handleInputChange}
                          className="mt-1"
                        />
                        <Label htmlFor="hasIdDoc" className="font-normal">
                          Copie de la carte d'identité nationale
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="hasTaxDoc"
                          name="hasTaxDoc"
                          checked={formData.hasTaxDoc}
                          onChange={handleInputChange}
                          className="mt-1"
                        />
                        <Label htmlFor="hasTaxDoc" className="font-normal">
                          Attestation fiscale ou numéro fiscal
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="hasCertifications"
                          name="hasCertifications"
                          checked={formData.hasCertifications}
                          onChange={handleInputChange}
                          className="mt-1"
                        />
                        <Label htmlFor="hasCertifications" className="font-normal">
                          Certifications (Bio, GAP, etc.)
                        </Label>
                      </div>

                      {formData.hasCertifications && (
                        <div className="space-y-2 ml-8">
                          <Label htmlFor="certificationList">Listez les certifications que vous détenez :</Label>
                          <Textarea
                            id="certificationList"
                            name="certificationList"
                            value={formData.certificationList}
                            onChange={handleInputChange}
                            rows={2}
                            placeholder="Ex: Bio, GlobalGAP, etc."
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button type="button" variant="outline" onClick={() => setStep(2)}>
                        Retour
                      </Button>
                      <Button type="button" onClick={() => setStep(4)}>
                        Suivant
                      </Button>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold">4. Engagements</h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="commitQuality"
                          name="commitQuality"
                          checked={formData.commitQuality}
                          onChange={handleInputChange}
                          required
                          className="mt-1"
                        />
                        <Label htmlFor="commitQuality" className="font-normal">
                          Je m'engage à fournir des produits de qualité *
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="commitDelivery"
                          name="commitDelivery"
                          checked={formData.commitDelivery}
                          onChange={handleInputChange}
                          required
                          className="mt-1"
                        />
                        <Label htmlFor="commitDelivery" className="font-normal">
                          Je m'engage à respecter les délais de livraison *
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="commitRules"
                          name="commitRules"
                          checked={formData.commitRules}
                          onChange={handleInputChange}
                          required
                          className="mt-1"
                        />
                        <Label htmlFor="commitRules" className="font-normal">
                          J'accepte les conditions d'utilisation de la plateforme *
                        </Label>
                      </div>

                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id="commitHonest"
                          name="commitHonest"
                          checked={formData.commitHonest}
                          onChange={handleInputChange}
                          required
                          className="mt-1"
                        />
                        <Label htmlFor="commitHonest" className="font-normal">
                          Je certifie que toutes les informations fournies sont exactes *
                        </Label>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-800">
                        <strong>Note :</strong> En soumettant ce formulaire, vous confirmez que toutes les informations fournies sont exactes et complètes.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button type="button" variant="outline" onClick={() => setStep(3)}>
                        Retour
                      </Button>
                      <Button type="submit" disabled={loading || !(formData.commitQuality && formData.commitDelivery && formData.commitRules && formData.commitHonest)}>
                        {loading ? 'Envoi en cours...' : 'Soumettre ma candidature'}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}