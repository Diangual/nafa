/**
 * Moteur de règles déterministes SYSCOHADA révisé - Version Haute Précision NLP pour TPE/PME
 * 
 * Principes stricts :
 * - L'IA traduit, le code calcule
 * - Normalisation stricte sans accents
 * - Aucun ancrage regex en début de phrase
 * - Montants calculés et vérifiés par le code
 * - Support étendu du langage naturel, du français commercial d'Afrique de l'Ouest (Sénégal/OHADA)
 *   (Woyofal, Tiak-tiak, Jakarta, Wave, Orange Money, Pass internet, etc.)
 * - Traitement des nombres en chiffres, en lettres (« cent mille », « 2 millions », « 50k »)
 */

export class AccountingEngine {
  /**
   * Normalise le texte en minuscules, sans accents, apostrophes et tirets gérés proprement
   * @param {string} text 
   * @returns {string}
   */
  normalize(text) {
    if (!text || typeof text !== 'string') return '';
    let norm = text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Retrait des diacritiques
      .toLowerCase()
      .replace(/['’]/g, ' ')           // Apostrophes remplacées par des espaces
      .replace(/[-_]/g, ' ')           // Tirets remplacés par des espaces (ex: tiak-tiak -> tiak tiak)
      .replace(/[\r\n\t]+/g, ' ')
      .trim();

    // Remplacement des nombres en lettres fréquents (français commercial TPE/PME)
    norm = this.convertNumberWords(norm);

    return norm;
  }

  /**
   * Convertit les nombres en lettres et notations mixtes (ex: "50 mille", "2 millions", "cent mille")
   * @param {string} str 
   * @returns {string}
   */
  convertNumberWords(str) {
    let s = str;

    // 1. Notations mixtes : "50 mille" -> "50000", "2 millions" -> "2000000"
    s = s.replace(/(\d+(?:[.,]\d+)?)\s*(?:mille)\b/gi, (m, g1) => {
      const val = Math.round(parseFloat(g1.replace(',', '.')) * 1000);
      return String(val);
    });

    s = s.replace(/(\d+(?:[.,]\d+)?)\s*(?:millions?)\b/gi, (m, g1) => {
      const val = Math.round(parseFloat(g1.replace(',', '.')) * 1000000);
      return String(val);
    });

    // 2. Expressions de nombres en lettres courantes
    const numberWordsMap = [
      { regex: /\bcinq\s+millions\b/gi, val: '5000000' },
      { regex: /\btrois\s+millions\b/gi, val: '3000000' },
      { regex: /\bdeux\s+millions\b/gi, val: '2000000' },
      { regex: /\bun\s+million\b/gi, val: '1000000' },
      { regex: /\bcinq\s+cent\s+mille\b/gi, val: '500000' },
      { regex: /\bquatre\s+cent\s+mille\b/gi, val: '400000' },
      { regex: /\btrois\s+cent\s+mille\b/gi, val: '300000' },
      { regex: /\bdeux\s+cent\s+cinquante\s+mille\b/gi, val: '250000' },
      { regex: /\bdeux\s+cent\s+mille\b/gi, val: '200000' },
      { regex: /\bcent\s+cinquante\s+mille\b/gi, val: '150000' },
      { regex: /\bcent\s+mille\b/gi, val: '100000' },
      { regex: /\bquatre\s+vingt\s+dix\s+mille\b/gi, val: '90000' },
      { regex: /\bquatre\s+vingt\s+mille\b/gi, val: '80000' },
      { regex: /\bsoixante\s+dix\s+mille\b/gi, val: '70000' },
      { regex: /\bsoixante\s+mille\b/gi, val: '60000' },
      { regex: /\bcinquante\s+mille\b/gi, val: '50000' },
      { regex: /\bquarante\s+mille\b/gi, val: '40000' },
      { regex: /\btrente\s+cinq\s+mille\b/gi, val: '35000' },
      { regex: /\btrente\s+mille\b/gi, val: '30000' },
      { regex: /\bvingt\s+cinq\s+mille\b/gi, val: '25000' },
      { regex: /\bvingt\s+mille\b/gi, val: '20000' },
      { regex: /\bquinze\s+mille\b/gi, val: '15000' },
      { regex: /\bdix\s+mille\b/gi, val: '10000' },
      { regex: /\bcinq\s+mille\b/gi, val: '5000' }
    ];

    for (const item of numberWordsMap) {
      s = s.replace(item.regex, item.val);
    }

    return s;
  }

  /**
   * Extrait le montant selon les règles imposées :
   * - Accepte 45000, 45 000, 45.000, 45,5, 45k, 1.5m, avec ou sans FCFA, F, frs
   * - Si plusieurs nombres, préférer celui suivi de FCFA ; sinon le plus grand
   * - Ne pas fusionner deux nombres séparés par un mot (« 2 sacs 30000 » ne devient pas 230000)
   * - Montant nul ou absent => non reconnu (null)
   * @param {string} normalizedText 
   * @returns {number|null}
   */
  extractAmount(normalizedText) {
    if (!normalizedText) return null;

    // Détection de tous les candidats numériques
    // 1. Notation million 'm' (ex: 1.5m, 2m)
    // 2. Notation millier 'k' (ex: 45k, 45.5k, 45,5k, 150k)
    // 3. Séparateur de milliers par espace (ex: 45 000, 120 000)
    // 4. Séparateur de milliers par point (ex: 45.000, 120.000)
    // 5. Décimale par virgule (ex: 45,5)
    // 6. Entier standard (ex: 45000, 2, 8000)
    const candidateRegex = /\b(\d+(?:[.,]\d+)?)\s*m\b|\b(\d+(?:[.,]\d+)?)\s*k\b|\b(\d{1,3}(?: \d{3})+)\b|\b(\d{1,3}(?:\.\d{3})+)\b|\b(\d+,\d+)\b|\b(\d+)\b/gi;
    
    const candidates = [];
    let match;

    while ((match = candidateRegex.exec(normalizedText)) !== null) {
      const matchIndex = match.index;
      const matchLength = match[0].length;
      let rawVal = match[0];
      let numVal = 0;

      if (match[1] !== undefined) {
        // Notation 'm' (ex: 1.5m => 1500000)
        numVal = parseFloat(match[1].replace(',', '.')) * 1000000;
      } else if (match[2] !== undefined) {
        // Notation 'k' (ex: 45k => 45000)
        numVal = parseFloat(match[2].replace(',', '.')) * 1000;
      } else if (match[3] !== undefined) {
        // Espace séparateur de milliers (ex: 45 000 => 45000)
        numVal = parseFloat(match[3].replace(/\s+/g, ''));
      } else if (match[4] !== undefined) {
        // Point séparateur de milliers (ex: 45.000 => 45000)
        numVal = parseFloat(match[4].replace(/\./g, ''));
      } else if (match[5] !== undefined) {
        // Virgule décimale (ex: 45,5 => 45.5)
        numVal = parseFloat(match[5].replace(',', '.'));
      } else if (match[6] !== undefined) {
        // Entier standard (ex: 45000 ou 2)
        numVal = parseFloat(match[6]);
      }

      if (!Number.isFinite(numVal) || numVal <= 0) {
        continue;
      }

      // Vérifier si le nombre est suivi d'un indicateur de devise FCFA / F / frs / cfa
      const afterText = normalizedText.slice(matchIndex + matchLength).trimStart();
      const hasCurrency = /^(fcfa|cfa|frs|francs|f\b)/i.test(afterText);

      candidates.push({
        value: numVal,
        hasCurrency,
        index: matchIndex,
        raw: rawVal
      });
    }

    if (candidates.length === 0) {
      return null;
    }

    // Règle : Si plusieurs nombres, préférer celui suivi de FCFA ; sinon le plus grand
    const currencyCandidates = candidates.filter(c => c.hasCurrency);
    if (currencyCandidates.length > 0) {
      currencyCandidates.sort((a, b) => b.value - a.value);
      return currencyCandidates[0].value;
    }

    // Sinon le plus grand de tous les candidats (permet de capturer le montant total vs les quantités ex: "2 sacs 30000")
    candidates.sort((a, b) => b.value - a.value);
    return candidates[0].value;
  }

  /**
   * Analyse le message et applique les règles SYSCOHADA avec haute tolérance au langage naturel
   * @param {string} message 
   * @returns {Object}
   */
  processRules(message) {
    if (!message || typeof message !== 'string') {
      return { matched: false };
    }

    const norm = this.normalize(message);
    if (!norm) {
      return { matched: false };
    }

    // 1. Extraction du montant
    const montant = this.extractAmount(norm);
    if (montant === null || montant <= 0) {
      return { matched: false };
    }

    // 2. Détection du mode de paiement
    // virement, wave, orange money, mobile money, banque, chèque -> 521
    // cash, espèces, main, comptant, liquide -> 571
    // crédit fournisseur / crédit client -> 401 / 411
    const hasVirement = /\b(virement|wave|orange money|om\b|free money|mobile money|banque|cheque|bancaire|compte bancaire)\b/.test(norm);
    const hasCash = /\b(cash|especes|main|comptant|liquide)\b/.test(norm);
    const hasCredit = /\b(credit fournisseur|a credit|credit client|a terme)\b/.test(norm);

    let defaultTreasury = '571';
    let moyen = 'especes';
    let confiance = 0.85;

    if (hasVirement) {
      defaultTreasury = '521';
      moyen = 'virement';
      confiance = 0.97;
    } else if (hasCash) {
      defaultTreasury = '571';
      moyen = 'especes';
      confiance = 0.97;
    } else if (hasCredit) {
      moyen = 'credit';
      confiance = 0.97;
    }

    // -------------------------------------------------------------
    // RÈGLES DE HAUTE PRIORITÉ : FINANCEMENTS & EMPRUNTS (162, 101, 104)
    // À évaluer AVANT les ventes pour ne pas être confondu avec "reçu" ou "virement"
    // -------------------------------------------------------------

    // Emprunt bancaire reçu / prêt obtenu
    if (/\b(pret|emprunt|credit)\s+bancaire\b|\bobtenu\s+(un\s+)?(pret|emprunt|credit)\b|\b(pret|emprunt)\s+(de\s+\d+|bancaire)/.test(norm) &&
        !/\bremboursement\b/.test(norm) &&
        !/\binterets?\b/.test(norm)) {
      return {
        matched: true,
        type: 'emprunt',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '521',
        compte_credit: '162',
        libelle: `Encaissement emprunt bancaire - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'emprunt-bancaire-recu'
      };
    }

    // Remboursement d'emprunt bancaire
    if (/\bremboursement\s+(du\s+)?(pret|emprunt|credit)\s+bancaire\b|\brembourse\s+(pret|emprunt)\b/.test(norm)) {
      return {
        matched: true,
        type: 'emprunt',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '162',
        compte_credit: '521',
        libelle: `Remboursement emprunt bancaire - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'remboursement-emprunt'
      };
    }

    // Intérêts bancaires et des emprunts
    if (/\b(interets?\s+(pret|emprunt|credit|bancaires?)|interets?\s+(du\s+|de\s+|d\s+)?(pret|emprunt|credit|bancaires?)|agios\s+et\s+interets)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '671',
        compte_credit: '521',
        libelle: `Interets des emprunts - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'charge-interets-emprunt'
      };
    }

    // Apport de capital / investissement personnel
    if (/\b(apport\s+(de\s+|en\s+)?capital|apport\s+personnel|capital\s+social|investissement\s+capital)\b/.test(norm)) {
      return {
        matched: true,
        type: 'capital',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: defaultTreasury,
        compte_credit: '101',
        libelle: `Apport de capital - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'apport-capital'
      };
    }

    // Retrait personnel / Prélèvement de l'exploitant
    if (/\b(retrait\s+personnel|prelevement\s+personnel|retrait\s+exploitant|prelevement\s+(de\s+l\s+|du\s+)?exploitant|prelevement\s+patron)\b/.test(norm)) {
      return {
        matched: true,
        type: 'capital',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '104',
        compte_credit: defaultTreasury,
        libelle: `Prelevement de l exploitant - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'retrait-exploitant'
      };
    }

    // -------------------------------------------------------------
    // RÈGLES DE HAUTE PRIORITÉ : FOURNISSEURS, CLIENTS, TIERS (401, 411, 422)
    // -------------------------------------------------------------

    // Règlement fournisseur
    if (/\b(regle|paiement|reglement)\s+fournisseur\b|\bpaye\s+fournisseur\b/.test(norm)) {
      return {
        matched: true,
        type: 'achat',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '401',
        compte_credit: defaultTreasury,
        libelle: `Reglement fournisseur - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'reglement-fournisseur'
      };
    }

    // Règlements de créance client (dette antérieure, reliquat soldé)
    if (/\b(regle|reglement|paye|recouvrement|solde|solder|verse)\s+(sa\s+|le\s+|son\s+)?(dette|creance|reliquat|facture anterieure)\b|\b(client\s+.*(paye|solde)\s+(sa|son)\s+(dette|reliquat))\b/.test(norm)) {
      return {
        matched: true,
        type: 'reglement_client',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: defaultTreasury,
        compte_credit: '411',
        libelle: `Reglement creance client - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'reglement-creance-client'
      };
    }

    // Avances et acomptes sur salaire (À ÉVALUER AVANT LES SALAIRES 641)
    if (/\b(avance|acompte)\s+(de\s+\d+\s+)?(sur\s+)?(le\s+)?salaire\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '422',
        compte_credit: defaultTreasury,
        libelle: `Avance sur salaire - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'avance-salaire'
      };
    }

    // -------------------------------------------------------------
    // FRAIS BANCAIRES & COMMISSIONS MOBILE MONEY (631)
    // À évaluer AVANT les transferts de trésorerie pour ne pas confondre avec "retrait"
    // -------------------------------------------------------------
    if (/\b(frais\s+(bancaires?|de\s+banque)|frais\s+(de\s+)?(wave|orange money|om|transfert|retrait|tenue de compte)|agios|commissions?\s+bancaires?)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '631',
        compte_credit: '521',
        libelle: `Frais bancaires et commissions - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'charge-frais-bancaires'
      };
    }

    // -------------------------------------------------------------
    // RÈGLES DE TRÉSORERIE INTERNE (Caisse <-> Banque / Mobile Money)
    // -------------------------------------------------------------

    // Retrait banque/wave pour alimenter caisse (SANS mot "frais")
    if (!/\bfrais\b/.test(norm) && (
        /\b(retrait|alimente|alimentation|approvisionnement)\s+(de\s+la\s+banque|du\s+compte|banque|wave|orange money)\s+(pour\s+|vers\s+)?(caisse|especes)?\b/.test(norm) ||
        (/\bretrait\s+(banque|wave)\b/.test(norm) && /\bcaisse\b/.test(norm))
    )) {
      return {
        matched: true,
        type: 'tresorerie',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '571',
        compte_credit: '521',
        libelle: `Alimentation caisse par retrait banque/mobile - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'tresorerie-banque-vers-caisse'
      };
    }

    // Dépôt espèces en banque / versement caisse vers banque ou Wave
    if (/\b(depot|versement)\s+(especes?|caisse)\s+(a\s+la\s+banque|en\s+banque|sur\s+compte|vers\s+banque|sur\s+wave)\b|\bversement\s+banque\b|\bdepot\s+en\s+banque\b/.test(norm)) {
      return {
        matched: true,
        type: 'tresorerie',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '521',
        compte_credit: '571',
        libelle: `Versement especes en banque - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'tresorerie-caisse-vers-banque'
      };
    }

    // Transfert caisse vers Wave / OM
    if (/\b(transfert|recharge)\s+(caisse\s+vers\s+(wave|orange money|om)|vers\s+(wave|orange money))\b/.test(norm)) {
      return {
        matched: true,
        type: 'tresorerie',
        montant,
        devise: 'FCFA',
        moyen: 'virement',
        compte_debit: '521',
        compte_credit: '571',
        libelle: `Transfert caisse vers mobile money - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'tresorerie-caisse-vers-mobile-money'
      };
    }

    // Revenus locatifs reçus (sous-location)
    if (/\b(recu|encaisse|encaissement)\s+(le\s+)?loyer\s+(de\s+la\s+)?sous\s*location\b|\bloyer\s+sous\s*location\s+recu\b/.test(norm)) {
      return {
        matched: true,
        type: 'produit',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: defaultTreasury,
        compte_credit: '754',
        libelle: `Revenus de sous-location - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'produit-sous-location'
      };
    }

    // -------------------------------------------------------------
    // CHARGES OPÉRATIONNELLES SPÉCIFIQUES (Électricité/Woyofal, Eau, Télécoms, Transport)
    // -------------------------------------------------------------

    // Électricité, Eau & Énergie prépayée (WOYOFAL, Senelec, Sen'Eau, SDE)
    if (/\b(woyofal|electricite|senelec|sen eau|sde|facture d eau|facture d electricite|eau du robinet|compteur woyofal)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '6053',
        compte_credit: defaultTreasury,
        libelle: `Electricite et eau (Woyofal/Senelec/SenEau) - ${montant} FCFA`,
        confiance: 0.98,
        source: 'deterministic-rules',
        rule_matched: 'charge-electricite-eau'
      };
    }

    // Carburant : carburant/essence/gasoil/station Total/Shell/Ola
    if (/\b(carburant|essence|gasoil|gazole|station total|station shell|station ola|station elton)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '6051',
        compte_credit: defaultTreasury,
        libelle: `Carburant - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-carburant'
      };
    }

    // Télécommunications : téléphone, pass internet, wifi, fibre, sms
    if (/\b(telephone|recharge|internet|sms|tel|wifi|fibre|box orange|box free|pass internet|forfait internet|forfait|credit d appel)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '626',
        compte_credit: defaultTreasury,
        libelle: `Telecommunications et Internet - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-telecom'
      };
    }

    // -------------------------------------------------------------
    // IMMOBILISATIONS (CLASSE 2)
    // À évaluer AVANT les charges de transport pour ne pas confondre "Achat moto livraison" avec transport
    // -------------------------------------------------------------

    // Matériel de transport (moto, jakarta, djakarta, scooter, tricycle, camionnette, voiture, véhicule)
    const isTransportAsset = /\b(moto|jakarta|djakarta|scooter|tricycle|camionnette|voiture|vehicule)\b/.test(norm) &&
                             /\b(achat|achete|acquisition)\b/.test(norm);
    if (isTransportAsset) {
      const compte_credit = hasCredit ? '401' : defaultTreasury;
      return {
        matched: true,
        type: 'immobilisation',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '245',
        compte_credit,
        libelle: `Acquisition materiel de transport - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'immobilisation-transport'
      };
    }

