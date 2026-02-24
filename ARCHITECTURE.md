# Architecture - AgriBou

## Vue d'ensemble

AgriBou est une plateforme e-commerce full-stack construite avec Next.js 16, Supabase et Tailwind CSS. Elle connecte agriculteurs locaux et consommateurs pour la vente directe de produits frais.

## Stack Technologique

```
Frontend: Next.js 16 + React 19 + TypeScript
Styling: Tailwind CSS + shadcn/ui
Backend: Next.js API Routes
Database: Supabase (PostgreSQL)
Authentication: Custom with JWT + Cookies
Forms: React Hook Form + Zod validation
```

## Architecture en Couches

### 1. Couche Présentation (UI)
```
components/
├── header.tsx          # Navigation principale
├── footer.tsx          # Pied de page
├── product-card.tsx    # Composant produit
└── auth/               # Formulaires auth
```

**Responsabilités:**
- Afficher l'interface utilisateur
- Gérer l'état local avec hooks
- Valider les entrées utilisateur côté client
- Appels API pour récupérer les données

### 2. Couche Métier (Pages & Logic)
```
app/
├── page.tsx                 # Homepage
├── products/                # Catalogue
├── cart/                    # Gestion panier
├── farmer/                  # Espace agriculteur
├── admin/                   # Tableau de bord admin
└── auth/                    # Pages d'authentification
```

**Responsabilités:**
- Orchestrer les appels API
- Gérer les flux utilisateur
- Gérer l'authentification
- Rediriger selon le rôle

### 3. Couche API (Backend)
```
app/api/
├── auth/                # Authentification
│   ├── login
│   ├── register
│   └── logout
├── products/            # Gestion produits
├── orders/              # Gestion commandes
├── farmers/             # Gestion agriculteurs
├── admin/               # Routes admin
└── farmer/              # Routes agriculteur
```

**Responsabilités:**
- Traiter les requêtes HTTP
- Valider les données
- Accéder à la base de données
- Retourner les réponses JSON

### 4. Couche Données (Database)
```sql
users
├── id (PK)
├── email (UNIQUE)
├── password_hash
├── full_name
├── role (customer|farmer|admin)
└── timestamps

farmers
├── id (PK)
├── user_id (FK → users)
├── business_name
├── description
├── location
├── approved
└── approved_at

products
├── id (PK)
├── farmer_id (FK → farmers)
├── name
├── description
├── price
├── stock
├── category
└── timestamps

orders
├── id (PK)
├── user_id (FK → users)
├── total_amount
├── status
└── timestamps

order_items
├── id (PK)
├── order_id (FK → orders)
├── product_id (FK → products)
├── quantity
└── price
```

### 5. Couche Utilitaires
```
lib/
├── db.ts           # Config Supabase + Types
├── auth.ts         # Fonctions auth (hash, verify)
└── validators.ts   # Schémas Zod
```

## Flux d'Authentification

```
┌─────────────────────────────────────────────────────────┐
│ 1. User remplit le formulaire d'inscription             │
├─────────────────────────────────────────────────────────┤
│ 2. Validation côté client (Zod)                         │
├─────────────────────────────────────────────────────────┤
│ 3. POST /api/auth/register                              │
├─────────────────────────────────────────────────────────┤
│ 4. Validation côté serveur                              │
├─────────────────────────────────────────────────────────┤
│ 5. Hash du mot de passe (bcrypt)                        │
├─────────────────────────────────────────────────────────┤
│ 6. Insertion dans la base de données                    │
├─────────────────────────────────────────────────────────┤
│ 7. Set HTTP-only cookie                                 │
├─────────────────────────────────────────────────────────┤
│ 8. Retour user data au client                           │
└─────────────────────────────────────────────────────────┘
```

## Flux d'Achat

```
┌──────────────────────────────────────────────────────┐
│ 1. User parcourt les produits                        │
├──────────────────────────────────────────────────────┤
│ 2. Clique "Ajouter au panier"                        │
├──────────────────────────────────────────────────────┤
│ 3. Produit ajouté à localStorage                     │
├──────────────────────────────────────────────────────┤
│ 4. User voir panier (/cart)                          │
├──────────────────────────────────────────────────────┤
│ 5. User clique "Procéder au paiement"                │
├──────────────────────────────────────────────────────┤
│ 6. POST /api/orders (créer la commande)              │
├──────────────────────────────────────────────────────┤
│ 7. Créer order + order_items dans la BD              │
├──────────────────────────────────────────────────────┤
│ 8. Vider le localStorage                             │
├──────────────────────────────────────────────────────┤
│ 9. Afficher page de succès                           │
└──────────────────────────────────────────────────────┘
```

