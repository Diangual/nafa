function parseFrenchNumberWords(text) {
  const units = {
    'zero': 0, 'un': 1, 'une': 1, 'deux': 2, 'trois': 3, 'quatre': 4, 'cinq': 5,
    'six': 6, 'sept': 7, 'huit': 8, 'neuf': 9, 'dix': 10, 'onze': 11, 'douze': 12,
    'treize': 13, 'quatorze': 14, 'quinze': 15, 'seize': 16, 'dix sept': 17, 'dix huit': 18, 'dix neuf': 19,
    'vingt': 20, 'trente': 30, 'quarante': 40, 'cinquante': 50, 'soixante': 60,
    'soixante dix': 70, 'quatre vingt': 80, 'quatre vingt dix': 90
  };

  // Convert phrases like "50 mille", "2 millions", "cinquante mille", "cent mille"
  let s = text.toLowerCase();
  
  // Handle digit + mille/million: "50 mille", "2 millions", "1.5 million"
  s = s.replace(/(\d+(?:[.,]\d+)?)\s*(?:mille|k)\b/gi, (m, g1) => {
    return String(Math.round(parseFloat(g1.replace(',', '.')) * 1000));
  });

  s = s.replace(/(\d+(?:[.,]\d+)?)\s*(?:millions?|m)\b/gi, (m, g1) => {
    return String(Math.round(parseFloat(g1.replace(',', '.')) * 1000000));
  });

  // Handle words: "cent mille" -> 100000, "cinquante mille" -> 50000, "deux cent mille" -> 200000
  const wordNumbers = [
    { regex: /\bdeux\s+cent\s+mille\b/gi, val: 200000 },
    { regex: /\btrois\s+cent\s+mille\b/gi, val: 300000 },
    { regex: /\bquatre\s+cent\s+mille\b/gi, val: 400000 },
    { regex: /\bcinq\s+cent\s+mille\b/gi, val: 500000 },
    { regex: /\bcent\s+cinquante\s+mille\b/gi, val: 150000 },
    { regex: /\bcent\s+mille\b/gi, val: 100000 },
    { regex: /\bquatre\s+vingt\s+dix\s+mille\b/gi, val: 90000 },
    { regex: /\bquatre\s+vingt\s+mille\b/gi, val: 80000 },
    { regex: /\bsoixante\s+dix\s+mille\b/gi, val: 70000 },
    { regex: /\bsoixante\s+mille\b/gi, val: 60000 },
    { regex: /\bcinquante\s+mille\b/gi, val: 50000 },
    { regex: /\bquarante\s+mille\b/gi, val: 40000 },
    { regex: /\btrente\s+mille\b/gi, val: 30000 },
    { regex: /\bvingt\s+cinq\s+mille\b/gi, val: 25000 },
    { regex: /\bvingt\s+mille\b/gi, val: 20000 },
    { regex: /\bquinze\s+mille\b/gi, val: 15000 },
    { regex: /\bdix\s+mille\b/gi, val: 10000 },
    { regex: /\bcinq\s+mille\b/gi, val: 5000 },
    { regex: /\bmille\b/gi, val: 1000 },
    { regex: /\bun\s+million\b/gi, val: 1000000 },
    { regex: /\bdeux\s+millions\b/gi, val: 2000000 },
    { regex: /\btrois\s+millions\b/gi, val: 3000000 },
    { regex: /\bcinq\s+millions\b/gi, val: 5000000 }
  ];

  for (const wn of wordNumbers) {
    s = s.replace(wn.regex, String(wn.val));
  }

  return s;
}

console.log("50 mille ->", parseFrenchNumberWords("Vente pagnes cinquante mille cash"));
console.log("cent mille ->", parseFrenchNumberWords("Acheté cent mille de stock de riz"));
console.log("2 millions ->", parseFrenchNumberWords("prêt de 2 millions"));
