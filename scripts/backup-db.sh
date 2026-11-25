#!/usr/bin/env bash
set -euo pipefail
: "${EVARTI_MYSQL_CNF:?Set ke file konfigurasi mysql privat dengan mode 600}"
: "${EVARTI_BACKUP_DIR:?Set direktori backup privat}"
: "${EVARTI_DB_NAME:?Set nama database}"
[[ "$EVARTI_DB_NAME" =~ ^[a-zA-Z0-9_]+$ ]] || exit 1
umask 077
mkdir -p "$EVARTI_BACKUP_DIR"
backup_stamp=$(date -u +%Y%m%dT%H%M%SZ)
mysqldump --defaults-extra-file="$EVARTI_MYSQL_CNF" --single-transaction --no-tablespaces "$EVARTI_DB_NAME" | gzip > "$EVARTI_BACKUP_DIR/evarti-$backup_stamp.sql.gz"
# Product files and application secrets require a separate secure backup policy.
