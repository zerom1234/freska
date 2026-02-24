#!/bin/bash

# AgriBou - Script de déploiement automatique sur VPS
# Ce script automatise l'installation complète de l'application

set -e  # Arrêt en cas d'erreur

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variables par défaut
APP_NAME="freska"
APP_DIR="/var/www/freska"
DOMAIN=""
NODE_VERSION="20"
DB_TYPE="supabase"  # supabase ou postgres

# Fonction pour afficher les messages
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier si on est root
check_root() {
    if [[ $EUID -ne 0 ]]; then
        log_error "Ce script doit être exécuté en tant que root (ou avec sudo)"
        exit 1
    fi
}

# Demander les informations à l'utilisateur
prompt_user_input() {
    clear
    echo "========================================"
    echo "  AgriBou - Déploiement Automatique"
    echo "========================================"
    echo ""
    
    read -p "Nom de domaine (ex: freska.com): " DOMAIN
    
    if [[ -z "$DOMAIN" ]]; then
        log_error "Le nom de domaine est requis"
        exit 1
    fi
    
    echo ""
    log_info "Type de base de données:"
    echo "1) Supabase (recommandé)"
    echo "2) PostgreSQL local"
    read -p "Choix [1-2]: " DB_CHOICE
    
    if [[ "$DB_CHOICE" == "2" ]]; then
        DB_TYPE="postgres"
    fi
    
    echo ""
    if [[ "$DB_TYPE" == "supabase" ]]; then
        log_info "Configuration Supabase"
        read -p "NEXT_PUBLIC_SUPABASE_URL: " SUPABASE_URL
        read -p "NEXT_PUBLIC_SUPABASE_ANON_KEY: " SUPABASE_ANON_KEY
        read -p "SUPABASE_SERVICE_KEY: " SUPABASE_SERVICE_KEY
    else
        log_info "Configuration PostgreSQL local"
        read -p "Nom de la base de données [freska]: " DB_NAME
        DB_NAME=${DB_NAME:-freska}
        read -p "Utilisateur PostgreSQL [freska_user]: " DB_USER
        DB_USER=${DB_USER:-freska_user}
        read -s -p "Mot de passe PostgreSQL: " DB_PASSWORD
        echo ""
    fi
    
    read -p "URL du dépôt Git (laissez vide pour utiliser la version locale): " GIT_REPO
    
    echo ""
    log_info "Configuration SSL:"
    echo "1) Configurer SSL automatiquement (Let's Encrypt)"
    echo "2) SSL déjà configuré, ignorer cette étape"
    read -p "Choix [1-2]: " SSL_CHOICE
    
    echo ""
    log_warning "Vérifiez vos informations:"
    echo "Domaine: $DOMAIN"
    echo "Base de données: $DB_TYPE"
    if [[ "$DB_TYPE" == "supabase" ]]; then
        echo "Supabase URL: $SUPABASE_URL"
    else
        echo "Base de données: $DB_NAME"
        echo "Utilisateur: $DB_USER"
    fi
    echo ""
    read -p "Continuer? (o/N): " CONFIRM
    
    if [[ "$CONFIRM" != "o" && "$CONFIRM" != "O" ]]; then
        log_info "Installation annulée"
        exit 0
    fi
}

# Mettre à jour le système
update_system() {
    log_info "Mise à jour du système..."
    apt update && apt upgrade -y
    log_success "Système mis à jour"
}

# Installer Node.js
install_nodejs() {
    log_info "Installation de Node.js $NODE_VERSION..."
    
    # Vérifier si nvm est déjà installé
    if [[ -d "/root/.nvm" ]]; then
        log_info "nvm déjà installé, utilisation de nvm..."
        source /root/.nvm/nvm.sh
        nvm install $NODE_VERSION
        nvm alias default $NODE_VERSION
        nvm use default
    else
        # Installer nvm
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
        export NVM_DIR="$HOME/.nvm"
        source /root/.nvm/nvm.sh
        nvm install $NODE_VERSION
        nvm alias default $NODE_VERSION
        nvm use default
    fi
    
    # Vérifier l'installation
    NODE_VER=$(node --version)
    log_success "Node.js installé: $NODE_VER"
}

# Installer PostgreSQL (si choix local)
install_postgresql() {
    if [[ "$DB_TYPE" != "postgres" ]]; then
        return
    fi
    
    log_info "Installation de PostgreSQL..."
    apt install -y postgresql postgresql-contrib
    
    # Créer la base de données et l'utilisateur
    log_info "Création de la base de données..."
    sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || true
    sudo -u postgres psql -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';" 2>/dev/null || true
    sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" 2>/dev/null || true
    
    log_success "PostgreSQL configuré"
}

# Installer les dépendances système
install_system_deps() {
    log_info "Installation des dépendances système..."
    apt install -y \
        nginx \
        certbot \
        python3-certbot-nginx \
        pm2 \
        git \
        curl \
        wget \
        build-essential \
        ufw
    log_success "Dépendances système installées"
}

# Configurer le firewall
configure_firewall() {
    log_info "Configuration du firewall (UFW)..."
    ufw allow 22/tcp
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw --force enable
    log_success "Firewall configuré"
}

