import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="text-6xl font-bold text-primary">404</div>
        <h1 className="text-3xl font-bold">Page non trouvée</h1>
        <p className="text-muted-foreground">
          Désolé, la page que vous recherchez n'existe pas ou a été supprimée.
        </p>
        <Link href="/">
          <Button size="lg">Retour à l'accueil</Button>
        </Link>
      </div>
    </main>
  );
}
