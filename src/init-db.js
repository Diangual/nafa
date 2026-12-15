import { getDb, initSchema, seedDefaultCompany, SYSCOHADA_ACCOUNTS } from './postgres-db.js';

async function main() {
  const db = getDb();
  try {
    await initSchema(db);
    await seedDefaultCompany(db);
    const { rows: [company] } = await db.query('SELECT * FROM companies WHERE id = $1', ['demo-senegal']);
    const { rows: [user] } = await db.query('SELECT * FROM users WHERE id = $1', ['user-001']);
    const { rows: [count] } = await db.query('SELECT COUNT(*) AS count FROM accounts WHERE company_id = $1', ['demo-senegal']);
    console.log(`PostgreSQL prêt : ${company.name}; utilisateur ${user.name}; comptes SYSCOHADA ${count.count}/${SYSCOHADA_ACCOUNTS.length}.`);
  } finally {
    await db.end();
  }
}

main().catch(error => {
  console.error('Erreur lors de l’initialisation PostgreSQL :', error.message);
  process.exitCode = 1;
});
