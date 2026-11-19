import { AccountingEngine } from './src/accounting-engine.js';

const engine = new AccountingEngine();

const testSentences = [
  "j'ai payé l'électricité 25000 par wave",
  "woyofal de 10000",
  "achat de 2 sacs de riz à 30000",
  "on a vendu pour 150k de tissus aujourd'hui",
  "frais de tiak-tiak 2000",
  "tiak tiak livraison client 3000",
  "achat d'une moto jakarta 450000 cash",
  "achat de 5 chaises et une table pour le bureau 65000",
  "avance de 20000 sur le salaire de fatou",
  "repas de midi pour les ouvriers 8000",
  "nettoyage de la boutique et achat balai 5000",
  "flyers publicitaires pour la promo 25000",
  "assurance annuelle du magasin 90000 par virement",
  "paiement de la taxe municipale 10000 à la mairie",
  "le client amadou est venu solder sa dette de 40000",
  "prélèvement personnel de l'exploitant 50000",
  "virement du prêt bancaire de 2 millions reçu sur le compte",
  "Vente pagnes cinquante mille cash",
  "Acheté cent mille de stock de riz",
  "Facture d'eau Sen'eau 15000",
  "Pass internet Orange 10000",
  "Forfait wifi bureau 25000",
  "Courses taxi pour livraison 5000",
  "Vidange et révision moto 12000",
  "Achat emballages et sachets 15000",
  "Pourboire et aumône 3000",
  "Acompte client 50000 pour commande boubou",
  "Restauration déjeuner 6000",
  "Achat smartphone professionnel Samsung 120000",
  "Achat étagères métalliques pour stockage 85000"
];

console.log('=== TEST DU MOTEUR ACTUEL SUR LE LANGAGE NATUREL ===');
let success = 0;
for (const s of testSentences) {
  const res = engine.processRules(s);
  if (res && res.matched) {
    success++;
    console.log(`✅ MATCH: "${s}" -> ${res.type} | D:${res.compte_debit} C:${res.compte_credit} | ${res.montant} FCFA (${res.moyen}) [${res.rule_matched}]`);
  } else {
    console.log(`❌ ÉCHEC: "${s}"`);
  }
}
console.log(`\nRésultat : ${success} / ${testSentences.length} (${Math.round(success / testSentences.length * 100)}%)`);
