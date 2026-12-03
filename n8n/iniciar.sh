#!/bin/sh
# Importa la credencial SMTP (Mailpit) y el flujo de notificaciones la primera
# vez que se levanta el contenedor, lo activa y luego inicia n8n.
set -e
MARCA=/home/node/.n8n/.sefel-importado
if [ ! -f "$MARCA" ]; then
  echo "[sefel] importando credencial y flujo de notificaciones…"
  n8n import:credentials --input=/opt/sefel/credenciales.json
  n8n import:workflow --input=/opt/sefel/flujos.json
  node /opt/sefel/historial.js SefelNotif000001
  n8n update:workflow --id=SefelNotif000001 --active=true
  touch "$MARCA"
fi
exec n8n start
