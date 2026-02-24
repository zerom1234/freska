# Guide de Test - Système d'Agrément Fournisseur

Ce document décrit le flux complet de test pour la fonctionnalité de demande d'agrément des fournisseurs.

## Prérequis

1. Base de données Supabase configurée avec les tables:
   - `users`
   - `farmers`
   - `form_submissions`
   - `products`
   
2. Exécuter le script SQL: `scripts/03-add-form-submissions.sql`

3. Storage Supabase: Créer un bucket nommé `uploads` pour stocker les formulaires uploadés

## Flux de Test Complet

### 1. Inscription Fournisseur

**Action:** 
- Aller sur `/auth/farmer-register`
- Remplir le formulaire d'inscription (2 étapes)
- Soumettre

**Résultat attendu:**
- Compte utilisateur créé avec rôle `farmer`
- Profil farmer créé avec `approved: false`
- Redirection vers `/farmer/waiting-approval`

### 2. Page d'Attente avec Upload de Formulaire

**Action:**
- Vérifier que la page `/farmer/waiting-approval` s'affiche
- Cliquer sur "Télécharger" pour obtenir le formulaire
- Remplir le formulaire HTML
- Uploader le fichier (PDF/Image/HTML)

**Résultat attendu:**
- Le fichier est uploadé vers Supabase Storage
- Un enregistrement est créé dans `form_submissions` avec `status: 'pending'`
- L'interface affiche le statut "Formulaire Soumis" avec horodatage

### 3. Dashboard Admin - Voir les Soumissions

**Action:**
- Se connecter en tant qu'admin
- Aller sur `/admin`
- Cliquer sur l'onglet "Formulaires soumis"

**Résultat attendu:**
- La soumission apparaît avec les infos:
  - Nom de l'exploitation
  - Nom et email du fournisseur
  - Date de soumission
  - Statut "En attente"
  - Bouton "Voir le formulaire" (ouvre le fichier)
  - Boutons "Approuver" et "Rejeter"

### 4. Approbation par Admin

**Action:**
- Cliquer sur "Voir le formulaire" pour vérifier
- Cliquer sur "Approuver"

**Résultat attendu:**
- La soumission passe à `status: 'approved'`
- Le farmer correspondant passe à `approved: true` et `approved_at` est renseigné
- La soumission est retirée de la liste (ou marquée comme approuvée)

### 5. Redirection Automatique Fournisseur

**Action:**
- Le fournisseur rafraîchit sa page `/farmer/waiting-approval`

**Résultat attendu:**
- Le statut affiche "Approuvé"
- Le message indique que le compte est actif
- Le fournisseur peut maintenant accéder au dashboard

### 6. Accès Dashboard Fournisseur Approuvé

**Action:**
- Aller sur `/farmer/dashboard`

**Résultat attendu:**
- Le dashboard s'affiche normalement
- Le bouton "Ajouter un produit" est accessible
- Les statistiques sont vides (pas encore de produits)

### 7. Ajout de Produit (seulement pour approuvés)

**Action:**
- Aller sur `/farmer/add-product`
- Remplir le formulaire et soumettre

**Résultat attendu:**
- Le produit est créé
- Redirection vers le dashboard
- Le produit apparaît dans la liste

### 8. Protection des Routes

**Test 1:** Fournisseur non-approuvé essaie d'accéder au dashboard
- **Résultat attendu:** Redirection vers `/farmer/waiting-approval`

**Test 2:** Fournisseur non-approuvé essaie d'accéder à `/farmer/add-product`
- **Résultat attendu:** Redirection vers `/farmer/waiting-approval`

**Test 3:** Fournisseur non-approuvé essaie d'ajouter un produit via API
- **Résultat attendu:** Erreur 403 "Votre compte agriculteur n'est pas encore approuvé"

### 9. Rejet de Formulaire

**Action:**
- Admin rejette une soumission

**Résultat attendu:**
- Statut passe à `'rejected'`
- Le farmer reste `approved: false`
- Le fournisseur peut voir le rejet dans son interface

## Vérifications Manuelles

### Storage Supabase
Vérifier que les fichiers sont bien uploadés dans le bucket `uploads` sous le chemin `form-submissions/{farmer_id}/{timestamp}.{ext}`

### Base de données
```sql
-- Voir toutes les soumissions
SELECT * FROM form_submissions ORDER BY submitted_at DESC;

-- Voir les farmers avec leur statut
SELECT f.*, u.full_name, u.email 
FROM farmers f 
JOIN users u ON f.user_id = u.id 
ORDER BY f.created_at DESC;
```

## Points d'Attention

1. **Unicité de la soumission:** Un farmer ne peut soumettre qu'un seul formulaire. Si besoin de modifier, contacter l'admin.

2. **Approval automatique:** Quand l'admin approuve le formulaire, le farmer est automatiquement approuvé.

3. **Sécurité:** Toutes les routes vérifient l'authentification et les autorisations.

4. **Types de fichiers acceptés:** PDF, JPEG, PNG, HTML (max 10MB)

## Fin du Test

Une fois tous ces tests passés avec succès, le système est pleinement fonctionnel.