# Cloner ou copier le projet
setup_project() {
    log_info "Configuration du projet..."
    
    # Créer le répertoire
    mkdir -p /var/www
    cd /var/www
    
    if [[ -n "$GIT_REPO" ]]; then
        # Cloner depuis Git
        if [[ -d "$APP_DIR" ]]; then
            log_info "Suppression de l'ancien répertoire..."
            rm -rf "$APP_DIR"
        fi
        git clone "$GIT_REPO" "$APP_DIR"
    else
        # Copier depuis le répertoire local
        if [[ -d "$APP_DIR" ]]; then
            log_info "Suppression de l'ancien répertoire..."
            rm -rf "$APP_DIR"
        fi
        cp -r "$(pwd)/*" "$APP_DIR" 2>/dev/null || true
        if [[ ! -d "$APP_DIR" ]]; then
            log_error "Impossible de copier les fichiers. Assurez-vous d'exécuter ce script depuis le répertoire du projet."
            exit 1
        fi
    fi
    
    cd "$APP_DIR"
    
    # Installer les dépendances
    log_info "Installation des dépendances npm..."
    npm ci --only=production
    
    log_success "Projet configuré dans $APP_DIR"
}

# Configurer les variables d'environnement
configure_env() {
    log_info "Configuration des variables d'environnement..."
    
    cat > .env.local << EOF
# Supabase
NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY=$SUPABASE_SERVICE_KEY

# Application
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
EOF
    
    if [[ "$DB_TYPE" == "postgres" ]]; then
        cat >> .env.local << EOF

# PostgreSQL local
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME
EOF
    fi
    
    log_success "Variables d'environnement configurées"
}

# Build de l'application
build_app() {
    log_info "Build de l'application (cela peut prendre plusieurs minutes)..."
    npm run build
    log_success "Build terminé"
}

# Configurer PM2
setup_pm2() {
    log_info "Configuration de PM2..."
    
    # Démarrer l'application
    pm2 start npm --name "$APP_NAME" -- start
    
    # Sauvegarder la configuration
    pm2 save
    
    # Configurer le démarrage automatique
    pm2 startup | tail -n 1 | bash 2>/dev/null || true
    
    log_success "PM2 configuré"
}

# Configurer Nginx
configure_nginx() {
    log_info "Configuration de Nginx..."
    
    # Créer le fichier de configuration
    cat > /etc/nginx/sites-available/$APP_NAME << EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    
    root $APP_DIR/.next;
    index index.html;

    access_log /var/log/nginx/$APP_NAME-access.log;
    error_log /var/log/nginx/$APP_NAME-error.log;

    location /_next/static/ {
        alias $APP_DIR/.next/static/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /_next/image/ {
        alias $APP_DIR/.next/static/image/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /uploads/ {
        alias $APP_DIR/public/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /_next/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
    
    # Activer le site
    ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    
    # Tester la configuration
    nginx -t
    
    # Redémarrer Nginx
    systemctl restart nginx
    
    log_success "Nginx configuré"
}

# Configurer SSL
setup_ssl() {
    log_info "Configuration du certificat SSL..."
    
    # Obtenir le certificat
    certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos -m admin@$DOMAIN || {
        log_warning "SSL n'a pas pu être configuré automatiquement."
        log_warning "Vous pouvez le configurer manuellement plus tard avec:"
        log_warning "certbot --nginx -d $DOMAIN -d www.$DOMAIN"
        return
    }
    
    log_success "SSL configuré"
}

# Exécuter les scripts SQL (pour Supabase, on affiche un message)
run_sql_scripts() {
    if [[ "$DB_TYPE" == "supabase" ]]; then
        log_warning "Pour Supabase, vous devez exécuter manuellement les scripts SQL:"
        log_warning "  - scripts/01-init-db.sql"
        log_warning "  - scripts/02-seed-data.sql"
        log_warning "  - scripts/03-add-form-submissions.sql"
        log_warning "  - scripts/04-applications.sql"
        log_warning "Dans l'éditeur SQL de Supabase."
        return
    fi
    
    # Pour PostgreSQL local, les tables seront créées automatiquement par l'application
    log_info "Les tables seront créées automatiquement par l'application."
}

# Afficher les informations de fin
show_completion_message() {
    clear
    echo "========================================"
    echo "  ✅ Déploiement Réussi!"
    echo "========================================"
    echo ""
    log_success "AgriBou a été déployé avec succès!"
    echo ""
    echo "📋 Informations importantes:"
    echo "  - Domaine: https://$DOMAIN"
    echo "  - Application: $APP_DIR"
    echo "  - Processus PM2: $APP_NAME"
    echo ""
    echo "🔧 Commandes utiles:"
    echo "  - Voir les logs: pm2 logs $APP_NAME"
    echo "  - Redémarrer: pm2 restart $APP_NAME"
    echo "  - Arrêter: pm2 stop $APP_NAME"
    echo "  - Nginx logs: sudo tail -f /var/log/nginx/$APP_NAME-error.log"
    echo ""
    echo "⚠️  N'oubliez pas:"
    echo "  1. Configurer les scripts SQL dans Supabase (si applicable)"
    echo "  2. Créer un compte admin via /api/setup/create-admin"
    echo "  3. Tester l'application sur https://$DOMAIN"
    echo ""
    log_info "Bon déploiement! 🚀"
}

# Fonction principale
main() {
    check_root
    prompt_user_input
    
    # Sauvegarder le répertoire courant
    LOCAL_DIR=$(pwd)
    
    update_system
    install_nodejs
    install_postgresql
    install_system_deps
    configure_firewall
    setup_project
    configure_env
    build_app
    setup_pm2
    configure_nginx
    
    # Configurer SSL seulement si l'utilisateur a choisi de le faire
    if [[ "$SSL_CHOICE" == "1" ]]; then
        setup_ssl
    else
        log_info "Configuration SSL ignorée (déjà configuré)"
    fi
    
    run_sql_scripts
    
    show_completion_message
}

# Exécuter le script principal
main