## Flux d'Inscription Agriculteur

```
┌─────────────────────────────────────────────────────┐
│ 1. User clique "Devenir agriculteur"                │
├─────────────────────────────────────────────────────┤
│ 2. Étape 1: Créer compte (email, password, nom)     │
├─────────────────────────────────────────────────────┤
│ 3. Étape 2: Infos farm (nom, description, lieu)     │
├─────────────────────────────────────────────────────┤
│ 4. POST /api/auth/register (rôle: farmer)           │
├─────────────────────────────────────────────────────┤
│ 5. POST /api/farmers (créer profil farm)            │
├─────────────────────────────────────────────────────┤
│ 6. approved = false (en attente)                     │
├─────────────────────────────────────────────────────┤
│ 7. Afficher page d'attente                          │
├─────────────────────────────────────────────────────┤
│ 8. Admin approuve la demande                        │
├─────────────────────────────────────────────────────┤
│ 9. Farmer peut se connecter et accéder dashboard    │
└─────────────────────────────────────────────────────┘
```

## Gestion de l'État

### Client-side State
- User info: localStorage + React state
- Cart: localStorage (JSONArray)
- UI: React hooks (useState)

### Server-side State  
- User sessions: HTTP-only cookies
- Database: Supabase PostgreSQL

## Sécurité

### Authentification
- Passwords hashés avec bcrypt (10 salt rounds)
- Sessions avec HTTP-only cookies
- Tokens JWT (optionnel, pas implémenté actuellement)

### Validation
- Côté client: Zod schemas
- Côté serveur: Zod schemas + SQL parameterized queries

### Autorisation
- Vérification du rôle utilisateur (RBAC)
- Protection des routes sensibles
- Vérification des ressources (user_id, farmer_id)

### CORS & Sécurité
- CORS configuré
- Content-Security-Policy headers
- X-Frame-Options headers

## Patterns & Conventions

### API Routes
```typescript
// Pattern: Always validate, authenticate, then process
export async function POST(request: NextRequest) {
  // 1. Parse body
  const body = await request.json();
  
  // 2. Validate with Zod
  const validation = schema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ error: ... }, { status: 400 });
  }
  
  // 3. Authenticate
  const userId = request.cookies.get('user_id')?.value;
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // 4. Authorize
  const user = await getUser(userId);
  if (user.role !== 'expected_role') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // 5. Process
  const result = await someOperation();
  
  // 6. Return
  return NextResponse.json({ data: result });
}
```

### Components
```typescript
// Client components for interactivity
'use client';

export function MyComponent() {
  // State, effects, event handlers
  const [state, setState] = useState();
  
  // Fetch data only in useEffect (not in render)
  useEffect(() => {
    fetch('/api/...')
      .then(r => r.json())
      .then(setState);
  }, []);
  
  // Render
  return <div>...</div>;
}
```

## Performance

### Optimizations
- Images: Lazy loading via Next.js Image (not implemented, using <img>)
- API: Server-side queries optimized
- Database: Indexes sur les colonnes fréquemment filtrées
- Caching: Cart côté localStorage, products côté client

### À Améliorer
- Implement Image component
- Add caching headers
- Implement pagination pour les listes
- Add database connection pooling
- Minify CSS/JS

## Scalabilité

### Current Limitations
- Pas de pagination (toutes les données chargées)
- Pas de recherche/filtrage optimisé
- Pas de cache côté serveur

### Futures Améliorations
- Pagination avec cursors
- Full-text search avec Postgres
- Redis pour le caching
- CDN pour les images
- Microservices si nécessaire

## Déploiement

### Vercel
```
1. Push code to GitHub
2. Connect repo to Vercel
3. Set environment variables
4. Deploy automatiquement
```

### Environnement
- Development: localhost:3000
- Production: Vercel CDN + Supabase

## Monitoring & Logging

### À Implémenter
- Error tracking (Sentry)
- Analytics (Vercel Analytics)
- Performance monitoring
- Database query logs
- User activity logs

## Maintenance

### Backups
- Supabase handles automatic backups
- Manual backups recommended weekly

### Updates
- Next.js updates: npm update
- Dependencies: npm audit fix
- Security patches: Applied ASAP

## Roadmap

### Phase 2
- [ ] Real Stripe payments
- [ ] Email notifications
- [ ] Order tracking
- [ ] Reviews & ratings
- [ ] Wishlist

### Phase 3  
- [ ] Mobile app (React Native)
- [ ] Admin advanced analytics
- [ ] Farmer order management
- [ ] Subscription model
- [ ] Geo-location delivery
