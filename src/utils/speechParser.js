// Parser de voz en español para extraer monto y concepto

const UNITS = {
  'un':1,'uno':1,'una':1,'dos':2,'tres':3,'cuatro':4,'cinco':5,
  'seis':6,'siete':7,'ocho':8,'nueve':9,
  'diez':10,'once':11,'doce':12,'trece':13,'catorce':14,'quince':15,
  'dieciseis':16,'dieciséis':16,'diecisiete':17,'dieciocho':18,'diecinueve':19,
  'veinte':20,'veintiuno':21,'veintidos':22,'veintidós':22,'veintitres':23,
  'veintitrés':23,'veinticuatro':24,'veinticinco':25,'veintiseis':26,
  'veintiséis':26,'veintisiete':27,'veintiocho':28,'veintinueve':29,
  'treinta':30,'cuarenta':40,'cincuenta':50,'sesenta':60,
  'setenta':70,'ochenta':80,'noventa':90,
  'cien':100,'ciento':100,
  'doscientos':200,'doscientas':200,'trescientos':300,'trescientas':300,
  'cuatrocientos':400,'cuatrocientas':400,'quinientos':500,'quinientas':500,
  'seiscientos':600,'seiscientas':600,'setecientos':700,'setecientas':700,
  'ochocientos':800,'ochocientas':800,'novecientos':900,'novecientas':900,
  'mil':1000,'millon':1000000,'millón':1000000,'millones':1000000,
};

// "18.000" → 18000 | "1.500.000" → 1500000 | "18.5" → 18.5
function parseNumericToken(raw) {
  // Separador de miles: dígitos seguidos de grupos de exactamente 3 dígitos con . o ,
  if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) {
    return parseFloat(raw.replace(/[.,]/g, ''));
  }
  // Decimal normal: reemplazar coma por punto
  return parseFloat(raw.replace(',', '.'));
}

function normalize(str) {
  return str.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[.,]/g, '');
}

function parseSpanishNumber(words) {
  let total = 0;
  let current = 0;

  for (const raw of words) {
    const w = normalize(raw);

    // Número con dígitos — detectar separador de miles vs decimal
    // "18.000" / "18,000" → 18000 (separador de miles: 3 dígitos exactos después)
    // "18.5"  / "18,5"   → 18.5  (decimal: distinto de 3 dígitos)
    const digit = parseNumericToken(raw);
    if (!isNaN(digit) && digit > 0) {
      current += digit;
      continue;
    }

    const val = UNITS[w];
    if (val === undefined) continue;

    if (val === 1000) {
      total += (current || 1) * 1000;
      current = 0;
    } else if (val >= 1000000) {
      total += (current || 1) * val;
      current = 0;
    } else {
      current += val;
    }
  }

  return total + current;
}

function matchConcept(words, concepts, subconcepts) {
  const text = words.map(normalize).join(' ');

  // Intentar match en subcategorías primero (más específico)
  let bestSub = null, bestSubScore = 0;
  for (const s of subconcepts) {
    const sName = normalize(s.nombre);
    const sWords = sName.split(' ').filter(w => w.length >= 3);
    for (const sw of sWords) {
      if (text.includes(sw)) {
        const score = sw.length;
        if (score > bestSubScore) { bestSubScore = score; bestSub = s; }
      }
    }
  }

  // Match en conceptos
  let bestCon = null, bestConScore = 0;
  for (const c of concepts) {
    const cName = normalize(c.nombre);
    if (text.includes(cName)) return { concept: c, subconcept: bestSub?.codconcepto === c.codconcepto ? bestSub : null };

    const cWords = cName.split(' ').filter(w => w.length >= 3);
    for (const cw of cWords) {
      if (text.includes(cw)) {
        const score = cw.length;
        if (score > bestConScore) { bestConScore = score; bestCon = c; }
      }
    }
  }

  // Si encontramos subconcepto, resolver el concepto padre
  if (bestSub) {
    const parentConcept = concepts.find(c => c.codconcepto === bestSub.codconcepto);
    if (parentConcept) return { concept: parentConcept, subconcept: bestSub };
  }

  return { concept: bestCon, subconcept: null };
}

export function parseVoiceInput(transcript, concepts, subconcepts) {
  const words = transcript.trim().split(/\s+/);

  // Separar palabras numéricas de textuales
  const numberWords = [];
  const textWords   = [];

  let inNumber = true; // al principio puede venir el número

  for (const w of words) {
    const n = normalize(w);
    const isNum = UNITS[n] !== undefined || !isNaN(parseFloat(w.replace(/\./g, '').replace(',', '.')));
    if (isNum) {
      numberWords.push(w);
    } else {
      inNumber = false;
      textWords.push(w);
    }
  }

  // Si no hay palabras numéricas al principio, buscar en toda la cadena
  if (numberWords.length === 0) {
    for (const w of words) {
      const n = normalize(w);
      if (UNITS[n] !== undefined || !isNaN(parseFloat(w.replace(/\./g, '').replace(',', '.')))) {
        numberWords.push(w);
      } else {
        textWords.push(w);
      }
    }
  }

  const amount = parseSpanishNumber(numberWords.length ? numberWords : words);
  const { concept, subconcept } = matchConcept(
    textWords.length ? textWords : words,
    concepts,
    subconcepts
  );

  return { amount: amount > 0 ? amount : null, concept, subconcept };
}
