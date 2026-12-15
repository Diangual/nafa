import Database from 'better-sqlite3';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

export const DEMO_COMPANY_ID = 'demo-senegal';

export const SYSCOHADA_ACCOUNTS = [
  // Classe 1 - Ressources durables (Passif)
  { code: '101', label: 'Capital social', type: 'passif' },
  { code: '1012', label: 'Capital souscrit appelé et versé', type: 'passif', parent: '101' },
  { code: '104', label: 'Compte de l\'exploitant', type: 'passif' },
  { code: '1041', label: 'Compte de l\'exploitant – apports', type: 'passif', parent: '104' },
  { code: '1042', label: 'Compte de l\'exploitant – prélèvements', type: 'passif', parent: '104' },
  { code: '162', label: 'Emprunts et dettes financières', type: 'passif' },
  { code: '1621', label: 'Emprunts bancaires', type: 'passif', parent: '162' },

  // Classe 2 - Actif immobilisé (Actif)
  { code: '241', label: 'Matériel et outillage industriel et commercial', type: 'actif' },
  { code: '2411', label: 'Matériel industriel', type: 'actif', parent: '241' },
  { code: '2412', label: 'Outillage industriel et commercial', type: 'actif', parent: '241' },
  { code: '244', label: 'Matériel et mobilier de bureau et informatique', type: 'actif' },
  { code: '2441', label: 'Mobilier de bureau', type: 'actif', parent: '244' },
  { code: '2442', label: 'Matériel de bureau', type: 'actif', parent: '244' },
  { code: '2443', label: 'Matériel informatique', type: 'actif', parent: '244' },
  { code: '245', label: 'Matériel de transport', type: 'actif' },
  { code: '2451', label: 'Matériel automobile', type: 'actif', parent: '245' },
  { code: '2452', label: 'Matériel de transport deux roues', type: 'actif', parent: '245' },

  // Classe 4 - Tiers & TVA (Actif / Passif)
  { code: '401', label: 'Fournisseurs', type: 'passif' },
  { code: '4011', label: 'Fournisseurs – achats de marchandises', type: 'passif', parent: '401' },
  { code: '4012', label: 'Fournisseurs – achats de services', type: 'passif', parent: '401' },
  { code: '411', label: 'Clients', type: 'actif' },
  { code: '4111', label: 'Clients – ventes de marchandises', type: 'actif', parent: '411' },
  { code: '4112', label: 'Clients – prestations de services', type: 'actif', parent: '411' },
  { code: '422', label: 'Personnel - Avances et acomptes', type: 'actif' },
  { code: '4221', label: 'Personnel – avances', type: 'actif', parent: '422' },
  { code: '4222', label: 'Personnel – acomptes sur salaires', type: 'actif', parent: '422' },
  { code: '4451', label: 'État, TVA à décaisser', type: 'passif' },
  { code: '4452', label: 'État, TVA facturée sur ventes', type: 'passif' },
  { code: '4453', label: 'État, TVA récupérable sur achats et charges', type: 'actif' },
  { code: '4454', label: 'État, crédit de TVA à reporter', type: 'actif' },

  // Classe 5 - Trésorerie (Actif)
  { code: '521', label: 'Banque', type: 'actif' },
  { code: '5211', label: 'Banque compte courant', type: 'actif', parent: '521' },
  { code: '5212', label: 'Banque mobile money (Wave/OM)', type: 'actif', parent: '521' },
  { code: '571', label: 'Caisse', type: 'actif' },
  { code: '5711', label: 'Caisse principale', type: 'actif', parent: '571' },
  { code: '5712', label: 'Caisse secondaire', type: 'actif', parent: '571' },
  { code: '585', label: 'Virements de fonds internes', type: 'actif' },

  // Classe 6 - Charges d'exploitation et financières (Charge)
  { code: '601', label: 'Achats de marchandises', type: 'charge' },
  { code: '6011', label: 'Achats de marchandises A (revente)', type: 'charge', parent: '601' },
  { code: '6012', label: 'Achats de marchandises B', type: 'charge', parent: '601' },
  { code: '604', label: 'Fournitures', type: 'charge' },
  { code: '6041', label: 'Fournitures de bureau', type: 'charge', parent: '604' },
  { code: '6042', label: 'Fournitures non stockables', type: 'charge', parent: '604' },
  { code: '6051', label: 'Carburant', type: 'charge' },
  { code: '60511', label: 'Carburant véhicules', type: 'charge', parent: '6051' },
  { code: '60512', label: 'Carburant groupe électrogène', type: 'charge', parent: '6051' },
  { code: '6053', label: 'Électricité et eau', type: 'charge' },
  { code: '60531', label: 'Eau', type: 'charge', parent: '6053' },
  { code: '60532', label: 'Électricité', type: 'charge', parent: '6053' },
  { code: '613', label: 'Loyers', type: 'charge' },
  { code: '6131', label: 'Loyers immobiliers – boutique/magasin', type: 'charge', parent: '613' },
  { code: '6132', label: 'Loyers immobiliers – bureau', type: 'charge', parent: '613' },
  { code: '615', label: 'Entretien et réparations', type: 'charge' },
  { code: '6151', label: 'Entretien et réparations – immobilisations', type: 'charge', parent: '615' },
  { code: '6152', label: 'Entretien et réparations – locaux', type: 'charge', parent: '615' },
  { code: '622', label: 'Rémunérations d\'intermédiaires et honoraires', type: 'charge' },
  { code: '6221', label: 'Honoraires comptables', type: 'charge', parent: '622' },
  { code: '6222', label: 'Honoraires juridiques (avocat/notaire)', type: 'charge', parent: '622' },
  { code: '624', label: 'Transports', type: 'charge' },
  { code: '6241', label: 'Transport de marchandises', type: 'charge', parent: '624' },
  { code: '6242', label: 'Transport du personnel', type: 'charge', parent: '624' },
  { code: '625', label: 'Primes d\'assurances', type: 'charge' },
  { code: '6251', label: 'Assurance incendie / locaux', type: 'charge', parent: '625' },
  { code: '6252', label: 'Assurance véhicule', type: 'charge', parent: '625' },
  { code: '626', label: 'Télécommunications', type: 'charge' },
  { code: '6261', label: 'Téléphone et télécommunications', type: 'charge', parent: '626' },
  { code: '6262', label: 'Internet et abonnements data', type: 'charge', parent: '626' },
  { code: '627', label: 'Publicité, publications et relations publiques', type: 'charge' },
  { code: '6271', label: 'Publicité et annonces', type: 'charge', parent: '627' },
  { code: '6272', label: 'Publications et catalogues', type: 'charge', parent: '627' },
  { code: '628', label: 'Charges diverses de gestion', type: 'charge' },
  { code: '6281', label: 'Gardiennage et sécurité', type: 'charge', parent: '628' },
  { code: '6282', label: 'Entretien et nettoyage des locaux', type: 'charge', parent: '628' },
  { code: '6283', label: 'Charges diverses restauration et dons', type: 'charge', parent: '628' },
  { code: '631', label: 'Frais bancaires et commissions', type: 'charge' },
  { code: '6311', label: 'Frais bancaires', type: 'charge', parent: '631' },
  { code: '6312', label: 'Commissions mobile money (Wave/OM)', type: 'charge', parent: '631' },
  { code: '641', label: 'Salaires', type: 'charge' },
  { code: '6411', label: 'Salaires et appointements', type: 'charge', parent: '641' },
  { code: '6412', label: 'Primes et indemnités', type: 'charge', parent: '641' },
  { code: '646', label: 'Impôts et taxes directs, patentes', type: 'charge' },
  { code: '6461', label: 'Patente', type: 'charge', parent: '646' },
  { code: '6462', label: 'Taxes communales et municipales', type: 'charge', parent: '646' },
  { code: '671', label: 'Intérêts des emprunts', type: 'charge' },
  { code: '6711', label: 'Intérêts des emprunts bancaires', type: 'charge', parent: '671' },
  { code: '6712', label: 'Intérêts des dettes commerciales', type: 'charge', parent: '671' },

  // Classe 7 - Produits d'exploitation et financiers (Produit)
  { code: '701', label: 'Ventes de marchandises', type: 'produit' },
  { code: '7011', label: 'Ventes de marchandises A', type: 'produit', parent: '701' },
  { code: '7012', label: 'Ventes de marchandises B', type: 'produit', parent: '701' },
  { code: '706', label: 'Prestations de services', type: 'produit' },
  { code: '7061', label: 'Prestations de services – couture/confection', type: 'produit', parent: '706' },
  { code: '7062', label: 'Prestations de services – réparation', type: 'produit', parent: '706' },
  { code: '7063', label: 'Prestations de services – divers', type: 'produit', parent: '706' },
  { code: '754', label: 'Revenus des locations et sous-locations', type: 'produit' },
  { code: '7541', label: 'Revenus de sous-location immobilière', type: 'produit', parent: '754' },
  { code: '771', label: 'Intérêts et produits financiers', type: 'produit' }
];

