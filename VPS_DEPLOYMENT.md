# Guide de Déploiement VPS - AgriBou

Ce guide explique comment déployer l'application AgriBou sur un VPS (Ubuntu/Debian).

## Table des matières

1. [Prérequis](#prérequis)
2. [Configuration du VPS](#configuration-du-vps)
3. [Installation de Node.js](#installation-de-nodejs)
4. [Configuration de la base de données](#configuration-de-la-base-de-données)
5. [Clonage et configuration du projet](#clonage-et-configuration-du-projet)
6. [Build et démarrage](#build-et-démarrage)
7. [Configuration Nginx](#configuration-nginx)
8. [SSL avec Let's Encrypt](#ssl-avec-lets-encrypt)
9. [Process Manager (PM2)](#process-manager-pm2)
10. [Firewall](#firewall)
11. [Maintenance](#maintenance)

## Prérequis

- Un VPS avec Ubuntu 20.04/22.04 ou Debian 11/12
- Un nom de domaine pointant vers l'IP du VPS
- Accès SSH au VPS
- Un compte Supabase (ou PostgreSQL auto-hébergé)

## Configuration du VPS

### 1. Connexion SSH

```bash
ssh root@votre-ip-vps
# ou
ssh utilisateur@votre-ip-vps
```

### 2. Mise à jour du système

```bash
sudo apt update && sudo apt upgrade -y
```

### 3. Créer un utilisateur non-root (optionnel mais recommandé)

```bash
adduser freska
usermod -aG sudo freska
su - freska
```

## Installation de Node.js

### Option A: Node.js LTS avec nvm (recommandé)

```bash
# Installer nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Installer Node.js LTS
nvm install --lts
nvm use --lts
nvm alias default lts/*
```

### Option B: Node.js depuis les dépôts officiels

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Vérifier l'installation:

```bash
node --version  # Devrait afficher v20.x ou supérieur
npm --version
```

## Configuration de la base de données

### Option 1: Supabase (recommandé)

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Noter les informations suivantes:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_KEY` (pour les opérations admin)

3. Exécuter les scripts SQL dans l'éditeur SQL de Supabase:
   - `scripts/01-init-db.sql`
   - `scripts/02-seed-data.sql`
   - `scripts/03-add-form-submissions.sql`
   - `scripts/04-applications.sql`

### Option 2: PostgreSQL auto-hébergé

```bash
# Installer PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Se connecter à PostgreSQL
sudo -u postgres psql

# Dans psql, créer la base de données et l'utilisateur:
CREATE DATABASE freska;
CREATE USER freska_user WITH PASSWORD 'votre-mot-de-passe-securise';
GRANT ALL PRIVILEGES ON DATABASE freska TO freska_user;
\q

# Configurer la connexion dans .env.local (voir ci-dessous)
```

## Clonage et configuration du projet

### 1. Cloner le dépôt

```bash
cd /var/www
sudo git clone https://github.com/votre-username/freska.git
cd freska
```

### 2. Installer les dépendances

```bash
npm ci --only=production
```

### 3. Configuration des variables d'environnement

Créer le fichier `.env.local`:

```bash
nano .env.local
```

Ajouter les variables suivantes:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-anon-key
SUPABASE_SERVICE_KEY=votre-service-key

# Application
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1

# Cookies (optionnel, pour la production)
# SESSION_COOKIE_SECRET=votre-secret-aleatoire
```

**Important:** Remplacer les valeurs par vos vraies clés Supabase.

### 4. Build de production

```bash
npm run build
```

## Process Manager (PM2)

PM2 permet de garder l'application en cours d'exécution et de la redémarrer automatiquement après un crash ou un redémarrage du serveur.

### 1. Installer PM2

```bash
sudo npm install -g pm2
```

### 2. Démarrer l'application avec PM2

```bash
# Démarrer l'application
pm2 start npm --name "freska" -- start

# Sauvegarder la configuration PM2
pm2 save

# Configurer le démarrage automatique au boot
pm2 startup
# Suivre les instructions affichées (généralement une commande à exécuter avec sudo)
```

### 3. Commandes utiles PM2

```bash
# Voir le statut
pm2 status

# Voir les logs
pm2 logs freska

# Redémarrer
pm2 restart freska

# Arrêter
pm2 stop freska

# Supprimer
pm2 delete freska
```

## Configuration Nginx

Nginx servira de reverse proxy et gérera le SSL.

### 1. Installer Nginx

```bash
sudo apt install -y nginx
```

### 2. Configurer Nginx pour votre domaine

Créer un fichier de configuration:

```bash
sudo nano /etc/nginx/sites-available/freska
```

Coller la configuration suivante (remplacer `votre-domaine.com` par votre domaine):

```nginx
server {
    listen 80;
    server_name votre-domaine.com www.votre-domaine.com;
    
    # Racine de l'application
    root /var/www/freska/.next;
    index index.html;

    # Logs
    access_log /var/log/nginx/freska-access.log;
    error_log /var/log/nginx/freska-error.log;

    # Gestion des fichiers statiques Next.js
    location /_next/static/ {
        alias /var/www/freska/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /_next/image/ {
        alias /var/www/freska/.next/static/image/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Fichiers statiques publics
    location /uploads/ {
        alias /var/www/freska/public/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /_next/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Proxy pour toutes les autres routes (API et pages)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Activer le site

```bash
sudo ln -s /etc/nginx/sites-available/freska /etc/nginx/sites-enabled/
sudo nginx -t  # Tester la configuration
sudo systemctl reload nginx
```

## SSL avec Let's Encrypt

### 1. Installer Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 2. Obtenir un certificat SSL

```bash
sudo certbot --nginx -d votre-domaine.com -d www.votre-domaine.com
```

Suivre les instructions:
- Entrer votre email
- Accepter les conditions d'utilisation
- Choisir de rediriger HTTP vers HTTPS (recommandé)

### 3. Vérifier le renouvellement automatique

```bash
sudo certbot renew --dry-run
```

Certbot configurera automatiquement le renouvellement via cron/systemd.

## Firewall (UFW)

### 1. Configurer le firewall

```bash
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP (pour Let's Encrypt)
sudo ufw allow 443/tcp     # HTTPS
sudo ufw enable
```

Vérifier le statut:

```bash
sudo ufw status
```

## Finalisation

### 1. Redémarrer les services

```bash
sudo systemctl restart nginx
pm2 restart freska
```

### 2. Vérifier que tout fonctionne

- Visitez `https://votre-domaine.com` - l'application devrait s'afficher
- Vérifiez les logs Nginx: `sudo tail -f /var/log/nginx/error.log`
- Vérifiez les logs de l'application: `pm2 logs freska`

### 3. Sauvegarde de la configuration

```bash
# Sauvegarder la configuration PM2
pm2 save

# Exporter la liste des processus PM2
pm2 startup > ~/pm2-startup.txt
```

## Maintenance

### Mettre à jour l'application

```bash
cd /var/www/freska
git pull origin main
npm ci
npm run build
pm2 restart freska
```

### Voir les logs

```bash
# Logs de l'application
pm2 logs freska

# Logs Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Redémarrer l'application

```bash
pm2 restart freska
```

### Monitoring

```bash
# Ressources système
htop

# Statut des services
systemctl status nginx
pm2 status

# Espace disque
df -h
```

### Backup de la base de données

Si vous utilisez Supabase, les backups sont automatiques.

Si vous utilisez PostgreSQL auto-hébergé:

```bash
sudo -u postgres pg_dump freska > backup_$(date +%Y%m%d).sql
```

## Dépannage

### L'application ne démarre pas

```bash
# Vérifier les logs PM2
pm2 logs freska

# Vérifier que le port 3000 est libre
sudo netstat -tulpn | grep :3000
```

### Erreurs Nginx 502 Bad Gateway

```bash
# Vérifier que l'application est en cours d'exécution
pm2 status

# Vérifier les logs Nginx
sudo tail -f /var/log/nginx/error.log
```

### Problèmes de permissions

```bash
# Donner les bonnes permissions au dossier
sudo chown -R freska:freska /var/www/freska
sudo chmod -R 755 /var/www/freska
```

### Renouvellement SSL manuel

```bash
sudo certbot renew
sudo systemctl reload nginx
```

## Support

Pour toute question ou problème:
- Consulter la documentation Next.js: https://nextjs.org/docs
- Consulter la documentation Supabase: https://supabase.com/docs
- Ouvrir une issue sur le dépôt GitHub

---

**Note:** Ce guide suppose que vous avez déjà configuré votre projet localement et que tous les tests passent. Assurez-vous de mettre à jour les variables d'environnement avec les valeurs de production avant le déploiement.