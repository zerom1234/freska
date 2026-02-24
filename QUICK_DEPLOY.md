# Déploiement Rapide - AgriBou

Guide simplifié pour déployer l'application en quelques minutes.

## Prérequis

- VPS Ubuntu/Debian avec root access
- Nom de domaine pointant vers l'IP du VPS
- Compte Supabase créé

## Déploiement Automatique (Recommandé)

### 1. Préparer votre projet

Sur votre machine locale:

```bash
# Créer une archive du projet
tar -czf freska.tar.gz .
```

### 2. Transférer sur le VPS

```bash
# Transférer l'archive
scp freska.tar.gz root@votre-vps:/tmp/

# Se connecter au VPS
ssh root@votre-vps
```

### 3. Exécuter le script de déploiement

```bash
cd /tmp
tar -xzf freska.tar.gz
cd freska
sudo ./deploy.sh
```

### 4. Suivre les prompts

Le script va demander:
1. **Nom de domaine** - ex: freska.com
2. **Type de base de données** - Choisir "1" pour Supabase
3. **Clés Supabase** - Entrer vos clés Supabase
4. **Dépôt Git** - Laisser vide (on utilise les fichiers locaux)
5. **Configuration SSL** - Choisir "1" pour Let's Encrypt automatique
6. **Confirmation** - taper "o" pour continuer

### 5. C'est parti!

Le script va automatiquement:
- ✅ Installer Node.js, Nginx, PM2, Certbot
- ✅ Configurer le firewall
- ✅ Copier et builder l'application
- ✅ Configurer Nginx comme reverse proxy
- ✅ Obtenir un certificat SSL Let's Encrypt
- ✅ Démarrer l'application avec PM2

### 6. Après le déploiement

1. **Exécuter les scripts SQL** dans Supabase:
   - Aller dans l'éditeur SQL de Supabase
   - Exécuter tous les fichiers `.sql` dans le dossier `scripts/`

2. **Créer un compte admin**:
   ```bash
   curl -X POST https://votre-domaine.com/api/setup/create-admin \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@example.com","password":"votre-mot-de-passe"}'
   ```

3. **Tester** l'application sur `https://votre-domaine.com`

## Commandes Utiles

```bash
# Voir les logs de l'application
pm2 logs freska

# Redémarrer l'application
pm2 restart freska

# Voir le statut
pm2 status

# Logs Nginx
sudo tail -f /var/log/nginx/freska-error.log

# Tester la configuration Nginx
sudo nginx -t
```

## Dépannage

### L'application ne démarre pas
```bash
pm2 logs freska  # Voir les erreurs
```

### Erreur 502 Bad Gateway
```bash
pm2 status  # Vérifier que l'app tourne
sudo systemctl restart nginx
```

### Problèmes de permissions
```bash
sudo chown -R www-data:www-data /var/www/freska
```

## Mise à jour

```bash
cd /var/www/freska
git pull origin main  # ou remplacer par vos fichiers
npm ci
npm run build
pm2 restart freska
```

## Support

- Documentation complète: `VPS_DEPLOYMENT.md`
- Guide de test: `TESTING.md`
- README: `README.md`

---

**Durée totale**: ~10-15 minutes