/**
 * Initialise une connexion SQLite via better-sqlite3
 * @param {string} [customPath]
 * @returns {Database.Database}
 */
export function getDb(customPath) {
  const dbPath = customPath || process.env.DATABASE_PATH || './xidmatech.db';
  const resolvedPath = path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath);
  const db = new Database(resolvedPath);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
  return db;
}

/**
 * Crée les tables séquentiellement et de façon idempotente
 * @param {Database.Database} db
 */
export function initSchema(db) {
  // Exécution séquentielle des CREATE TABLE
  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      country TEXT NOT NULL,
      regime_tva TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      email TEXT,
      password_hash TEXT,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    );
  `);

  // Migrations idempotentes pour les bases préexistantes.
  try { db.exec(`ALTER TABLE users ADD COLUMN email TEXT;`); } catch (e) {}
  try { db.exec(`ALTER TABLE users ADD COLUMN password_hash TEXT;`); } catch (e) {}
  db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;`);

  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_auth_sessions_expiry ON auth_sessions(expires_at);
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id TEXT NOT NULL,
      code TEXT NOT NULL,
      label TEXT NOT NULL,
      class INTEGER NOT NULL,
      type TEXT NOT NULL,
      UNIQUE(company_id, code),
      FOREIGN KEY (company_id) REFERENCES companies(id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      entry_date TEXT NOT NULL,
      description TEXT NOT NULL,
      type TEXT NOT NULL,
      montant REAL NOT NULL,
      source TEXT NOT NULL,
      confidence REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'posted',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS journal_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id TEXT NOT NULL,
      account_code TEXT NOT NULL,
      debit_amount REAL NOT NULL DEFAULT 0,
      credit_amount REAL NOT NULL DEFAULT 0,
      label TEXT,
      CHECK(debit_amount >= 0 AND credit_amount >= 0),
      FOREIGN KEY (entry_id) REFERENCES journal_entries(id)
    );
  `);

  // Index de performance sur journal_lines
  db.exec(`CREATE INDEX IF NOT EXISTS idx_jl_account ON journal_lines(account_code);`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_jl_entry ON journal_lines(entry_id);`);

  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id TEXT NOT NULL,
      message_raw TEXT NOT NULL,
      response_json TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    );
  `);

  // Migrations idempotentes de colonnes étendues pour la table companies
  try { db.exec(`ALTER TABLE companies ADD COLUMN currency TEXT DEFAULT 'FCFA';`); } catch (e) {}
  try { db.exec(`ALTER TABLE companies ADD COLUMN ninea TEXT DEFAULT '';`); } catch (e) {}
  try { db.exec(`ALTER TABLE companies ADD COLUMN tva_rate REAL DEFAULT 18;`); } catch (e) {}
  try { db.exec(`ALTER TABLE companies ADD COLUMN phone TEXT DEFAULT '';`); } catch (e) {}
  try { db.exec(`ALTER TABLE companies ADD COLUMN address TEXT DEFAULT '';`); } catch (e) {}
  try { db.exec(`ALTER TABLE companies ADD COLUMN legal_form TEXT DEFAULT 'SARL';`); } catch (e) {}
  try { db.exec(`ALTER TABLE companies ADD COLUMN activity TEXT DEFAULT '';`); } catch (e) {}
}

/**
 * Récupère les informations complètes de l'entreprise
 * @param {Database.Database} db 
 * @param {string} [companyId]
 * @returns {Object|null}
 */
export function getCompanyDetails(db, companyId = DEMO_COMPANY_ID) {
  const company = db.prepare(`SELECT * FROM companies WHERE id = ?`).get(companyId);
  if (!company) return null;
  const user = db.prepare(`SELECT * FROM users WHERE company_id = ? ORDER BY id ASC LIMIT 1`).get(companyId);

  return {
    id: company.id,
    name: company.name,
    country: company.country,
    regime_tva: company.regime_tva || 'non-assujetti',
    tva_rate: company.tva_rate !== undefined && company.tva_rate !== null ? Number(company.tva_rate) : 18,
    currency: company.currency || 'FCFA',
    ninea: company.ninea || '',
    phone: company.phone || user?.whatsapp_number || '',
    address: company.address || '',
    legal_form: company.legal_form || 'SARL',
    activity: company.activity || '',
    created_at: company.created_at,
    owner_name: user?.name || '',
    owner_whatsapp: user?.whatsapp_number || ''
  };
}

/**
 * Met à jour les informations de l'entreprise et de son gérant
 * @param {Database.Database} db 
 * @param {string} [companyId]
 * @param {Object} data 
 * @returns {Object}
 */
export function updateCompanyDetails(db, companyId = DEMO_COMPANY_ID, data = {}) {
  const {
    name,
    country,
    regime_tva,
    tva_rate,
    currency = 'FCFA',
    ninea = '',
    phone = '',
    address = '',
    legal_form = 'SARL',
    activity = '',
    owner_name = '',
    owner_whatsapp = ''
  } = data;

  if (!name || !name.trim()) {
    throw new Error("Le nom de l'entreprise est obligatoire.");
  }

  const validRegimes = ['assujetti', 'non-assujetti'];
  const safeRegime = validRegimes.includes(regime_tva) ? regime_tva : 'non-assujetti';
  const safeRate = Number.isFinite(Number(tva_rate)) && Number(tva_rate) >= 0 ? Number(tva_rate) : 18;

  const updateTx = db.transaction(() => {
    // Mettre à jour l'entreprise
    db.prepare(`
      UPDATE companies 
      SET 
        name = ?,
        country = ?,
        regime_tva = ?,
        tva_rate = ?,
        currency = ?,
        ninea = ?,
        phone = ?,
        address = ?,
        legal_form = ?,
        activity = ?
      WHERE id = ?
    `).run(
      name.trim(),
      (country || 'Sénégal').trim(),
      safeRegime,
      safeRate,
      currency.trim(),
      ninea.trim(),
      phone.trim(),
      address.trim(),
      legal_form.trim(),
      activity.trim(),
      companyId
    );

    // Mettre à jour l'utilisateur gérant / propriétaire
    if (owner_name || owner_whatsapp) {
      const user = db.prepare(`SELECT id FROM users WHERE company_id = ? LIMIT 1`).get(companyId);
      if (user) {
        db.prepare(`
          UPDATE users 
          SET 
            name = COALESCE(?, name),
            whatsapp_number = COALESCE(?, whatsapp_number)
          WHERE id = ?
        `).run(owner_name?.trim() || null, owner_whatsapp?.trim() || null, user.id);
      } else {
        db.prepare(`
          INSERT INTO users (id, company_id, whatsapp_number, name, role)
          VALUES (?, ?, ?, ?, 'owner')
        `).run(`user-${Date.now()}`, companyId, owner_whatsapp?.trim() || '+22100000000', owner_name?.trim() || 'Dirigeant');
      }
    }
  });

  updateTx();
  return getCompanyDetails(db, companyId);
}

/**
 * Insère les données de base pour l'entreprise démo
 * @param {Database.Database} db
 */
export function seedDefaultCompany(db) {
  const insertCompany = db.prepare(`
    INSERT OR IGNORE INTO companies (id, name, country, regime_tva)
    VALUES (?, ?, ?, ?)
  `);
  insertCompany.run('demo-senegal', 'Boutique Dakar SARL', 'Sénégal', 'non-assujetti');

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, company_id, whatsapp_number, name, role)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertUser.run('user-001', 'demo-senegal', '+221701234567', 'Ibrahima Sow', 'owner');

  const insertAccount = db.prepare(`
    INSERT OR IGNORE INTO accounts (company_id, code, label, class, type)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const acc of SYSCOHADA_ACCOUNTS) {
    const accountClass = parseInt(acc.code.charAt(0), 10);
    insertAccount.run('demo-senegal', acc.code, acc.label, accountClass, acc.type);
  }
}

