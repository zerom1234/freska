# Guide de démarrage rapide - FRESKA

## 🔐 Accès Admin Secret

L'accès administrateur est **intentionnellement caché** et non visible pour les utilisateurs normaux:
- **URL d'accès :** `/admin-access`
- Cette page n'apparaît **pas** dans la navigation
- Seules les personnes connaissant cette URL peuvent y accéder
- Consultez [ADMIN_ACCESS.md](./ADMIN_ACCESS.md) pour plus de détails

## Étapes pour commencer

### 1. Configuration de Supabase
1. Créez un compte sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Copiez l'URL et la clé anon dans `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### 2. Installez les dépendances
```bash
npm install
```

### 3. Démarrez le serveur
```bash
npm run dev
```

### 4. Initialisez les données
Visitez http://localhost:3000/setup et:
1. Cliquez sur "Créer le compte admin"
2. Cliquez sur "Générer les données de test"

## Tester chaque rôle

### Cliente (Client)
1. Visitez http://localhost:3000
2. Allez à http://localhost:3000/auth/register
3. Créez un compte
4. Explorez les produits et ajoutez-les au panier
5. Procédez au checkout

**Credentials de test:**
- Email: client@freska.fr  
- Password: client123

### Agriculteur (Farmer)
1. Visitez http://localhost:3000/auth/farmer-register
2. S'inscrire avec les infos de votre ferme
3. Attendre l'approbation de l'admin
4. Accédez à http://localhost:3000/farmer/dashboard
5. Ajoutez vos produits

**Credentials de test:**
- Email: farmer1@freska.fr
- Password: farmer123

### Admin (Accès Secret)
1. Visitez http://localhost:3000/admin-access *(URL secrète, non visible dans la nav)*
2. Connectez-vous avec les credentials admin
3. Vous serez redirigé vers http://localhost:3000/admin
4. Approuvez ou rejetez les demandes d'agriculteur

**Credentials de test:**
- Email: admin@freska.fr
- Password: admin123

## Flux d'utilisation

### Client achète un produit
```
Accueil → Parcourir produits → Voir détails → Ajouter au panier 
→ Voir panier → Modifier quantité → Checkout → Confirmation
```

### Agriculteur vend des produits
```
S'inscrire → Attendre approbation → Dashboard → Ajouter produit 
→ Voir ses produits → Gérer stock
```

### Admin gère la plateforme
```
Tableau de bord → Voir stats → Approuver agriculteurs 
→ Rejeter agriculteurs → Gérer utilisateurs
```

## Fonctionnalités disponibles

✅ **Authentification**
- Register/Login pour clients
- Register spécial pour agriculteurs  
- Compte admin

✅ **Boutique**
- Catalogue de produits
- Panier d'achat
- Checkout simulation (pas de vraie transaction)
- Détails produits

✅ **Agriculteur**
- S'inscrire comme agriculteur
- Gérer ses produits
- Voir son dashboard
- Attendre approbation

✅ **Admin**
- Voir statistiques
- Approuver agriculteurs
- Rejeter agriculteurs

## Pages principales

- `/` - Accueil
- `/products` - Catalogue
- `/products/[id]` - Détail produit
- `/cart` - Panier
- `/auth/login` - Connexion
- `/auth/register` - Inscription client
- `/auth/farmer-register` - Inscription agriculteur
- `/farmer/dashboard` - Dashboard agriculteur
- `/farmer/add-product` - Ajouter produit
- `/admin` - Dashboard admin
- `/setup` - Configuration initiale

## Dépannage

**Erreur: "Supabase URL not found"**
- Vérifiez que .env.local contient les bonnes variables

**Erreur: "Products not loading"**
- Vérifiez que la base de données est créée
- Visitez /setup pour créer les données de test

**Page de checkout ne fonctionne pas**
- Assurez-vous d'être connecté
- Vérifiez que votre panier n'est pas vide

## Déploiement

### Sur Vercel
```bash
git push origin main
```
Vercel déploiera automatiquement

### Variables d'environnement en production
Ajoutez dans Vercel Settings → Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Support

Pour toute question, consultez le [README.md](./README.md)
