# AgriBou - Plateforme de vente directe producteur-consommateur

Application web pour connecter les agriculteurs et les clients pour la vente directe de produits frais.

## Fonctionnalités

### Pour les Agriculteurs
- Inscription et création de profil
- Téléchargement et soumission du formulaire d'agrément
- Gestion des produits (ajout, modification, suppression)
- Tableau de bord avec statistiques
- Suivi des commandes

### Pour les Clients
- Parcourir les produits des agriculteurs locaux
- Passer des commandes
- Gestion du panier et paiement
- Suivi des commandes

### Pour les Administrateurs
- Tableau de bord avec statistiques
- Approbation des comptes agriculteurs
- Révision des formulaires d'agrément soumis
- Gestion des produits
- Gestion des commandes

## Structure du projet

```
app/
├── admin/              # Pages admin
│   └── page.tsx        # Dashboard admin
├── admin/products/     # Gestion des produits admin
├── api/                # API routes
│   ├── admin/          # Endpoints admin
│   │   ├── stats/      # Statistiques
│   │   ├── farmers/    # Gestion agriculteurs
│   │   └── form-submissions/ # Gestion formulaires
│   ├── auth/           # Authentification
│   ├── farmer/         # Endpoints agriculteurs
│   │   └── upload-form/ # Upload formulaire
│   ├── farmers/        # Profils agriculteurs
│   └── products/       # Gestion produits
├── auth/               # Pages d'authentification
│   ├── farmer-register/ # Inscription agriculteur
│   ├── login/          # Connexion
│   └── register/       # Inscription client
├── farmer/             # Pages agriculteur
│   ├── dashboard/      # Tableau de bord
│   ├── add-product/    # Ajouter produit
│   └── waiting-approval/ # En attente d'approbation
├── products/           # Catalogue produits
└── page.tsx           # Page d'accueil

components/
├── auth/              # Composants d'authentification
├── ui/                # Composants UI (shadcn/ui)
└── ...

lib/
├── db.ts              # Configuration Supabase
└── validators.ts      # Validations

public/
└── forms/
    └── application-form.html  # Formulaire d'agrément téléchargeable

scripts/
├── 01-init-db.sql     # Initialisation base de données
├── 02-seed-data.sql   # Données initiales
└── 03-add-form-submissions.sql # Migration table formulaires
```

## Installation

1. Cloner le projet
2. Installer les dépendances:
   ```bash
   npm install
   ```
3. Configurer les variables d'environnement:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Exécuter les scripts SQL dans votre base de données Supabase
5. Démarrer le serveur de développement:
   ```bash
   npm run dev
   ```

## Flux d'inscription agriculteur

1. L'agriculteur remplit le formulaire d'inscription de base
2. Il est redirigé vers la page d'attente
3. Il peut télécharger le formulaire d'agrément
4. Il remplit le formulaire et l'upload
5. L'administrateur examine le formulaire
6. L'administrateur approuve ou rejette la demande
7. Si approuvé, le compte agriculteur devient actif

## Technologies utilisées

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase (PostgreSQL + Storage)
- React Hook Form

## License

Propriétaire - AgriBou