/**
 * Insère une écriture comptable en partie double de façon atomique dans une transaction
 * Vérifie :
 * - Au moins 2 lignes
 * - Somme débit == Somme crédit
 * - Montants >= 0
 * @param {Database.Database} db
 * @param {Object} data
 */
export function insertJournalEntry(db, data) {
  const {
    id,
    company_id = DEMO_COMPANY_ID,
    entry_date = new Date().toISOString().split('T')[0],
    description,
    type,
    montant,
    source,
    confidence,
    status = 'posted',
    lines = [],
    message_raw = ''
  } = data;

  if (!lines || lines.length < 2) {
    throw new Error('Une écriture comptable doit comporter au moins 2 lignes.');
  }

  let totalDebit = 0;
  let totalCredit = 0;

  for (const line of lines) {
    const debit = Number(line.debit_amount) || 0;
    const credit = Number(line.credit_amount) || 0;
    if (debit < 0 || credit < 0) {
      throw new Error('Les montants de débit et crédit doivent être positifs ou nuls.');
    }
    totalDebit += debit;
    totalCredit += credit;
  }

  // Vérification de l'équilibre en partie double (tolérance de flottant 0.001)
  if (Math.abs(totalDebit - totalCredit) > 0.001) {
    throw new Error(`Écriture déséquilibrée : débit total (${totalDebit}) != crédit total (${totalCredit})`);
  }

  if (Math.abs(totalDebit - Number(montant)) > 0.001) {
    throw new Error(`Le montant de l'écriture (${montant}) ne correspond pas au total des lignes (${totalDebit})`);
  }

  const insertEntryStmt = db.prepare(`
    INSERT INTO journal_entries (id, company_id, entry_date, description, type, montant, source, confidence, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertLineStmt = db.prepare(`
    INSERT INTO journal_lines (entry_id, account_code, debit_amount, credit_amount, label)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertConvStmt = db.prepare(`
    INSERT INTO conversations (company_id, message_raw, response_json)
    VALUES (?, ?, ?)
  `);

  const tx = db.transaction(() => {
    insertEntryStmt.run(
      id,
      company_id,
      entry_date,
      description,
      type,
      montant,
      source,
      confidence,
      status
    );

    for (const line of lines) {
      insertLineStmt.run(
        id,
        line.account_code,
        Number(line.debit_amount) || 0,
        Number(line.credit_amount) || 0,
        line.label || description
      );
    }

    if (message_raw) {
      insertConvStmt.run(
        company_id,
        message_raw,
        JSON.stringify({
          entry_id: id,
          type,
          montant,
          source,
          confidence,
          lines
        })
      );
    }
  });

  tx();
  return { id, totalDebit, totalCredit };
}
