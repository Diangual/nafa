import test from 'node:test';
import assert from 'node:assert/strict';
import { AccountingEngine } from './src/accounting-engine.js';

const engine = new AccountingEngine();

// Representative Senegalese French entries covering common transactions,
// spelling/accents, payment methods, and numeric and written amounts.
const testSentences = [
  "j'ai payé l'électricité 25000 par wave",
  'woyofal de 10000',
  'achat de 2 sacs de riz à 30000',
  "on a vendu pour 150k de tissus aujourd'hui",
  'frais de tiak-tiak 2000',
  'tiak tiak livraison client 3000',
  "achat d'une moto jakarta 450000 cash",
  'achat de 5 chaises et une table pour le bureau 65000',
  'avance de 20000 sur le salaire de fatou',
  'repas de midi pour les ouvriers 8000',
  'nettoyage de la boutique et achat balai 5000',
  'flyers publicitaires pour la promo 25000',
  'assurance annuelle du magasin 90000 par virement',
  'paiement de la taxe municipale 10000 à la mairie',
  'le client amadou est venu solder sa dette de 40000',
  "prélèvement personnel de l'exploitant 50000",
  'virement du prêt bancaire de 2 millions reçu sur le compte',
  'Vente pagnes cinquante mille cash',
  'Acheté cent mille de stock de riz',
  "Facture d'eau Sen'eau 15000",
  'Pass internet Orange 10000',
  'Forfait wifi bureau 25000',
  'Courses taxi pour livraison 5000',
  'Vidange et révision moto 12000',
  'Achat emballages et sachets 15000',
  'Pourboire et aumône 3000',
  'Acompte client 50000 pour commande boubou',
  'Restauration déjeuner 6000',
  'Achat smartphone professionnel Samsung 120000',
  'Achat étagères métalliques pour stockage 85000',
];

test('le moteur comptable reconnaît les phrases du jeu NLP', async (t) => {
  for (const sentence of testSentences) {
    await t.test(sentence, () => {
      const result = engine.processRules(sentence);

      assert.ok(result?.matched, 'la phrase doit correspondre à une règle');
      assert.equal(typeof result.type, 'string', 'le type de transaction doit être renseigné');
      assert.ok(Number.isFinite(result.montant) && result.montant > 0, 'le montant doit être positif');
      assert.ok(result.compte_debit, 'le compte débité doit être renseigné');
      assert.ok(result.compte_credit, 'le compte crédité doit être renseigné');
      assert.ok(result.rule_matched, 'la règle appliquée doit être traçable');
    });
  }
});

test('le moteur fournit deux comptes distincts pour chaque écriture', () => {
  for (const sentence of testSentences) {
    const result = engine.processRules(sentence);
    assert.equal(result?.matched, true, `phrase non reconnue: ${sentence}`);
    assert.ok(result.compte_debit, `compte débité manquant: ${sentence}`);
    assert.ok(result.compte_credit, `compte crédité manquant: ${sentence}`);
    assert.notEqual(result.compte_debit, result.compte_credit, `comptes identiques: ${sentence}`);
  }
});
