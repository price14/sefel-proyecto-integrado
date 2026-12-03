// n8n 1.123 exige que la versión activa exista en workflow_history, pero
// `n8n import:workflow` no la crea. Este script la registra a partir del flujo importado.
const sqlite3 = require('/usr/local/lib/node_modules/n8n/node_modules/sqlite3');
const db = new sqlite3.Database('/home/node/.n8n/database.sqlite');
db.run(
  `INSERT OR IGNORE INTO workflow_history (versionId, workflowId, authors, nodes, connections, name)
   SELECT versionId, id, 'Importación SEFEL', nodes, connections, name FROM workflow_entity WHERE id = ?`,
  [process.argv[2]],
  function (err) {
    if (err) { console.error(err.message); process.exit(1); }
    console.log(`[sefel] historial de versiones registrado (${this.changes} fila)`);
    db.close();
  },
);