    // Matériel informatique et mobilier de bureau (ordinateur, smartphone, imprimante, étagères, table, chaises)
    const isOfficeAsset = /\b(ordinateur|laptop|pc|imprimante|smartphone|telephone de service|tablette|mobilier|etagere|etageres|fauteuil|chaises?|table)\b/.test(norm) &&
                          /\b(achat|achete|acquisition)\b/.test(norm);
    if (isOfficeAsset) {
      const compte_credit = hasCredit ? '401' : defaultTreasury;
      return {
        matched: true,
        type: 'immobilisation',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '244',
        compte_credit,
        libelle: `Acquisition materiel et mobilier - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'immobilisation-bureau'
      };
    }

    // Matériel et outillage (machine à coudre, groupe électrogène, congélateur, réfrigérateur, four)
    const isToolsAsset = /\b(machine a coudre|groupe electrogene|congelateur|refrigerateur|frigo|four industriel|balance electronique|outillage)\b/.test(norm) &&
                         /\b(achat|achete|acquisition)\b/.test(norm);
    if (isToolsAsset) {
      const compte_credit = hasCredit ? '401' : defaultTreasury;
      return {
        matched: true,
        type: 'immobilisation',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '241',
        compte_credit,
        libelle: `Acquisition materiel et outillage - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'immobilisation-outillage'
      };
    }

