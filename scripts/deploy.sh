#!/bin/bash

# Uzume Auto Deploy Script
# This script is triggered by webhook when pushing to main branch

set -e

DEPLOY_DIR="/opt/uzume"
LOG_FILE="/var/log/uzume-deploy.log"
BRANCH="main"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "=========================================="
log "Starting deployment..."

cd "$DEPLOY_DIR"

# Pull latest changes
log "Pulling latest changes from $BRANCH..."
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

# Install backend dependencies and build
log "Building backend..."
cd "$DEPLOY_DIR/backend"
npm ci --production=false
npm run build

# Install frontend dependencies and build
log "Building frontend..."
cd "$DEPLOY_DIR/frontend"
npm ci --production=false
npm run build

# Restart application with PM2
log "Restarting application..."
cd "$DEPLOY_DIR"
pm2 reload uzume --update-env || pm2 start ecosystem.config.js

log "Deployment completed successfully!"
log "=========================================="
