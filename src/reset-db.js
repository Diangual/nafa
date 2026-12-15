import { getDb, initSchema, seedDefaultCompany, DEMO_COMPANY_ID, query, withTransaction, getRow } from './postgres-db.js';

async function main() {
  const db = getDb();
  try {
    await initSchema(db);
    await seedDefaultCompany(db);
    const removed = await withTransaction(db, async tx => {
      const lines = await query(tx, `DELETE FROM journal_lines WHERE entry_id IN
        (SELECT id FROM journal_entries WHERE company_id = ?)`, [DEMO_COMPANY_ID]);
      const entries = await query(tx, 'DELETE FROM journal_entries WHERE company_id = ?', [DEMO_COMPANY_ID]);
      const conversations = await query(tx, 'DELETE FROM conversations WHERE company_id = ?', [DEMO_COMPANY_ID]);
      return { lines: lines.rowCount, entries: entries.rowCount, conversations: conversations.rowCount };
    });
    console.log(`Lignes supprimées : ${removed.lines}; écritures : ${removed.entries}; conversations : ${removed.conversations}.`);
    const [entries, lines, conversations, accounts, company] = await Promise.all([
      getRow(db, 'SELECT COUNT(*) AS count FROM journal_entries'),
      getRow(db, 'SELECT COUNT(*) AS count FROM journal_lines'),
      getRow(db, 'SELECT COUNT(*) AS count FROM conversations'),
      getRow(db, 'SELECT COUNT(*) AS count FROM accounts'),
      getRow(db, 'SELECT name FROM companies WHERE id = ?', [DEMO_COMPANY_ID])
    ]);
    console.log(`Entreprise : ${company?.name}; comptes : ${accounts.count}; écritures : ${entries.count}; lignes : ${lines.count}; conversations : ${conversations.count}.`);
  } finally {
    await db.end();
  }
}

main().catch(error => {
  console.error('Erreur pendant la remise à zéro PostgreSQL :', error.message);
  process.exitCode = 1;
});