    // Transports, livraisons, Tiak-tiak, taxi, péage
    if (/\b(transport|transports|livraison|livraisons|tiak\s*tiak|yango|heetch|taxi|peage|car rapide|coursier|courses? taxi)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '624',
        compte_credit: defaultTreasury,
        libelle: `Transports et livraisons - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-transport'
      };
    }

    // Restauration d'équipe, repas, pause café, thé/ataya, pourboire & aumône (À ÉVALUER AVANT LES SALAIRES 641)
    if (/\b(repas|dejeuner|restauration|pause cafe|the|ataya|nourriture|repas de midi|pourboire|aumone|sarax|don)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '628',
        compte_credit: defaultTreasury,
        libelle: `Charges diverses et restauration - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-repas-restauration'
      };
    }

    // Entretien et réparations : réparation/entretien/vidange/mécanicien
    if (/\b(reparation|reparations|entretien|depannage|electricien|plombier|mecanicien|vidange|revision moto|revision vehicule|clim|climatiseur)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '615',
        compte_credit: defaultTreasury,
        libelle: `Entretien et reparations - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-entretien'
      };
    }

    // Gardiennage, sécurité et nettoyage locaux
    if (/\b(gardiennage|gardien|vigile|securite|nettoyage|femme de menage|entretien locaux|balai|produits d entretien)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '628',
        compte_credit: defaultTreasury,
        libelle: `Gardiennage, securite et nettoyage - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-gardiennage'
      };
    }

    // Publicité, marketing, flyers, enseignes, sponsoring
    if (/\b(publicite|pub|facebook\s+ads|sponsorisation|sponsorise|flyers|affiches|enseigne\s+publicitaire|marketing|promo)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '627',
        compte_credit: defaultTreasury,
        libelle: `Publicite et relations publiques - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-publicite'
      };
    }

    // Loyers : loyer/location -> 613
    if (/\b(loyer|loyers|location\s+(du\s+)?(local|magasin|boutique))\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '613',
        compte_credit: defaultTreasury,
        libelle: `Loyers - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-loyer'
      };
    }

    // Salaires et rémunérations du personnel -> 641
    if (/\b(salaire|salaires|paie|employe|employes|ouvrier|ouvriers|personnel)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '641',
        compte_credit: defaultTreasury,
        libelle: `Salaires - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-salaire'
      };
    }

    // Frais bancaires et Mobile Money
    if (/\b(frais\s+(bancaires?|de\s+banque)|frais\s+(de\s+)?(wave|orange money|om|transfert|retrait|tenue de compte)|agios|commissions?\s+bancaires?)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '631',
        compte_credit: defaultTreasury,
        libelle: `Frais bancaires et commissions - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-frais-bancaires'
      };
    }

    // Honoraires et rémunérations d'intermédiaires
    if (/\b(honoraires?|avocat|comptable|expert comptable|notaire|juriste|consultant|courtier)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '622',
        compte_credit: defaultTreasury,
        libelle: `Honoraires et remunerations intermediaires - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-honoraires'
      };
    }

    // Primes d'assurances
    if (/\b(assurance|assurances|prime d assurance)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '625',
        compte_credit: defaultTreasury,
        libelle: `Primes d assurances - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-assurance'
      };
    }

    // Impôts, taxes directes et patentes
    if (/\b(patente|taxe\s+municipale|taxe\s+de\s+voirie|taxes\s+mairie|vignette|impot\s+synthetique|impots?|mairie)\b/.test(norm)) {
      return {
        matched: true,
        type: 'charge',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '646',
        compte_credit: defaultTreasury,
        libelle: `Impots et taxes directs, patente - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'charge-impots-taxes'
      };
    }

    // -------------------------------------------------------------
    // VENTES & PRODUITS (CLASSE 7)
    // -------------------------------------------------------------
    const isVente = /\b(vendu|vente|ventes|encaisse|encaissement|recu|recette|recettes|rentre|rentree|chiffre d affaires?|ca du jour|ca de|acompte client)\b/.test(norm);
    if (isVente) {
      // Déterminer le compte de produit : 706 si prestation/couture/réparation/service, sinon 701
      const isPrestation = /\b(prestation|prestations|couture|reparation|service|services|coiffure|consultation|boubou)\b/.test(norm);
      const compte_credit = isPrestation ? '706' : '701';
      const libelleType = isPrestation ? 'Prestations de services' : 'Vente de marchandises';

      // Déterminer le compte de débit : 411 si crédit, sinon trésorerie
      const compte_debit = hasCredit ? '411' : defaultTreasury;

      return {
        matched: true,
        type: 'vente',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit,
        compte_credit,
        libelle: `${libelleType} - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: isPrestation ? 'vente-prestations' : 'vente-marchandises'
      };
    }

    // -------------------------------------------------------------
    // ACHATS DE MARCHANDISES & FOURNITURES (CLASSE 6)
    // -------------------------------------------------------------

    // Fournitures de bureau consommables
    const hasAchatWord = /\b(achat|achete|achats)\b/.test(norm);
    const hasFournituresWord = /\b(papier|stylo|stylos|fourniture|fournitures|bureau|cahier|cahiers|encre|classeur|classeurs)\b/.test(norm);
    if (hasAchatWord && hasFournituresWord) {
      const compte_credit = hasCredit ? '401' : defaultTreasury;
      return {
        matched: true,
        type: 'achat',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '604',
        compte_credit,
        libelle: `Achat de fournitures - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'achat-fournitures'
      };
    }

    // Achat de marchandises pour revente (stock, réapprovisionnement, marché)
    const isAchatMarchandises = /\b(achat|achete|achats|stock|approvisionnement|approvisionnements|reapprovisionnement)\b/.test(norm);
    if (isAchatMarchandises) {
      const compte_credit = hasCredit ? '401' : defaultTreasury;
      return {
        matched: true,
        type: 'achat',
        montant,
        devise: 'FCFA',
        moyen,
        compte_debit: '601',
        compte_credit,
        libelle: `Achat de marchandises - ${montant} FCFA`,
        confiance,
        source: 'deterministic-rules',
        rule_matched: 'achat-marchandises'
      };
    }

    // Si aucune règle n'a correspondu
    return { matched: false };
  }
}
