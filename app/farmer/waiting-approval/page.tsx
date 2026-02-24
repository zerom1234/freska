'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { AlertCircle, Clock, Download, Upload, FileText, CheckCircle, XCircle } from 'lucide-react';

export default function WaitingApprovalPage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasSubmission, setHasSubmission] = useState(false);
  const [submission, setSubmission] = useState<any>(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'farmer') {
      router.push('/');
    }

    checkSubmissionStatus();
  }, [isAuthenticated, user, router]);

  async function checkSubmissionStatus() {
    try {
      const res = await fetch('/api/farmer/upload-form');
      if (res.ok) {
        const data = await res.json();
        setHasSubmission(data.hasSubmission || false);
        setSubmission(data.submission || null);
      }
    } catch (error) {
      console.error('Error checking submission:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleFormUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setUploadProgress(true);

    try {
      const formData = new FormData();
      const fileInput = document.getElementById('formFile') as HTMLInputElement;
      const file = fileInput?.files?.[0];

      if (!file) {
        setError('Veuillez sélectionner un fichier');
        setUploadProgress(false);
        return;
      }

      formData.append('formFile', file);

      const res = await fetch('/api/farmer/upload-form', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de l\'upload');
      }

      setHasSubmission(true);
      setSubmission(data.submission);
      setUploadProgress(false);
      
      // Reset form
      if (fileInput) fileInput.value = '';
    } catch (err: any) {
      setError(err.message);
      setUploadProgress(false);
    }
  }

  function downloadForm() {
    window.open('/forms/application-form.html', '_blank');
  }

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
          <p>Chargement...</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header Card */}
          <Card className="p-8 text-center space-y-4">
            <div className="flex justify-center">
              <Clock className="w-16 h-16 text-blue-600 animate-spin" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Demande en attente</h1>
              <p className="text-muted-foreground">
                Votre inscription comme fournisseur a été reçue avec succès !
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-blue-900">En attente d'approbation</p>
                  <p className="text-blue-700 mt-1">
                    Notre équipe examinera votre demande d'agrément et vous enverrons un email de confirmation
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p>
                <strong>Délai estimé :</strong> 24 à 48 heures
              </p>
              <p className="text-muted-foreground">
                Vous recevrez une notification par email dès que votre compte sera approuvé.
              </p>
            </div>
          </Card>

          {/* Form Upload Section */}
          {!hasSubmission ? (
            <Card className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <FileText className="w-8 h-8 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold">Formulaire de Demande d'Agrément</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Pour compléter votre inscription, veuillez télécharger, remplir et uploader le formulaire de demande d'agrément.
                    </p>
                  </div>
                  <Button 
                    onClick={downloadForm}
                    variant="outline"
                    className="gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Télécharger
                  </Button>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4">Uploader votre formulaire complété</h3>
                  
                  {error && (
                    <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-2 rounded mb-4">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleFormUpload} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="formFile">Fichier du formulaire (PDF, Image, HTML) <span className="text-red-500">*</span></Label>
                      <Input
                        id="formFile"
                        name="formFile"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.html"
                        required
                        disabled={uploadProgress}
                      />
                      <p className="text-xs text-muted-foreground">
                        Formats acceptés: PDF, JPEG, PNG, HTML (max 10MB)
                      </p>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={uploadProgress}
                    >
                      {uploadProgress ? (
                        <>
                          <Upload className="w-4 h-4 mr-2 animate-pulse" />
                          Upload en cours...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Soumettre le formulaire
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                {submission?.status === 'pending' ? (
                  <Clock className="w-8 h-8 text-blue-600 flex-shrink-0" />
                ) : submission?.status === 'approved' ? (
                  <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <h2 className="text-lg font-semibold">Formulaire Soumis</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {submission?.status === 'pending' 
                      ? 'Votre formulaire est en cours de revue par l\'administrateur.'
                      : submission?.status === 'approved'
                      ? 'Votre formulaire a été approuvé. Votre compte est maintenant actif.'
                      : 'Votre formulaire a été rejeté.'
                    }
                  </p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Date de soumission</p>
                    <p className="font-medium">
                      {new Date(submission?.submitted_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Statut</p>
                    <p className={`font-medium ${
                      submission?.status === 'pending' ? 'text-blue-600' :
                      submission?.status === 'approved' ? 'text-green-600' :
                      'text-red-600'
                    }`}>
                      {submission?.status === 'pending' ? 'En attente' :
                       submission?.status === 'approved' ? 'Approuvé' :
                       'Rejeté'}
                    </p>
                  </div>
                </div>

                {submission?.notes && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                    <p className="text-sm font-medium text-yellow-900">Notes de l'administrateur:</p>
                    <p className="text-sm text-yellow-700">{submission.notes}</p>
                  </div>
                )}

                <div className="pt-2">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open(submission?.form_url, '_blank')}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Voir le formulaire soumis
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Info Card */}
          <Card className="p-6 bg-amber-50 border-amber-200">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-amber-900">Important</p>
                <p className="text-amber-700 mt-1">
                  Assurez-vous que toutes les informations sur le formulaire sont exactes et complètes. 
                  Une fois soumis, vous ne pourrez pas le modifier. Pour toute correction, veuillez contacter l'administrateur.
                </p>
              </div>
            </div>
          </Card>

          {/* Back to Home */}
          <div className="text-center">
            <Button 
              variant="ghost"
              onClick={() => router.push('/')}
            >
              Retour à l'accueil
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}