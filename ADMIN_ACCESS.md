# Guide d'Accès Admin - FRESKA

## Accès Secret à l'Administration

L'accès administrateur est volontairement **caché et non visible** aux utilisateurs lambda du site.

### Comment accéder à l'interface d'administration ?

**URL secrète :** `https://votre-site.com/admin-access`

Cette page permet à l'administrateur de se connecter en utilisant ses identifiants.

### Identifiants par défaut

Après avoir exécuté la page `/setup`, un compte administrateur est créé :

- **Email :** `admin@freska.fr`
- **Mot de passe :** `admin123`

> ⚠️ **IMPORTANT** : Modifiez le mot de passe par défaut en production !

### Fonctionnalités d'administration

Une fois connecté via `/admin-access`, l'administrateur accède à :

1. **Dashboard Statistiques**
   - Nombre total de clients
   - Nombre de produits
   - Nombre de commandes
   - Informations sur les agriculteurs

2. **Gestion des Agriculteurs**
   - Liste des demandes en attente d'approbation
   - Approbation des nouveaux agriculteurs
   - Rejet des demandes non conformes
   - Historique des agriculteurs approuvés

3. **Vue d'ensemble**
   - Statistiques complètes de la plateforme
   - Logs des activités importantes

### Sécurité

- La page `/admin-access` n'est **pas référencée** dans la navigation
- Elle n'est **pas accessible** aux utilisateurs non-authentifiés
- Seuls les utilisateurs avec le rôle `admin` peuvent accéder au vrai dashboard `/admin`
- Les mots de passe sont **hashés avec bcrypt** en base de données
- Les sessions utilisent des **cookies HTTP-only sécurisés**

### Redirection automatique

Si vous êtes déjà connecté en tant qu'admin et visitez `/admin-access`, vous serez automatiquement redirigé vers `/admin`.

### Procédure recommandée en production

1. Générer un nouveau compte admin avec un mot de passe fort
2. Supprimer le compte par défaut ou modifier son mot de passe
3. Utiliser uniquement `/admin-access` pour la connexion admin
4. Ne jamais partager les identifiants d'administration
5. Activer l'authentification à deux facteurs si possible

## Points importants

✅ La route `/admin-access` est intentionnellement cachée
✅ Les administrateurs doivent connaître cette URL secrète
✅ Aucun lien public ne mène à cette page
✅ L'accès est protégé par authentification
✅ Seuls les comptes avec rôle `admin` peuvent accéder aux fonctions d'administration
