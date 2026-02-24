# Structure du Projet FRESKA

## Vue d'ensemble de l'arborescence

```
freska/
├── app/                           # Routes Next.js (App Router)
│   ├── admin/                     # Dashboard admin
│   │   └── page.tsx
│   ├── admin-access/              # Login admin SECRET 🔐
│   │   └── page.tsx
│   ├── api/                       # Routes API
│   │   ├── auth/                  # Authentification
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── logout/
│   │   ├── admin/                 # APIs admin
│   │   │   ├── stats/
│   │   │   └── farmers/
│   │   ├── farmer/                # APIs agriculteur
│   │   │   └── products/
│   │   ├── farmers/               # Inscription agriculteur
│   │   ├── orders/                # Gestion commandes
│   │   ├── products/              # Catalogue produits
│   │   └── setup/                 # Setup/seed
│   │       ├── create-admin/
│   │       └── seed-products/
│   ├── auth/                      # Pages auth
│   │   ├── login/
│   │   ├── register/
│   │   └── farmer-register/
│   ├── cart/                      # Page panier
│   ├── checkout-success/          # Confirmation commande
│   ├── farmer/                    # Espace agriculteur
│   │   ├── dashboard/
│   │   ├── add-product/
│   │   └── waiting-approval/
│   ├── products/                  # Catalogue
│   │   ├── page.tsx
│   │   └── [id]/
│   ├── setup/                     # Page initialisation
│   ├── layout.tsx                 # Layout principal
│   ├── page.tsx                   # Accueil
│   └── not-found.tsx              # 404
│
├── components/                    # Composants React
│   ├── auth/
│   │   ├── login-form.tsx
│   │   ├── register-form.tsx
│   │   └── farmer-register-form.tsx
│   ├── ui/                        # composants shadcn/ui
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   └── ...autres
│   ├── header.tsx                 # Header avec logo
│   ├── footer.tsx                 # Footer
│   └── product-card.tsx           # Carte produit
│
├── hooks/                         # Hooks personnalisés
│   ├── use-auth.ts                # Gestion authentification
│   └── use-mobile.ts              # Responsive
│
├── lib/                           # Utilitaires
│   ├── db.ts                      # Connexion Supabase
│   ├── auth.ts                    # Fonctions auth
│   ├── validators.ts              # Validation Zod
│   └── utils.ts                   # Utilitaires (cn, etc)
│
├── public/                        # Fichiers statiques
│   ├── logo-freska.png            # Logo FRESKA
│   └── ...autres
│
├── scripts/                       # Scripts SQL
│   ├── 01-init-db.sql             # Création tables
│   └── 02-seed-data.sql           # Données initiales
│
├── styles/
│   └── globals.css                # Styles globaux
│
├── .env.local                     # Variables d'environnement (local)
├── .gitignore
├── next.config.mjs                # Config Next.js
├── tsconfig.json                  # Config TypeScript
├── tailwind.config.js             # Config Tailwind
├── package.json                   # Dépendances
│
└── DOCUMENTATION/
    ├── README.md                  # Guide complet
    ├── QUICKSTART.md              # Démarrage rapide
    ├── ADMIN_ACCESS.md            # Guide accès admin SECRET
    ├── ARCHITECTURE.md            # Architecture technique
    ├── TESTING.md                 # Checklist test
    ├── UPDATES.md                 # Mises à jour
    ├── PROJECT_COMPLETION.md      # Résumé du projet
    └── FILE_STRUCTURE.md          # Ce fichier
```

---

## Points clés à retenir

### 🔐 **Accès Admin - URL SECRÈTE**
```
/admin-access  ← NE PAS RÉFÉRENCER PUBLIQUEMENT
```
- Page intentionnellement cachée
- Non liée dans la navigation
- Protégée par authentification
- Redirection automatique vers `/admin`

### 🎨 **Logo FRESKA**
```
/public/logo-freska.png
```
- Affiché dans le header
- Responsive (logo seul sur mobile)

### 🗄️ **Base de données**
- Tables: `users`, `farmers`, `products`, `orders`, `order_items`, `reviews`
- Tous les emails de test utilisent `@freska.fr`

### 📱 **Pages principales**

| Page | Chemin | Rôle requis | Description |
|------|--------|-----------|-------------|
| Accueil | `/` | Aucun | Landing page |
| Catalogue | `/products` | Aucun | Liste produits |
| Détail produit | `/products/[id]` | Aucun | Voir un produit |
| Panier | `/cart` | Authentifié | Gérer le panier |
| Checkout | `/cart` → `/checkout-success` | Authentifié | Valider commande |
| Connexion | `/auth/login` | Non-connecté | Se connecter |
| Inscription | `/auth/register` | Non-connecté | Créer compte client |
| Inscription agriculteur | `/auth/farmer-register` | Non-connecté | Devenir agriculteur |
| Dashboard agriculteur | `/farmer/dashboard` | Agriculteur | Gérer ses produits |
| Ajouter produit | `/farmer/add-product` | Agriculteur | Créer produit |
| Attente approbation | `/farmer/waiting-approval` | Agriculteur (non approuvé) | Patienter |
| **Accès admin** | **/admin-access** | **Admin** | **🔐 LOGIN SECRET** |
| Dashboard admin | `/admin` | Admin | Gérer plateforme |
| Setup | `/setup` | Aucun | Initialiser l'app |

### 🔑 **Identifiants de test**

```
Admin:  admin@freska.fr / admin123
Farmer: farmer1@freska.fr / farmer123
Client: client@freska.fr / client123
```

### 🛠️ **Technos principales**

- **Frontend**: Next.js 16 + React 19 + TypeScript
- **Database**: Supabase (PostgreSQL)
- **UI**: shadcn/ui + Tailwind CSS
- **Auth**: JWT custom + HTTP-only cookies
- **Security**: Bcrypt + Zod validation

---

## Flux de données

### 1. Inscription Client
```
/auth/register → API /api/auth/register → Supabase → Redirect /products
```

### 2. Inscription Agriculteur
```
/auth/farmer-register → API /api/farmers → Attente approbation
→ Admin approuve via /admin → /farmer/dashboard activé
```

### 3. Achat Produit
```
/products → Click produit → /products/[id] → Ajouter au panier
→ /cart → Gérer quantité → Checkout → /checkout-success
```

### 4. Gestion Admin
```
/admin-access (LOGIN) → /admin → Voir statistiques
→ Approuver agriculteurs → Rejeter demandes
```

---

## Configuration requise

### Variables d'environnement (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_clé_anon
```

### Dépendances critiques
```json
{
  "next": "^16.0.0",
  "react": "^19.0.0",
  "typescript": "^5.0.0",
  "@supabase/supabase-js": "^2.38.0",
  "bcryptjs": "^2.4.3",
  "zod": "latest"
}
```

---

## Notes importantes pour la maintenance

1. **Ne pas supprimer** `/admin-access` - c'est le seul moyen d'accéder à l'admin
2. **Ne pas mettre** `/admin-access` dans la navigation
3. **Changez** le mot de passe admin en production
4. **Désactivez** `/setup` après initialisation
5. **Documentez** les identifiants admin dans un endroit sécurisé

---

Voir aussi:
- 📖 [README.md](./README.md) - Guide complet
- 🚀 [QUICKSTART.md](./QUICKSTART.md) - Démarrage rapide
- 🔐 [ADMIN_ACCESS.md](./ADMIN_ACCESS.md) - Guide admin
- 🏗️ [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture technique
