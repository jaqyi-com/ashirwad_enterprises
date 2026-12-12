#!/usr/bin/env bash
# Nightly backup of enquiries + drawings. Add to crontab:  0 2 * * * /opt/ashirwad/deploy/backup.sh
set -euo pipefail
DEST=${BACKUP_DIR:-/var/backups/ashirwad}
mkdir -p "$DEST"
docker run --rm -v ashirwad-rfq-data:/data -v "$DEST":/backup alpine \
  tar czf "/backup/rfq-$(date +%F).tar.gz" -C /data .
find "$DEST" -name 'rfq-*.tar.gz' -mtime +30 -delete
