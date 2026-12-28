/* Seu Gelato — cálculos de formulação (JavaScript puro, sem dependências). */
(function (root) {
  'use strict';

  const DATA = root.GELATO_DATA || (typeof require === 'function' ? require('./data.js') : null);
  if (!DATA) throw new Error('GELATO_DATA não carregado.');

  const PRIMARY = {
    gelato: ['sugar', 'fat', 'solids', 'pac', 'pod'],
    sorbet: ['sugar', 'solids', 'pac', 'pod']
  };
  const LABELS = {
    sugar: 'Açúcares', fat: 'Gordura', solids: 'Sólidos totais', water: 'Água', protein: 'Proteína', kcal: 'Energia', pac: 'PAC', pod: 'POD'
  };
  const BUILTIN_BY_ID = Object.create(null);
  DATA.ingredients.forEach((i) => { BUILTIN_BY_ID[i.id] = i; });

  function toNumber(value, fallback = 0) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
    if (value === null || value === undefined) return fallback;
    const s = String(value).trim().replace(/\s/g, '').replace(',', '.');
    if (!s) return fallback;
    const n = Number(s);
    return Number.isFinite(n) ? n : fallback;
  }

  function round(n, decimals = 2) {
    const m = Math.pow(10, decimals);
    return Math.round((Number(n) + Number.EPSILON) * m) / m;
  }

  // Escala as massas e arredonda cada linha; o método do maior resto distribui
  // as unidades que faltam sem alterar a soma final. A partir de 500 g usa
  // gramas inteiras; em lotes menores usa uma casa decimal para preservar
  // ingredientes pequenos como sal, goma e estabilizantes.
  function massRoundingDecimals(target) {
    return toNumber(target) >= 500 ? 0 : 1;
  }

  function scaleMassValues(values, target) {
    const safe = (values || []).map((v) => Math.max(0, toNumber(v)));
    const total = safe.reduce((sum, v) => sum + v, 0);
    const wanted = Math.max(0, toNumber(target));
    if (total <= 0 || wanted <= 0) return safe.map(() => 0);
    const decimals = massRoundingDecimals(wanted);
    const unit = Math.pow(10, decimals);
    const scaled = safe.map((v) => v * (wanted / total) * unit);
    const units = scaled.map((v) => Math.floor(v + 1e-9));
    // Ingredientes positivos nunca viram zero: em 500 g, por exemplo, 1 g de sal
    // pode arredondar para 0, então reservamos pelo menos uma unidade (1 g ou 0,1 g).
    const forcedMin = new Set();
    safe.forEach((v, i) => { if (v > 0 && units[i] === 0) { units[i] = 1; forcedMin.add(i); } });
    const desiredUnits = Math.round(wanted * unit);
    let remaining = desiredUnits - units.reduce((sum, v) => sum + v, 0);
    if (remaining > 0) {
      // Quem já recebeu a unidade mínima não recebe outra antes dos demais.
      const candidates = scaled.map((v, i) => ({ i, fraction: Math.round((v - Math.floor(v + 1e-9)) * 1e9) / 1e9, raw: v }))
        .filter((x) => safe[x.i] > 0)
        .sort((a, b) => b.fraction - a.fraction || b.raw - a.raw || a.i - b.i);
      const order = candidates.filter((x) => !forcedMin.has(x.i)).concat(candidates.filter((x) => forcedMin.has(x.i)));
      for (let k = 0; k < remaining && order.length; k++) units[order[k % order.length].i] += 1;
    } else if (remaining < 0) {
      // As unidades reservadas para traços tiram o necessário das linhas com
      // unidade sobrando, começando pelas que perderam a menor fração no arredondamento.
      const order = scaled.map((v, i) => ({ i, fraction: Math.round((v - Math.floor(v + 1e-9)) * 1e9) / 1e9, raw: v }))
        .filter((x) => units[x.i] > 1)
        .sort((a, b) => a.fraction - b.fraction || b.raw - a.raw || a.i - b.i);
      while (remaining < 0) {
        let changed = false;
        for (const x of order) {
          if (remaining >= 0) break;
          if (units[x.i] > 1) { units[x.i] -= 1; remaining += 1; changed = true; }
        }
        if (!changed) break;
      }
    }
    return units.map((v) => round(v / unit, decimals));
  }

  function library(customIngredients) {
    const map = Object.create(null);
    DATA.ingredients.forEach((i) => { map[i.id] = i; });
    (customIngredients || []).forEach((i) => { map[i.id] = i; });
    return map;
  }

  function ingredientsForMode(mode, customIngredients) {
    // Um ajuste de ingrediente da biblioteca usa o mesmo id do original e o substitui,
    // sem duplicar o cartão na lista de ingredientes.
    const map = new Map();
    DATA.ingredients.forEach((i) => map.set(i.id, i));
    (customIngredients || []).forEach((i) => map.set(i.id, i));
    return Array.from(map.values()).filter((i) => !i.scope || i.scope === 'both' || i.scope === mode);
  }

  function isCustomIngredient(ing) {
    return !!ing && (ing.custom === true || ing.source === 'custom');
  }

  function computeCoefficients(profileKey, sugarG, carbsG) {
    const f = DATA.profiles[profileKey] || DATA.profiles.nenhum;
    const s = Math.max(0, toNumber(sugarG)) / 100;
    const c = Math.max(0, toNumber(carbsG)) / 100;
    let pac = 0, pod = 0;
    switch (f.base) {
      case 'sugar': pac = s * f.pac; pod = s * f.pod; break;
      case 'carbs': pac = c * f.pac; pod = c * f.pod; break;
      case 'carbs_total': pac = (s + c) * f.pac; pod = (s + c) * f.pod; break;
      case 'mixed': pac = s * 100 + c * 100; pod = s * 100 + c * 16; break;
      default: pac = 0; pod = 0;
    }
    return { pac: round(pac, 5), pod: round(pod, 5) };
  }

  function makeCustomIngredient(input) {
    const name = String(input.name || '').trim().replace(/\s+/g, ' ');
    const sugar = Math.max(0, toNumber(input.sugar));
    const carbs = Math.max(0, toNumber(input.carbs));
    const fat = Math.max(0, toNumber(input.fat));
    const protein = Math.max(0, toNumber(input.protein));
    const other = Math.max(0, toNumber(input.other));
    const total = sugar + carbs + fat + protein + other;
    const profile = DATA.profiles[input.profile] ? input.profile : 'nenhum';
    const coef = computeCoefficients(profile, sugar, carbs);
    const id = input.id || ('custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7));
    return {
      id, name, category: String(input.category || 'Outros'), sugar: round(sugar, 4), carbs: round(carbs, 4),
      fat: round(fat, 4), protein: round(protein, 4), other: round(other, 4), water: round(Math.max(0, 100 - total), 4),
      pac: coef.pac, pod: coef.pod, profile, scope: 'both', source: 'custom', custom: true
    };
  }

  function waterOf(ing) {
    return Math.max(0, 100 - ((ing.sugar || 0) + (ing.carbs || 0) + (ing.fat || 0) + (ing.protein || 0) + (ing.other || 0)));
  }

  // Fórmula de Atwater (4-4-9): carboidratos totais e proteína × 4, gordura × 9.
  function energyPer100g(ing) {
    return ((ing.sugar || 0) + (ing.carbs || 0)) * 4 + (ing.protein || 0) * 4 + (ing.fat || 0) * 9;
  }

  function emptyResult(mode) {
    const targets = DATA.targets[mode];
    const checks = {};
    ['sugar', 'fat', 'solids', 'water', 'protein', 'kcal', 'pac', 'pod'].forEach((key) => {
      checks[key] = { status: targets[key] ? 'low' : 'neutral', range: targets[key] || null, label: statusLabel(targets[key] ? 'low' : 'neutral') };
    });
    return {
      mode, total: 0, totals: { sugar: 0, carbs: 0, fat: 0, protein: 0, other: 0, solids: 0, water: 0, kcal: 0 },
      pct: { sugar: 0, carbs: 0, fat: 0, protein: 0, other: 0, solids: 0, water: 0, kcal: 0, pac: 0, pod: 0 },
      details: [], checks, missing: [], suggestions: [], okCount: 0, targetCount: PRIMARY[mode].length,
      balanced: false, empty: true
    };
  }

  function statusLabel(status) {
    return { ok: 'Na meta', low: 'Abaixo da meta', high: 'Acima da meta', neutral: 'Informativo' }[status] || 'Informativo';
  }

  function statusFor(value, range) {
    if (!range) return 'neutral';
    if (value < range[0]) return 'low';
    if (value > range[1]) return 'high';
    return 'ok';
  }

  function calculate(mode, rows, customIngredients) {
    const base = emptyResult(mode);
    if (mode !== 'sorbet') mode = 'gelato';
    base.mode = mode;
    const map = library(customIngredients);
    const validRows = (rows || []).map((r) => ({ ingredientId: r.ingredientId, grams: Math.max(0, toNumber(r.grams)) })).filter((r) => r.grams > 0);
    const total = validRows.reduce((s, r) => s + r.grams, 0);
    if (total <= 0) return base;

    const totals = { sugar: 0, carbs: 0, fat: 0, protein: 0, other: 0, solids: 0, water: 0, kcal: 0 };
    let weightedPac = 0, weightedPod = 0;
    const missing = [];
    const details = [];
    validRows.forEach((row) => {
      const ing = map[row.ingredientId];
      if (!ing) { missing.push(row.ingredientId); return; }
      const f = row.grams / 100;
      const s = (ing.sugar || 0) * f, c = (ing.carbs || 0) * f, fat = (ing.fat || 0) * f;
      const pro = (ing.protein || 0) * f, oth = (ing.other || 0) * f, wat = waterOf(ing) * f;
      totals.sugar += s; totals.carbs += c; totals.fat += fat; totals.protein += pro; totals.other += oth; totals.water += wat;
      const kcal = energyPer100g(ing) * f;
      totals.kcal += kcal;
      weightedPac += row.grams * (ing.pac || 0);
      weightedPod += row.grams * (ing.pod || 0);
      details.push({
        id: ing.id, name: ing.name, category: ing.category, custom: isCustomIngredient(ing), grams: row.grams,
        share: row.grams / total * 100, sugar: s, carbs: c, fat: fat, protein: pro, other: oth, water: wat,
        solids: s + c + fat + pro + oth, pac: row.grams * (ing.pac || 0) / total * 10, pod: row.grams * (ing.pod || 0) / total * 10,
        kcal: kcal, kcalPer100g: energyPer100g(ing), profile: ing.profile || 'nenhum'
      });
    });
    if (details.length === 0) { base.missing = missing; return base; }
    totals.solids = totals.sugar + totals.carbs + totals.fat + totals.protein + totals.other;
    // small floating leftovers are assigned to water so the five fractions always total the mix
    totals.water = total - totals.solids;
    const pct = {};
    ['sugar', 'carbs', 'fat', 'protein', 'other', 'solids', 'water'].forEach((k) => { pct[k] = totals[k] / total * 100; });
    pct.kcal = totals.kcal / total * 100;
    pct.pac = weightedPac / total * 10;
    pct.pod = weightedPod / total * 10;

    const targets = DATA.targets[mode];
    const checks = {};
    ['sugar', 'fat', 'solids', 'water', 'protein', 'kcal', 'pac', 'pod'].forEach((key) => {
      const range = targets[key] || null;
      const value = pct[key];
      const status = statusFor(value, range);
      const info = { status, range, label: statusLabel(status), value };
      if (range) {
        if (status === 'low') info.gap = range[0] - value;
        else if (status === 'high') info.gap = value - range[1];
        else info.gap = 0;
      }
      checks[key] = info;
    });
    // Para sorbet, água é o complemento dos sólidos: derivamos a faixa de água da meta de sólidos.
    if (mode === 'sorbet' && !targets.water) {
      const range = [100 - targets.solids[1], 100 - targets.solids[0]];
      checks.water = { status: statusFor(pct.water, range), range, label: '', value: pct.water, gap: 0 };
      checks.water.label = statusLabel(checks.water.status);
      if (checks.water.status === 'low') checks.water.gap = range[0] - pct.water;
      if (checks.water.status === 'high') checks.water.gap = pct.water - range[1];
    }
    const primary = PRIMARY[mode];
    const okCount = primary.filter((k) => checks[k].status === 'ok').length;
    const suggestions = buildSuggestions(mode, pct, checks, targets);

    return {
      mode, total, totals, pct, details, checks, missing, suggestions,
      okCount, targetCount: primary.length, balanced: okCount === primary.length, empty: false,
      score: Math.round(okCount / primary.length * 100)
    };
  }

  function buildSuggestions(mode, pct, checks, targets) {
    const out = [];
    const s = mode === 'sorbet';
    const value = (k, d = 1) => pct[k].toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
    const add = (key, title, text) => out.push({ key, status: checks[key].status, title, text });

    if (checks.sugar.status === 'low') add('sugar', 'Açúcares abaixo da meta', `Há ${value('sugar')}% de açúcares; a faixa é ${targets.sugar[0]}–${targets.sugar[1]}%. Adicione açúcar ou deixe a mistura mais concentrada. Cada 10 g de sacarose em 1 kg somam cerca de 1 ponto percentual — depois recalcule PAC e POD.`);
    if (checks.sugar.status === 'high') add('sugar', 'Açúcares acima da meta', `Há ${value('sugar')}% de açúcares; a faixa é ${targets.sugar[0]}–${targets.sugar[1]}%. Reduza a quantidade de açúcar ou aumente a proporção de ingredientes com pouco açúcar (água${s ? ', polpa' : ', leite'} ou base magra).`);

    if (checks.fat && checks.fat.status === 'low') add('fat', 'Gordura abaixo da meta', `A gordura está em ${value('fat')}% (meta ${targets.fat[0]}–${targets.fat[1]}%). Para mais cremosidade, aumente creme de leite, leite integral, leite em pó integral ou outra fonte de gordura e reduza proporcionalmente os líquidos magros.`);
    if (checks.fat && checks.fat.status === 'high') add('fat', 'Gordura acima da meta', `A gordura está em ${value('fat')}% (meta ${targets.fat[0]}–${targets.fat[1]}%). Reduza creme, manteiga de cacau ou pastas gordurosas; substituir parte do creme por leite integral ajuda a manter o corpo sem excesso de gordura.`);

    if (checks.solids.status === 'low') {
      add('solids', 'Sólidos totais abaixo da meta', s
        ? `Os sólidos estão em ${value('solids')}% (meta ${targets.solids[0]}–${targets.solids[1]}%). Aumente sólidos com inulina, maltodextrina ou polidextrose e/ou reduza a água. Como referência prática, use inulina até 50 g/kg e polidextrose em 2–4%.`
        : `Os sólidos estão em ${value('solids')}% (meta ${targets.solids[0]}–${targets.solids[1]}%). Aumente a proporção de leite em pó, creme ou fibras como inulina/maltodextrina, ou reduza a água/líquidos.`);
    }
    if (checks.solids.status === 'high') {
      add('solids', 'Sólidos totais acima da meta', `Os sólidos estão em ${value('solids')}% (meta ${targets.solids[0]}–${targets.solids[1]}%). Aumente a fração de água ou de ingredientes líquidos, ou reduza leite em pó, açúcar, maltodextrina e outras fontes de sólidos.`);
    }

    if (checks.pac.status === 'low') add('pac', 'PAC baixo: tende a ficar mais firme', `PAC ${value('pac', 0)} (meta ${targets.pac[0]}–${targets.pac[1]}). Para amolecer sem adoçar demais, substitua parte da sacarose por dextrose (PAC 190, POD 70) ou use um pouco de açúcar invertido. Leite em pó desnatado também contribui via lactose. Recalcule após cada troca.`);
    if (checks.pac.status === 'high') add('pac', 'PAC alto: tende a ficar mais mole', `PAC ${value('pac', 0)} (meta ${targets.pac[0]}–${targets.pac[1]}). O gelato pode derreter rápido demais. Reduza dextrose, frutose, glicose em pó ou açúcar invertido e aumente a participação de sacarose ou de sólidos que não deprimem tanto o ponto de congelamento.`);

    if (checks.pod.status === 'low') add('pod', 'POD baixo: pode faltar doçura', `POD ${value('pod', 0)} (meta ${targets.pod[0]}–${targets.pod[1]}). Aumente a sacarose ou use um pouco de frutose/açúcar invertido, que são mais doces. Acompanhe o PAC e os açúcares totais para não desequilibrar o resto.`);
    if (checks.pod.status === 'high') add('pod', 'POD alto: pode ficar enjoativo', `POD ${value('pod', 0)} (meta ${targets.pod[0]}–${targets.pod[1]}). Reduza frutose, açúcar invertido ou sacarose e prefira dextrose, glicose em pó ou maltodextrina em parte da formulação — elas adoçam menos.`);
    return out;
  }

  /* Retorna um resumo em texto para copiar/exportar. */
  function formatSummary(result) {
    if (!result || result.empty) return 'Receita sem ingredientes.';
    const n = (v, d = 1) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
    return [
      `Massa total: ${n(result.total, 0)} g`,
      `Sólidos totais: ${n(result.pct.solids)}%`,
      `Açúcares: ${n(result.pct.sugar)}%`,
      `Gordura: ${n(result.pct.fat)}%`,
      `Proteína: ${n(result.pct.protein)}%`,
      `Água: ${n(result.pct.water)}%`,
      `Energia: ${n(result.pct.kcal, 0)} kcal/100 g`,
      `PAC: ${n(result.pct.pac, 0)}`,
      `POD: ${n(result.pct.pod, 0)}`
    ].join(' · ');
  }

  const api = { DATA, toNumber, round, massRoundingDecimals, scaleMassValues, library, ingredientsForMode, isCustomIngredient, computeCoefficients, makeCustomIngredient, waterOf, energyPer100g, calculate, formatSummary, PRIMARY, LABELS };
  root.GelatoLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
