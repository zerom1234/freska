import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-background border-t mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg">AgriBou</h3>
            <p className="text-sm text-muted-foreground">
              Votre plateforme de vente de produits agricoles frais directement des agriculteurs locaux.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h4 className="font-semibold">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="text-muted-foreground hover:text-primary">
                  Nos produits
                </Link>
              </li>
              <li>
                <Link href="/auth/farmer-register" className="text-muted-foreground hover:text-primary">
                  Rejoindre les agriculteurs
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary">
                  À propos
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-3">
            <h4 className="font-semibold">Ressources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary">
                  Conditions d'utilisation
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary">
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link href="#" className="text-muted-foreground hover:text-primary">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="font-semibold">Contact</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex gap-2">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:contact@freska.fr" className="hover:text-primary">
                  contact@freska.fr
                </a>
              </div>
              <div className="flex gap-2">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>+33 1 23 45 67 89</span>
              </div>
              <div className="flex gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span>Paris, France</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; 2024 AgriBou. Tous les droits réservés.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
