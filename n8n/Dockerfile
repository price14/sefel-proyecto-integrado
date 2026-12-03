FROM n8nio/n8n:1.123.0
COPY --chown=node:node flujos.json credenciales.json iniciar.sh historial.js /opt/sefel/
ENTRYPOINT ["tini", "--", "/bin/sh", "/opt/sefel/iniciar.sh"]
