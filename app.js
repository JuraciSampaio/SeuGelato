/* Seu Gelato — interface, persistência local e interações. */
(function () {
  'use strict';

  const DATA = window.GELATO_DATA;
  const Logic = window.GelatoLogic;
  const STORAGE_KEY = 'gelatoLab.state.v1';
  const TABS = ['inicio', 'gelato', 'sorbet', 'receitas', 'explicacao', 'dicas'];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------- utilidades ------------------------------- */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function norm(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  function fmt(value, decimals = 1) {
    return Number(value).toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }
  function fmtFlex(value, max = 1) {
    return Number(value).toLocaleString('pt-BR', { maximumFractionDigits: max });
  }
  function fmtInput(value) {
    return String(Logic.round(Number(value) || 0, 2));
  }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }
  function isPctKey(key) { return ['sugar', 'fat', 'solids', 'water', 'protein', 'carbs', 'other'].includes(key); }
  function rangeText(key, range) { return `${fmt(range[0], range[0] % 1 ? 1 : 0)}–${fmt(range[1], range[1] % 1 ? 1 : 0)}${isPctKey(key) ? '%' : ''}`; }
  function pctText(value) { return `${fmt(value, 1)}%`; }
  function valueText(key, value) { return key === 'pac' || key === 'pod' ? fmt(value, 0) : pctText(value); }
  function valueNumberText(key, value) { return key === 'pac' || key === 'pod' ? fmt(value, 1) : pctText(value); }

  function toast(message, kind = 'success') {
    const region = $('#toastRegion');
    // no máximo duas mensagens simultâneas, para não cobrir o painel em ações muito rápidas
    while (region.children.length >= 2) region.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 240);
    }, 2800);
  }

  /* --------------------------- estado e persistência -------------------------- */
  function getModel(id) { return DATA.modelos.find((m) => m.id === id) || null; }
  function sanitizeHiddenModels(list) {
    if (!Array.isArray(list)) return [];
    const valid = new Set(DATA.modelos.map((m) => m.id));
    return Array.from(new Set(list.filter((id) => typeof id === 'string' && valid.has(id))));
  }
  function freshDraft(mode) {
    return { name: mode === 'gelato' ? 'Novo gelato' : 'Novo sorbet', notes: '', rows: [], source: null, sourceId: null };
  }
  function draftFromModel(mode) {
    const id = mode === 'gelato' ? 'modelo-fiordilatte' : 'modelo-sorbet-ajustado-sorbet-de-morango-equilibrado';
    const m = getModel(id) || DATA.modelos.find((x) => x.type === mode);
    if (!m) return freshDraft(mode);
    return { name: m.name, notes: m.notes || '', rows: clone(m.rows), source: 'model', sourceId: m.id };
  }
  function defaultState() {
    return {
      version: 1,
      customIngredients: [],
      recipes: [],
      hiddenModels: [],
      drafts: { gelato: draftFromModel('gelato'), sorbet: draftFromModel('sorbet') },
      activeTab: 'inicio'
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      const s = defaultState();
      s.customIngredients = Array.isArray(parsed.customIngredients) ? parsed.customIngredients.filter(validCustom) : [];
      s.recipes = Array.isArray(parsed.recipes) ? parsed.recipes.filter(validRecipe).map(normalizeRecipe) : [];
      s.hiddenModels = sanitizeHiddenModels(parsed.hiddenModels);
      if (parsed.drafts && typeof parsed.drafts === 'object') {
        ['gelato', 'sorbet'].forEach((mode) => {
          const d = parsed.drafts[mode];
          if (!d || typeof d !== 'object') return;
          s.drafts[mode] = normalizeDraft(mode, d, s);
        });
      }
      ['gelato', 'sorbet'].forEach((mode) => {
        const d = s.drafts[mode];
        if (d.source === 'model' && (s.hiddenModels.includes(d.sourceId) || !DATA.modelos.some((m) => m.id === d.sourceId))) {
          d.source = null; d.sourceId = null;
        }
      });
      if (TABS.includes(parsed.activeTab)) s.activeTab = parsed.activeTab;
      return s;
    } catch (err) {
      return defaultState();
    }
  }
  function validCustom(c) {
    return c && typeof c === 'object' && typeof c.id === 'string' && typeof c.name === 'string' && c.name.trim().length > 0;
  }
  function validRecipe(r) {
    return r && typeof r === 'object' && typeof r.id === 'string' && typeof r.type === 'string' && (r.type === 'gelato' || r.type === 'sorbet') && Array.isArray(r.rows);
  }
  function normalizeRecipe(r) {
    return {
      id: r.id, name: String(r.name || 'Receita sem nome').slice(0, 80), type: r.type === 'sorbet' ? 'sorbet' : 'gelato',
      notes: String(r.notes || '').slice(0, 500), rows: sanitizeRows(r.rows), createdAt: r.createdAt || new Date().toISOString(),
      updatedAt: r.updatedAt || r.createdAt || new Date().toISOString(),
      snapshot: r.snapshot && typeof r.snapshot === 'object' ? r.snapshot : null
    };
  }
  function sanitizeRows(rows) {
    return (Array.isArray(rows) ? rows : []).filter((r) => r && typeof r.ingredientId === 'string' && Number.isFinite(Number(r.grams)) && Number(r.grams) >= 0)
      .map((r) => ({ ingredientId: r.ingredientId, grams: Logic.round(Number(r.grams), 3) }));
  }
  function normalizeDraft(mode, d, state) {
    const lib = Logic.library(state.customIngredients);
    return {
      name: String(d.name || (mode === 'gelato' ? 'Novo gelato' : 'Novo sorbet')).slice(0, 80),
      notes: String(d.notes || '').slice(0, 500),
      rows: sanitizeRows(d.rows).filter((r) => !!lib[r.ingredientId]),
      source: d.source === 'saved' || d.source === 'model' ? d.source : null,
      sourceId: typeof d.sourceId === 'string' ? d.sourceId : null
    };
  }

  let state = loadState();
  const view = {
    tab: 'gelato', ingredientMode: 'gelato', ingredientCategory: 'Todos', ingredientSearch: '',
    recipeSearch: '', recipeFilter: 'all', editingCustomId: null, lastAddedId: null, saveMode: 'gelato', swapIndex: null
  };
  let saveTimer = null;
  let saveFlashTimer = null;
  let confirmResolver = null;

  function setAutosave(kind) {
    const box = $('#autosaveStatus');
    const text = $('#autosaveText');
    box.classList.toggle('is-saving', kind === 'saving');
    box.classList.toggle('is-error', kind === 'error');
    text.textContent = kind === 'saving' ? 'Salvando…' : kind === 'error' ? 'Não foi possível salvar' : 'Rascunho salvo';
  }
  function persistNow() {
    clearTimeout(saveTimer); saveTimer = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setAutosave('saved');
    } catch (err) {
      setAutosave('error');
    }
  }
  function persistDebounced() {
    setAutosave('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persistNow, 180);
  }
  window.addEventListener('beforeunload', () => { if (saveTimer) persistNow(); });

  /* ---------------------------------- modais --------------------------------- */
  function anyModalOpen() { return $$('.modal-overlay').some((m) => !m.hidden); }
  function syncBodyLock() { document.body.style.overflow = anyModalOpen() ? 'hidden' : ''; }
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    syncBodyLock();
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el || el.hidden) return;
    el.hidden = true;
    if (id === 'confirmModal' && confirmResolver) {
      const resolve = confirmResolver;
      confirmResolver = null;
      resolve(false);
    }
    syncBodyLock();
    if (id === 'ingredientModal' && view.lastAddedId) {
      const target = document.querySelector(`.ing-row[data-ingredient-id="${cssEscape(view.lastAddedId)}"] .ingredient-grams`);
      view.lastAddedId = null;
      if (target) setTimeout(() => { target.focus(); target.select(); }, 40);
    }
    if (id === 'ingredientModal') view.swapIndex = null;
  }
  function cssEscape(value) { return (window.CSS && CSS.escape) ? CSS.escape(value) : String(value).replace(/["\\]/g, '\\$&'); }
  function closeTopModal() {
    const order = ['confirmModal', 'customModal', 'saveModal', 'scaleModal', 'ingredientModal', 'printModal'];
    const top = order.find((id) => { const el = document.getElementById(id); return el && !el.hidden; });
    if (top) closeModal(top);
  }

  /* Diálogo de confirmação próprio do app (não depende de window.confirm, que
     alguns navegadores/pré-visualizações bloqueiam silenciosamente). */
  function appConfirm({ title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', tone = 'danger' }) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      $('#confirmTitle').textContent = title || 'Tem certeza?';
      $('#confirmMessage').textContent = message || '';
      $('#confirmOk').textContent = confirmLabel;
      $('#confirmOk').className = 'btn ' + (tone === 'danger' ? 'btn-confirm-danger' : 'btn-primary');
      $('#confirmCancel').textContent = cancelLabel;
      openModal('confirmModal');
      setTimeout(() => $('#confirmCancel').focus(), 70);
    });
  }
  function settleConfirm(value) {
    const resolve = confirmResolver;
    confirmResolver = null;
    closeModal('confirmModal');
    if (resolve) resolve(value);
  }

  /* ---------------------------------- abas ----------------------------------- */
  function currentMode() { return view.tab === 'sorbet' ? 'sorbet' : 'gelato'; }
  function setTab(tab, opts = {}) {
    if (!TABS.includes(tab)) return;
    view.tab = tab;
    $('#panel-inicio').hidden = tab !== 'inicio';
    $('#panel-calc').hidden = !(tab === 'gelato' || tab === 'sorbet');
    $('#panel-receitas').hidden = tab !== 'receitas';
    $('#panel-explicacao').hidden = tab !== 'explicacao';
    $('#panel-dicas').hidden = tab !== 'dicas';
    $$('[data-tab]').forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.tabIndex = active ? 0 : -1;
    });
    if (tab === 'gelato' || tab === 'sorbet') renderCalculator(tab);
    if (tab === 'receitas') renderRecipes();
    state.activeTab = tab;
    persistDebounced();
    if (opts.updateHash !== false) {
      const want = '#' + tab;
      if (location.hash !== want) {
        try { history.replaceState(null, '', want); } catch (err) { location.hash = tab; }
      }
    }
    if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* --------------------- biblioteca e calculadora: helpers ------------------- */
  function allIngredients() { return Object.values(Logic.library(state.customIngredients)); }
  function ingredientMap() { return Logic.library(state.customIngredients); }
  function availableModels() {
    const hidden = new Set(state.hiddenModels || []);
    return DATA.modelos.filter((m) => !hidden.has(m.id));
  }
  function ingredientTagHtml(ing, library = false) {
    if (!ing || !ing.custom) return '';
    const label = ing.builtinOverride ? 'ajustado' : 'personalizado';
    return `<span class="${library ? 'lib-custom-tag' : 'ing-custom-flag'}">${label}</span>`;
  }
  function defaultGrams(ing) {
    const name = norm(ing.name);
    if (name === 'sal' || name.startsWith('sal ')) return 1;
    if (name.includes('neutro') || name.includes('liga neutra') || name.includes('goma de alfarroba')) return 2;
    if (name.includes('inulina') || name.includes('maltodextrina') || name.includes('polidextrose')) return 30;
    if (name.includes('perfect ice')) return 5;
    if (ing.category === 'Lácteos') return 150;
    if (ing.category === 'Frutas para sorbet' || ing.category === 'Frutas') return 100;
    if (ing.category === 'Oleaginosas e pastas') return 30;
    if (ing.category === 'Cacau e chocolate') return 25;
    if (ing.category === 'Gorduras') return 20;
    if (ing.category === 'Açúcares' || ing.category === 'Açúcares e doces') return 50;
    if (ing.category === 'Proteínas e outros') return 20;
    if (ing.category === 'Líquidos') return 100;
    return 50;
  }

  function heroTargets(mode) {
    const t = DATA.targets[mode];
    if (mode === 'gelato') {
      return [['Açúcares', rangeText('sugar', t.sugar)], ['Gordura', rangeText('fat', t.fat)], ['Sólidos', rangeText('solids', t.solids)], ['PAC', rangeText('pac', t.pac)], ['POD', rangeText('pod', t.pod)]];
    }
    return [['Açúcares', rangeText('sugar', t.sugar)], ['Sólidos', rangeText('solids', t.solids)], ['PAC', rangeText('pac', t.pac)], ['POD', rangeText('pod', t.pod)]];
  }

  function calculatorRowsHtml(mode, draft) {
    const map = ingredientMap();
    if (!draft.rows.length) {
      return `<div class="ing-empty">
        <span class="ing-empty-icon" aria-hidden="true">＋</span>
        <strong>Sua formulação começa aqui</strong>
        <p>Adicione os ingredientes e veja, a cada alteração, como ficam os açúcares, a gordura, os sólidos, a água, o PAC e o POD.</p>
        <button class="btn btn-outline btn-small" type="button" data-action="add-ingredient">Adicionar primeiro ingrediente</button>
      </div>`;
    }
    const total = draft.rows.reduce((s, r) => s + (Number(r.grams) || 0), 0);
    return draft.rows.map((r, i) => {
      const ing = map[r.ingredientId];
      if (!ing) return '';
      const share = total > 0 ? (Number(r.grams) || 0) / total * 100 : 0;
      return `<div class="ing-row" data-ingredient-id="${esc(ing.id)}" data-row-index="${i}">
        <div class="ing-main">
          <span class="ing-name">${esc(ing.name)}${ingredientTagHtml(ing)}</span>
          <span class="ing-cat">${esc(ing.category || 'Ingrediente')}<button class="swap-link" type="button" data-action="swap-row" data-index="${i}" title="Trocar por outro ingrediente mantendo os gramas">⇄ Trocar</button></span>
        </div>
        <label class="grams-field">
          <span class="sr-only">Massa de ${esc(ing.name)} em gramas</span>
          <input class="ingredient-grams" type="number" inputmode="decimal" min="0" step="0.1" value="${esc(fmtInput(r.grams))}" autocomplete="off">
          <span class="unit" aria-hidden="true">g</span>
        </label>
        <span class="ing-pct" title="Participação na massa total">${fmt(share, 1)}%</span>
        <button class="remove-btn" type="button" data-action="remove-row" data-index="${i}" aria-label="Remover ${esc(ing.name)}" title="Remover">×</button>
      </div>`;
    }).join('');
  }

  function renderCalculator(mode) {
    const draft = state.drafts[mode];
    const mount = $('#calculatorMount');
    const sorbet = mode === 'sorbet';
    const targetList = heroTargets(mode);
    const targets = targetList.map(([label, value]) => `<span class="hero-target-chip"><span>${esc(label)}</span><strong>${esc(value)}</strong></span>`).join('');
    mount.innerHTML = `<div class="calc-page" data-mode="${mode}">
      <section class="calc-hero">
        <div class="calc-hero-copy">
        <span class="eyebrow light">Calculadora de gelatos e sorbetos artesanais</span>
          <h1>${sorbet ? 'Sorbet vibrante, textura na medida.' : 'Encontre o equilíbrio do seu gelato.'}</h1>
          <p>${sorbet ? 'Fruta, água, açúcares e fibras em proporções que congelam bem. Ajuste os ingredientes e acompanhe açúcares, sólidos, água, energia, PAC e POD em tempo real.' : 'Monte a receita em gramas e acompanhe gordura, açúcares, sólidos, proteína, água, energia, PAC e POD. As metas mudam de cor conforme você ajusta a fórmula.'}</p>
        </div>
        <div class="hero-targets count-${targetList.length}" aria-label="Faixas de referência para ${sorbet ? 'sorbet' : 'gelato'}">${targets}</div>
      </section>

      <div class="calc-toolbar">
        <div class="recipe-identity">
          <div class="recipe-name-wrap">
            <label class="sr-only" for="recipeNameInput">Nome da receita</label>
            <input id="recipeNameInput" class="recipe-title-input" type="text" maxlength="80" value="${esc(draft.name)}" placeholder="${sorbet ? 'Nome do sorbet' : 'Nome do gelato'}" autocomplete="off" spellcheck="false">
          </div>
          <span class="mode-pill">${sorbet ? 'Sorbet de frutas' : 'Gelato artesanal'}</span>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-ghost-dark" id="btnNewRecipe" type="button" title="Começar uma nova receita">Nova receita</button>
          ${(draft.source === 'saved' || draft.source === 'model') ? `<button class="btn btn-danger-soft" id="btnDeleteDraft" type="button" title="${draft.source === 'saved' ? 'Excluir esta receita salva' : 'Excluir este modelo'}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/></svg>
            <span>Excluir</span>
          </button>` : ''}
          <button class="btn btn-outline btn-print" id="btnPrintRecipe" type="button" title="Abrir a ficha da receita para imprimir ou salvar em PDF">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M7 17H4V9h16v8h-3"/><path d="M7 14h10v7H7ZM17 12h.01"/></svg>
            <span>Imprimir / PDF</span>
          </button>
          <button class="btn btn-primary" id="btnSaveRecipe" type="button">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5Z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/></svg>
            <span>${draft.source === 'saved' ? 'Salvar alterações' : 'Salvar receita'}</span>
          </button>
        </div>
      </div>

      <div class="workspace">
        <section class="editor-card card" aria-labelledby="editorTitle">
          <header class="editor-head">
            <div><span class="kicker">Sua fórmula</span><h2 id="editorTitle">${sorbet ? 'Ingredientes do sorbet' : 'Ingredientes do gelato'}</h2></div>
            <button class="btn btn-add" type="button" data-action="add-ingredient" id="btnAddIngredient"><span aria-hidden="true">＋</span> Adicionar ingrediente</button>
          </header>
          <div class="ingredient-list" id="ingredientRows">${calculatorRowsHtml(mode, draft)}</div>
          <footer class="editor-footer">
            <div class="total-block"><span>Massa total</span><strong><span id="editorTotal">${fmtFlex(draft.rows.reduce((s, r) => s + (Number(r.grams) || 0), 0), 2)}</span><small>g</small></strong></div>
            <div class="scale-control">
              <span>Redistribuir para outro rendimento</span>
              <div class="scale-row">
                <label class="sr-only" for="quickScaleTarget">Rendimento desejado em gramas</label>
                <input id="quickScaleTarget" type="number" min="1" step="1" inputmode="numeric" value="1000" aria-label="Rendimento desejado em gramas">
                <button type="button" id="btnScaleQuick">Escalar</button>
              </div>
            </div>
          </footer>
          <p class="editor-tip">Edite a massa em gramas ou use <strong>Trocar</strong> para substituir um ingrediente mantendo os gramas. As porcentagens são calculadas sobre a massa total da mistura — antes do batimento. O rascunho fica salvo neste aparelho.</p>
        </section>
        <section class="results-card card" id="resultsMount" aria-label="Resultado do equilíbrio da receita"></section>
      </div>
    </div>`;
    updateResults(mode);
  }

  function updateEditorTotals(mode) {
    const draft = state.drafts[mode];
    const total = draft.rows.reduce((s, r) => s + (Number(r.grams) || 0), 0);
    const totalEl = $('#editorTotal');
    if (totalEl) totalEl.textContent = fmtFlex(total, 2);
    $$('#ingredientRows .ing-row').forEach((rowEl) => {
      const idx = Number(rowEl.dataset.rowIndex);
      const row = draft.rows[idx];
      if (!row) return;
      const pct = total > 0 ? (Number(row.grams) || 0) / total * 100 : 0;
      const pctEl = $('.ing-pct', rowEl);
      if (pctEl) pctEl.textContent = fmt(pct, 1) + '%';
    });
  }

  /* ------------------------------ painel de resultados ------------------------ */
  const DISPLAY_DOMAIN = {
    gelato: { sugar: [0, 30], fat: [0, 20], solids: [20, 50], water: [50, 80], pac: [140, 340], pod: [80, 230] },
    sorbet: { sugar: [0, 34], fat: [0, 12], solids: [20, 42], water: [55, 82], pac: [220, 400], pod: [120, 300] }
  };
  function clampPct(v) { return Math.max(0, Math.min(100, v)); }
  function trackVars(mode, key, value, range) {
    const dom = DISPLAY_DOMAIN[mode][key] || [0, 100];
    const span = dom[1] - dom[0] || 1;
    const marker = clampPct((value - dom[0]) / span * 100);
    const lines = [`--marker:${marker.toFixed(2)}%`];
    if (range) {
      const lo = clampPct((range[0] - dom[0]) / span * 100);
      const hi = clampPct((range[1] - dom[0]) / span * 100);
      lines.push(`--zone-left:${lo.toFixed(2)}%`, `--zone-width:${Math.max(0, hi - lo).toFixed(2)}%`);
    }
    return lines.join(';');
  }
  function gaugeCard(mode, key, result) {
    const check = result.checks[key];
    const value = result.pct[key];
    const range = check.range;
    const rangeTxt = range ? rangeText(key, range) : '';
    const desc = key === 'pac' ? 'Poder anticongelante' : 'Poder edulcorante · doçura';
    return `<div class="gauge-card status-${check.status}" style="${trackVars(mode, key, value, range)}">
      <div class="gauge-head"><span class="gauge-name">${key.toUpperCase()} <span class="gauge-abbr">${key === 'pac' ? 'textura' : 'sabor'}</span></span><span class="status-pill ${check.status}">${esc(check.label)}</span></div>
      <div class="gauge-value">${fmt(value, 0)}</div>
      <div class="gauge-desc">${desc}</div>
      <div class="gauge-track" aria-hidden="true">${range ? '<span class="track-zone"></span>' : ''}<span class="track-marker"></span></div>
      <div class="gauge-foot"><span>${range ? fmt(range[0], 0) : '—'}</span><b>${range ? 'Meta ' + rangeTxt : 'Informativo'}</b><span>${range ? fmt(range[1], 0) : '—'}</span></div>
    </div>`;
  }
  function metricCard(mode, key, result) {
    const check = result.checks[key];
    const labels = { sugar: 'Açúcares', fat: 'Gordura', solids: 'Sólidos totais', water: 'Água', protein: 'Proteína', kcal: 'Energia' };
    const value = result.pct[key];
    const range = check.range;
    const isEnergy = key === 'kcal';
    let gap = 'Sem meta';
    if (check.status === 'ok') gap = 'Dentro da faixa';
    else if (check.status === 'low') gap = `Faltam ${fmt(check.gap, 1)} p.p.`;
    else if (check.status === 'high') gap = `Excede ${fmt(check.gap, 1)} p.p.`;
    return `<div class="metric-card metric-${key} status-${check.status}" style="${trackVars(mode, key, value, range)}">
      <div class="metric-top"><span class="metric-name">${labels[key]}</span><span class="status-pill ${check.status}">${check.status === 'neutral' ? 'Informativo' : esc(check.label)}</span></div>
      <div class="metric-value">${fmt(value, isEnergy ? 0 : 1)}<small>${isEnergy ? 'kcal/100 g' : '%'}</small></div>
      ${range ? `<div class="metric-track" aria-hidden="true"><span class="track-zone"></span><span class="track-marker"></span></div>` : ''}
      <div class="metric-foot"><span>${isEnergy ? 'Atwater 4–4–9' : range ? 'Meta ' + rangeText(key, range) : 'Sem meta nesta versão'}</span><strong>${isEnergy ? 'Informativo' : gap}</strong></div>
    </div>`;
  }
  function detailsTable(result) {
    const rows = result.details.map((d) => `<tr>
      <td>${esc(d.name)}</td><td>${fmt(d.grams, 1)}</td><td>${fmt(d.sugar, 1)}</td><td>${fmt(d.fat, 1)}</td><td>${fmt(d.solids, 1)}</td><td>${fmt(d.water, 1)}</td><td>${fmt(d.kcal, 1)}</td><td>${fmt(d.pac, 1)}</td><td>${fmt(d.pod, 1)}</td>
    </tr>`).join('');
    const t = result.totals;
    return `<details class="breakdown">
      <summary>Ver contribuição de cada ingrediente</summary>
      <div class="breakdown-table breakdown-scroll">
        <table>
          <thead><tr><th>Ingrediente</th><th>g</th><th>Açúcares</th><th>Gordura</th><th>Sólidos</th><th>Água</th><th>kcal</th><th>PAC</th><th>POD</th></tr></thead>
          <tbody>${rows}<tr><td>Total</td><td>${fmt(result.total, 1)}</td><td>${fmt(t.sugar, 1)}</td><td>${fmt(t.fat, 1)}</td><td>${fmt(t.solids, 1)}</td><td>${fmt(t.water, 1)}</td><td>${fmt(t.kcal, 1)}</td><td>${fmt(result.pct.pac, 1)}</td><td>${fmt(result.pct.pod, 1)}</td></tr></tbody>
        </table>
      </div>
      <p class="results-footnote">Valores em gramas, exceto kcal (energia do total) e PAC/POD (índices). A energia em kcal/100 g aparece no painel principal pela fórmula de Atwater: (carboidratos totais + proteína) × 4 + gordura × 9. PAC/POD são estimativas calculadas pelos perfis de açúcar — veja a aba Explicação.</p>
    </details>`;
  }

  function updateResults(mode) {
    const mount = $('#resultsMount');
    if (!mount) return;
    const draft = state.drafts[mode];
    const result = Logic.calculate(mode, draft.rows, state.customIngredients);
    const targetCount = result.targetCount;
    const okCount = result.okCount;
    const score = result.empty ? 0 : Math.round(okCount / targetCount * 100);
    const ringClass = result.empty ? 'score-empty' : result.balanced ? 'score-ok' : 'score-warn';
    const scoreRing = `<div class="score-ring ${ringClass}" style="--score:${score}" title="${result.empty ? 'Sem ingredientes' : okCount + ' de ' + targetCount + ' metas atingidas'}"><div class="score-inner"><strong>${result.empty ? '—' : okCount + '/' + targetCount}</strong><span>${result.empty ? 'vazio' : 'metas'}</span></div></div>`;

    if (result.empty) {
      mount.innerHTML = `<div class="results-head"><div><span class="kicker">Leitura da mistura</span><h2>Equilíbrio da receita</h2></div>${scoreRing}</div>
        <div class="verdict verdict-empty"><span class="verdict-icon">i</span><div><strong>Aguardando ingredientes</strong><span>Adicione ingredientes à esquerda e os indicadores aparecerão aqui automaticamente. Você pode começar por um modelo da aba Receitas.</span></div></div>
        <div class="ing-empty" style="margin:18px 0 2px"><span class="ing-empty-icon" aria-hidden="true">◎</span><strong>O painel é ao vivo</strong><p>Cada grama alterada recalcula composição, PAC e POD na hora — sem botão de calcular.</p></div>`;
      return;
    }

    const missing = targetCount - okCount;
    const verdict = result.balanced
      ? `<div class="verdict verdict-ok"><span class="verdict-icon">✓</span><div><strong>Dentro das metas principais.</strong><span>${okCount} de ${targetCount} indicadores na faixa. Agora prove a textura e o sabor — o equilíbrio é o ponto de partida.</span></div></div>`
      : `<div class="verdict verdict-warn"><span class="verdict-icon">!</span><div><strong>${missing === 1 ? 'Um ponto pede ajuste.' : missing + ' pontos pedem ajuste.'}</strong><span>${okCount} de ${targetCount} indicadores principais estão dentro da faixa. Veja abaixo o que ajustar e recalcule.</span></div></div>`;

    const texture = `<div class="texture-grid">${gaugeCard(mode, 'pac', result)}${gaugeCard(mode, 'pod', result)}</div>`;
    const p = result.pct, t = result.totals;
    const segments = [
      ['water', 'Água', p.water, '#c6e3ea'], ['sugar', 'Açúcares', p.sugar, '#df6f94'], ['fat', 'Gordura', p.fat, '#f1c351'],
      ['protein', 'Proteína', p.protein, '#7fafd7'], ['carbs', 'Carboidratos sem açúcar', p.carbs, '#b9a5dc'], ['other', 'Outros sólidos', p.other, '#9bbd92']
    ];
    const bar = segments.filter((s) => s[2] > 0).map((s) => `<span class="comp-seg comp-${s[0]}" style="width:${Math.max(0, s[2]).toFixed(3)}%" title="${esc(s[1])}: ${fmt(s[2], 1)}%"></span>`).join('');
    const legend = segments.map((s) => `<span class="legend-item"><span class="legend-dot" style="background:${s[3]}"></span>${esc(s[1])}<strong>${fmt(s[2], 1)}%</strong></span>`).join('');
    const macros = ['sugar', 'fat', 'solids', 'protein', 'water', 'kcal'].map((key) => metricCard(mode, key, result)).join('');
    let advice = '';
    if (result.suggestions.length) {
      advice = `<div class="suggestions"><div class="suggestions-title">Sugestões para equilibrar <span class="count-badge">${result.suggestions.length}</span></div>${result.suggestions.map((s) => `<div class="suggestion-item ${s.status}"><span class="suggestion-icon" aria-hidden="true">${s.status === 'low' ? '↑' : '↓'}</span><div><strong>${esc(s.title)}</strong>${esc(s.text)}</div></div>`).join('')}</div>`;
    } else {
      advice = `<div class="all-good"><span class="verdict-icon">✓</span><div><strong>Nenhum ajuste necessário nas metas principais.</strong>Todos os indicadores controlados estão dentro das faixas. Salve a receita e faça a prova de textura, derretimento e sabor na sua temperatura de serviço.</div></div>`;
    }
    mount.innerHTML = `<div class="results-head"><div><span class="kicker">Leitura da mistura</span><h2>Equilíbrio da receita</h2></div>${scoreRing}</div>
      ${verdict}
      <div class="subhead"><span>Textura &amp; doçura</span><small>PAC e POD · escala da sacarose</small></div>
      ${texture}
      <div class="subhead"><span>Composição da mistura</span><small>% em massa · total ${fmtFlex(result.total, 1)} g</small></div>
      <div class="composition-bar" role="img" aria-label="Composição: ${fmt(p.solids, 1)}% de sólidos totais e ${fmt(p.water, 1)}% de água">${bar}</div>
      <div class="legend" aria-label="Legenda da composição">${legend}</div>
      <div class="metric-grid">${macros}</div>
      ${advice}
      ${detailsTable(result)}`;
  }

  function refreshCalculatorLive(mode) {
    updateEditorTotals(mode);
    updateResults(mode);
  }

  /* ----------------------- ficha para impressão / PDF ------------------------ */
  function printSheetHtml(mode, draft, result) {
    const sorbet = mode === 'sorbet';
    const typeName = sorbet ? 'Sorbet' : 'Gelato';
    const p = result.pct;
    const checks = result.checks;
    const title = String(draft.name || '').trim() || `Novo ${sorbet ? 'sorbet' : 'gelato'}`;
    const today = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    const balanceClass = result.balanced ? 'is-ok' : 'is-adjust';
    const status = result.balanced
      ? `Equilibrada · ${result.okCount} de ${result.targetCount} metas`
      : `Em ajuste · ${result.okCount} de ${result.targetCount} metas`;
    const rows = result.details.map((d) => `<tr>
      <td><span class="print-ing-name">${esc(d.name)}</span><span class="print-ing-cat">${esc(d.category || 'Ingrediente')}</span></td>
      <td class="print-ing-grams">${fmtFlex(d.grams, 2)} <small>g</small></td>
      <td class="print-ing-pct">${fmt(d.share, 1)}%</td>
    </tr>`).join('');
    const gauge = (key, label, desc) => {
      const check = checks[key];
      return `<div class="print-gauge">
        <span class="print-gauge-label">${key.toUpperCase()} <small>${label}</small></span>
        <strong>${fmt(p[key], 0)}</strong>
        <em>${desc}${check.range ? ' · meta ' + rangeText(key, check.range) : ''}</em>
      </div>`;
    };
    const macro = (key, label) => {
      const check = checks[key];
      const energy = key === 'kcal';
      return `<div class="print-macro">
        <dt>${label}<small>${check.range ? 'Meta ' + rangeText(key, check.range) : 'Informativo'}</small></dt>
        <dd>${fmt(p[key], energy ? 0 : 1)}<small>${energy ? 'kcal/100 g' : '%'}</small></dd>
      </div>`;
    };
    const macros = [
      macro('sugar', 'Açúcares'), macro('fat', 'Gordura'), macro('solids', 'Sólidos totais'),
      macro('water', 'Água'), macro('protein', 'Proteína'), macro('kcal', 'Energia')
    ].join('');
    const note = String(draft.notes || '').trim().slice(0, 500);
    const noteBlock = note
      ? `<div class="print-recipe-note"><span>Notas da receita</span><p>${esc(note)}</p></div>`
      : '';
    const noteLines = Array.from({ length: note ? 8 : 10 }, () => '<span></span>').join('');
    return `<article class="print-sheet" aria-label="Ficha de receita para impressão">
      <header class="print-masthead">
        <div class="print-brand">
          <span class="print-brand-logo"><img src="icons/icon-192.png" alt=""></span>
          <span class="print-brand-text"><strong>Seu Gelato</strong><span>Caderno de receitas</span></span>
        </div>
        <div class="print-meta"><span>Ficha de produção</span><strong>${esc(today)}</strong></div>
      </header>

      <header class="print-title">
        <div class="print-title-main">
          <span class="print-kicker">${typeName} artesanal</span>
          <h1>${esc(title)}</h1>
          <div class="print-title-tags">
            <span class="print-type">${typeName}</span>
            <span class="print-balance ${balanceClass}">${esc(status)}</span>
          </div>
        </div>
        <div class="print-mass">
          <span>Massa total</span>
          <strong>${fmtFlex(result.total, 2)}<small>g</small></strong>
          <em>${result.details.length} ingrediente${result.details.length === 1 ? '' : 's'}</em>
        </div>
      </header>

      <div class="print-columns">
        <section class="print-ingredients">
          <div class="print-section-head"><span class="print-section-no">01</span><h2>Ingredientes</h2></div>
          <table class="print-ing-table">
            <thead><tr><th>Ingrediente</th><th>Massa</th><th>% da mistura</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><td>Massa total</td><td>${fmtFlex(result.total, 2)} <small>g</small></td><td>100%</td></tr></tfoot>
          </table>
        </section>
        <section class="print-analysis">
          <div class="print-section-head"><span class="print-section-no">02</span><h2>Leitura da mistura</h2></div>
          <div class="print-gauges">
            ${gauge('pac', 'textura', 'Poder anticongelante')}
            ${gauge('pod', 'sabor', 'Poder edulcorante')}
          </div>
          <dl class="print-macros">${macros}</dl>
        </section>
      </div>

      <section class="print-notes">
        <div class="print-notes-head">
          <div class="print-section-head"><span class="print-section-no">03</span><h2>Anotações de produção</h2></div>
          <p>Data, textura, sabor e o que ajustar na próxima receita.</p>
        </div>
        ${noteBlock}
        <div class="print-note-meta">
          <div><span>Data da produção</span><i></i></div>
          <div><span>Temperatura de serviço</span><i></i></div>
        </div>
        <div class="print-note-prompt">Anotações da prova</div>
        <div class="print-note-lines" aria-hidden="true">${noteLines}</div>
      </section>

      <footer class="print-foot">
        <span><strong>Seu Gelato</strong> · Ficha de produção</span>
        <span>A receita é o ponto de partida. A prova é o que aperfeiçoa.</span>
      </footer>
    </article>`;
  }

  function openPrintPreview() {
    const mode = currentMode();
    const draft = state.drafts[mode];
    const result = Logic.calculate(mode, draft.rows, state.customIngredients);
    if (result.empty) {
      toast('Adicione ao menos um ingrediente antes de imprimir.', 'info');
      return;
    }
    $('#printCanvas').innerHTML = printSheetHtml(mode, draft, result);
    openModal('printModal');
    setTimeout(() => $('#btnDoPrint').focus(), 80);
  }

  function printRecipeSheet() {
    const draft = state.drafts[currentMode()];
    const originalTitle = document.title;
    const safeName = String(draft.name || '').trim().replace(/[\\/:*?"<>|]+/g, '').slice(0, 60);
    document.title = `Seu Gelato - ${safeName || 'Receita'}`;
    window.addEventListener('afterprint', () => { document.title = originalTitle; }, { once: true });
    window.print();
  }

  /* -------------------------- biblioteca: modal e ações ---------------------- */
  function availableCategories(mode) {
    const set = new Set(Logic.ingredientsForMode(mode, state.customIngredients).map((i) => i.category || 'Outros'));
    const priority = ['Açúcares', 'Frutas para sorbet', 'Frutas', 'Lácteos', 'Leites vegetais e coco', 'Oleaginosas e pastas', 'Cacau e chocolate', 'Estabilizantes e fibras', 'Gorduras', 'Líquidos', 'Lácteos e alternativas', 'Lácteos e ovos', 'Açúcares e doces', 'Proteínas e outros', 'Outros'];
    return ['Todos'].concat(Array.from(set).sort((a, b) => {
      const ia = priority.indexOf(a), ib = priority.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'pt-BR');
    }));
  }
  function openIngredientModal() {
    view.ingredientMode = currentMode();
    view.swapIndex = null;
    view.ingredientCategory = 'Todos';
    view.ingredientSearch = '';
    view.lastAddedId = null;
    $('#ingredientSearch').value = '';
    $('#ingredientModalKicker').textContent = view.ingredientMode === 'sorbet' ? 'Sorbet · biblioteca' : 'Gelato · biblioteca';
    $('#ingredientModalTitle').textContent = 'Adicionar ingrediente';
    $('#ingredientModalDone').textContent = 'Concluir';
    renderIngredientCategories();
    renderIngredientLibrary();
    openModal('ingredientModal');
    setTimeout(() => $('#ingredientSearch').focus(), 60);
  }
  function openSwapModal(index) {
    const mode = currentMode();
    const row = state.drafts[mode].rows[index];
    const current = row ? ingredientMap()[row.ingredientId] : null;
    if (!current) return;
    view.ingredientMode = mode;
    view.swapIndex = index;
    view.ingredientSearch = '';
    view.lastAddedId = null;
    // começa na mesma categoria do ingrediente atual (ex.: Lácteos para os cremes),
    // mas o usuário pode clicar em "Todos" ou buscar qualquer outro.
    const cats = availableCategories(mode);
    view.ingredientCategory = cats.includes(current.category) ? current.category : 'Todos';
    $('#ingredientSearch').value = '';
    $('#ingredientModalKicker').textContent = `${mode === 'sorbet' ? 'Sorbet' : 'Gelato'} · trocar ingrediente`;
    $('#ingredientModalTitle').textContent = 'Trocar ingrediente';
    $('#ingredientModalDone').textContent = 'Fechar';
    renderIngredientCategories();
    renderIngredientLibrary();
    openModal('ingredientModal');
    setTimeout(() => $('#ingredientSearch').focus(), 60);
  }
  function renderIngredientCategories() {
    const cats = availableCategories(view.ingredientMode);
    if (!cats.includes(view.ingredientCategory)) view.ingredientCategory = 'Todos';
    $('#ingredientCategories').innerHTML = cats.map((cat) => `<button type="button" class="filter-chip ${cat === view.ingredientCategory ? 'is-active' : ''}" data-ingredient-category="${esc(cat)}">${esc(cat)}</button>`).join('');
  }
  function addedIdsInDraft() {
    const mode = view.ingredientMode;
    return new Set((state.drafts[mode]?.rows || []).map((r) => r.ingredientId));
  }
  function renderIngredientLibrary() {
    const mode = view.ingredientMode;
    const all = Logic.ingredientsForMode(mode, state.customIngredients);
    const q = norm(view.ingredientSearch);
    const added = addedIdsInDraft();
    const swapIndex = view.swapIndex;
    const swapRow = swapIndex != null ? state.drafts[mode].rows[swapIndex] : null;
    const currentId = swapRow ? swapRow.ingredientId : null;
    const current = currentId ? ingredientMap()[currentId] : null;
    const filtered = all.filter((ing) => (view.ingredientCategory === 'Todos' || ing.category === view.ingredientCategory) && (!q || norm(ing.name + ' ' + ing.category).includes(q)));
    const customFirst = filtered.slice().sort((a, b) => Number(!!b.custom && !b.builtinOverride) - Number(!!a.custom && !a.builtinOverride) || String(a.name).localeCompare(String(b.name), 'pt-BR'));
    $('#librarySummary').textContent = current
      ? `Substituir “${current.name}” (${fmtFlex(swapRow.grams, 2)} g serão mantidos) por outro ingrediente · ${customFirst.length} de ${all.length} opções · Editar altera os valores nutricionais`
      : `${customFirst.length} de ${all.length} ingredientes disponíveis para ${mode === 'sorbet' ? 'sorbet' : 'gelato'} · clique no cartão para adicionar · Editar altera os valores`;
    if (!customFirst.length) {
      $('#ingredientList').innerHTML = `<div class="lib-empty">Nenhum ${current ? 'substituto' : 'ingrediente'} encontrado com esses filtros.<br>Você pode criar um ingrediente personalizado com o botão abaixo.</div>`;
      return;
    }
    $('#ingredientList').innerHTML = customFirst.map((ing) => {
      const isAdded = added.has(ing.id);
      const isCurrent = !!current && ing.id === current.id;
      const otherInRecipe = !!current && isAdded && !isCurrent;
      const disabled = current ? (isCurrent || isAdded) : isAdded;
      const actionLabel = current
        ? (isCurrent ? '✓ Ingrediente atual' : otherInRecipe ? 'Já está na receita' : '⇄ Usar no lugar')
        : (isAdded ? '✓ Na receita' : '＋ Adicionar à receita');
      const stateClass = current ? (isCurrent ? 'is-added is-current' : otherInRecipe ? 'is-unavailable' : '') : (isAdded ? 'is-added' : '');
      const content = `<span class="lib-name">${esc(ing.name)}${ingredientTagHtml(ing, true)}</span><span class="lib-cat">${esc(ing.category || 'Outros')}</span><span class="lib-macros">${fmt(ing.sugar, 1)} g açúcares · ${fmt(ing.fat, 1)} g gordura · ${fmt(Logic.energyPer100g(ing), 0)} kcal/100 g<br>PAC ${fmt(ing.pac, 0)} · POD ${fmt(ing.pod, 0)} por g (base 100)</span><span class="lib-action">${actionLabel}</span>`;
      // Todo ingrediente pode ser editado: os originais ganham um ajuste salvo à parte
      // (com o mesmo id) e podem ser restaurados ao valor original da biblioteca.
      return `<div class="lib-item lib-custom ${stateClass}">
        <button type="button" class="lib-main" data-add-id="${esc(ing.id)}" ${disabled ? 'disabled' : ''} aria-label="${isCurrent ? 'Ingrediente atual' : disabled ? (current ? 'Já está na receita' : 'Ingrediente já adicionado') : (current ? 'Usar ' + esc(ing.name) + ' no lugar' : 'Adicionar ' + esc(ing.name))}">${content}</button>
        <button type="button" class="lib-edit-link" data-edit-ingredient="${esc(ing.id)}" title="Editar nome, composição e perfil de açúcares" aria-label="Editar ${esc(ing.name)}">Editar</button>
      </div>`;
    }).join('');
  }
  function addIngredient(id) {
    const mode = currentMode();
    const draft = state.drafts[mode];
    if (draft.rows.some((r) => r.ingredientId === id)) return;
    const ing = ingredientMap()[id];
    if (!ing) return;
    draft.rows.push({ ingredientId: id, grams: defaultGrams(ing) });
    view.lastAddedId = id;
    persistDebounced();
    renderCalculator(mode);
    const addedNow = addedIdsInDraft();
    if (!$('#ingredientModal').hidden) {
      renderIngredientCategories();
      renderIngredientLibrary();
    }
    toast(`${ing.name} adicionado. Ajuste os gramas.`, 'info');
  }
  function swapIngredient(index, newId) {
    const mode = currentMode();
    const draft = state.drafts[mode];
    const row = draft.rows[index];
    if (!row) return;
    const map = ingredientMap();
    const oldIngredient = map[row.ingredientId];
    const newIngredient = map[newId];
    if (!newIngredient || row.ingredientId === newId) return;
    if (draft.rows.some((r, i) => i !== index && r.ingredientId === newId)) {
      toast('Esse ingrediente já está em outra linha da receita.', 'info');
      return;
    }
    row.ingredientId = newId;
    view.lastAddedId = newId;
    view.swapIndex = null;
    persistNow();
    renderCalculator(mode);
    closeModal('ingredientModal');
    toast(`${oldIngredient ? oldIngredient.name + ' → ' : ''}${newIngredient.name}. Massa mantida: ${fmtFlex(row.grams, 2)} g.`, 'success');
  }
  function removeRow(index) {
    const mode = currentMode();
    const draft = state.drafts[mode];
    const removed = draft.rows[index];
    if (!removed) return;
    draft.rows.splice(index, 1);
    persistDebounced();
    renderCalculator(mode);
    const ing = ingredientMap()[removed.ingredientId];
    if (ing) toast(`${ing.name} removido.`, 'info');
  }

  /* ------------------------- ingrediente personalizado ----------------------- */
  function customCategoryOptions() {
    const set = new Set(allIngredients().map((i) => i.category).filter(Boolean));
    ['Lácteos', 'Açúcares', 'Frutas', 'Frutas para sorbet', 'Leites vegetais e coco', 'Oleaginosas e pastas', 'Cacau e chocolate', 'Estabilizantes e fibras', 'Gorduras', 'Líquidos', 'Proteínas e outros', 'Outros'].forEach((c) => set.add(c));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }
  function initCustomFormOptions() {
    $('#customCategory').innerHTML = customCategoryOptions().map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    const order = ['sacarose', 'dextrose', 'invertido', 'frutose', 'glicose', 'lactose', 'fruta', 'maltodextrina', 'misto', 'nenhum'];
    $('#customProfile').innerHTML = order.filter((k) => DATA.profiles[k]).map((k) => `<option value="${esc(k)}">${esc(DATA.profiles[k].label)}</option>`).join('');
  }
  function customFieldValue(id) { return Logic.toNumber($(id).value, 0); }
  function updateCustomPreview() {
    const sugar = customFieldValue('#customSugar'), carbs = customFieldValue('#customCarbs');
    const fat = customFieldValue('#customFat'), protein = customFieldValue('#customProtein'), other = customFieldValue('#customOther');
    const total = sugar + carbs + fat + protein + other;
    $('#customWater').textContent = total <= 100 ? `${fmt(100 - total, 1)} g` : 'acima de 100 g';
    const kcal = Logic.energyPer100g({ sugar, carbs, fat, protein, other });
    $('#customKcal').textContent = `${fmt(kcal, total <= 100 ? 1 : 0)} kcal/100 g`;
    const coef = Logic.computeCoefficients($('#customProfile').value, sugar, carbs);
    $('#customProfileResult').innerHTML = `PAC estimado: <strong>${fmt(coef.pac, 2)}</strong> · POD estimado: <strong>${fmt(coef.pod, 2)}</strong> <span>· coeficientes do ingrediente (sacarose = 100 por g)</span>`;
  }
  function showFormError(id, message) { const el = $(id); el.textContent = message || ''; el.hidden = !message; }
  function openCustomModal(editId) {
    const editing = editId ? ingredientMap()[editId] : null;
    const isBase = !!editing && DATA.ingredients.some((i) => i.id === editing.id);
    const hasOverride = !!editing && state.customIngredients.some((i) => i.id === editing.id);
    view.editingCustomId = editing ? editing.id : null;
    $('#customModalKicker').textContent = editing ? (isBase ? 'Biblioteca · ajuste de ingrediente' : 'Meu ingrediente') : 'Novo ingrediente';
    $('#customModalTitle').textContent = editing ? (isBase ? 'Editar ingrediente da biblioteca' : 'Editar ingrediente personalizado') : 'Criar ingrediente personalizado';
    const hint = $('#customEditHint');
    hint.hidden = !editing;
    hint.textContent = editing
      ? (isBase
        ? 'Este é um ingrediente original da biblioteca. Ao salvar, os novos valores passam a valer para as receitas que o utilizam. O original continua guardado e pode ser restaurado com o botão abaixo.'
        : 'Ao salvar, sua receita e as receitas já salvas que usam este ingrediente serão recalculadas.')
      : '';
    $('#btnResetCustom').hidden = !(isBase && hasOverride);
    $('#customForm').reset();
    $('#customCategory').value = editing ? editing.category : 'Outros';
    if (!$('#customCategory').value) $('#customCategory').value = 'Outros';
    $('#customName').value = editing ? editing.name : (view.ingredientSearch || '');
    $('#customSugar').value = editing ? editing.sugar : 0;
    $('#customCarbs').value = editing ? editing.carbs : 0;
    $('#customFat').value = editing ? editing.fat : 0;
    $('#customProtein').value = editing ? editing.protein : 0;
    $('#customOther').value = editing ? editing.other : 0;
    $('#customProfile').value = editing ? (DATA.profiles[editing.profile] ? editing.profile : 'nenhum') : 'sacarose';
    showFormError('#customError', '');
    updateCustomPreview();
    openModal('customModal');
    setTimeout(() => $('#customName').focus(), 60);
  }
  function submitCustomForm(event) {
    event.preventDefault();
    const name = $('#customName').value.trim();
    if (!name) { showFormError('#customError', 'Dê um nome ao ingrediente para salvá-lo.'); $('#customName').focus(); return; }
    const existing = allIngredients().find((i) => norm(i.name) === norm(name) && i.id !== view.editingCustomId);
    if (existing) { showFormError('#customError', 'Já existe um ingrediente com esse nome. Use um nome diferente para não confundir as receitas.'); $('#customName').focus(); return; }
    const values = { sugar: customFieldValue('#customSugar'), carbs: customFieldValue('#customCarbs'), fat: customFieldValue('#customFat'), protein: customFieldValue('#customProtein'), other: customFieldValue('#customOther') };
    for (const v of Object.values(values)) { if (v < 0) { showFormError('#customError', 'Os valores de composição não podem ser negativos.'); return; } }
    const total = Object.values(values).reduce((a, b) => a + b, 0);
    if (total > 100.0001) { showFormError('#customError', `A soma dos componentes é ${fmt(total, 1)} g por 100 g. Reduza os valores para no máximo 100 g.`); return; }
    const editing = view.editingCustomId ? state.customIngredients.find((i) => i.id === view.editingCustomId) : null;
    const current = view.editingCustomId ? ingredientMap()[view.editingCustomId] : null;
    const isBase = !!current && DATA.ingredients.some((i) => i.id === current.id);
    const storedIndex = editing ? state.customIngredients.findIndex((i) => i.id === editing.id) : -1;
    const data = Logic.makeCustomIngredient({ ...values, name, category: $('#customCategory').value, profile: $('#customProfile').value, id: current ? current.id : undefined });
    let ingredientId;
    if (current) {
      const now = new Date().toISOString();
      data.createdAt = (storedIndex >= 0 ? editing.createdAt : current.createdAt) || now;
      data.updatedAt = now;
      if (isBase) data.builtinOverride = true;
      if (storedIndex >= 0) state.customIngredients[storedIndex] = data;
      else state.customIngredients.push(data); // primeiro ajuste de um ingrediente original da biblioteca
      ingredientId = current.id;
      refreshSavedSnapshots();
      toast(isBase ? 'Ingrediente da biblioteca atualizado. Receitas recalculadas.' : 'Ingrediente atualizado. As receitas foram recalculadas.', 'success');
    } else {
      data.createdAt = new Date().toISOString();
      data.updatedAt = data.createdAt;
      state.customIngredients.push(data);
      addIngredient(data.id);
      ingredientId = data.id;
      toast('Ingrediente criado e adicionado à receita.', 'success');
    }
    persistNow();
    closeModal('customModal');
    renderCalculator(currentMode());
    if (!$('#ingredientModal').hidden) { renderIngredientCategories(); renderIngredientLibrary(); }
    if (view.tab === 'receitas' || view.tab === 'explicacao') renderRecipes();
  }

  async function resetCustomIngredient() {
    const id = view.editingCustomId;
    const base = DATA.ingredients.find((i) => i.id === id);
    if (!base) return;
    const confirmed = await appConfirm({
      title: 'Restaurar o ingrediente original?',
      message: `Os valores de “${base.name}” voltarão aos originais da biblioteca. As receitas que o utilizam serão recalculadas.`,
      confirmLabel: 'Restaurar original', cancelLabel: 'Manter ajuste', tone: 'primary'
    });
    if (!confirmed) return;
    state.customIngredients = state.customIngredients.filter((i) => i.id !== id);
    refreshSavedSnapshots();
    persistNow();
    closeModal('customModal');
    renderCalculator(currentMode());
    if (!$('#ingredientModal').hidden) { renderIngredientCategories(); renderIngredientLibrary(); }
    if (view.tab === 'receitas' || view.tab === 'explicacao') renderRecipes();
    toast('Ingrediente restaurado aos valores originais.', 'success');
  }

  /* --------------------------------- salvar ---------------------------------- */
  function buildSnapshot(mode, calc) {
    const p = calc.pct;
    const statuses = {};
    Object.keys(calc.checks).forEach((k) => { statuses[k] = calc.checks[k].status; });
    return { total: calc.total, pct: { sugar: p.sugar, carbs: p.carbs, fat: p.fat, protein: p.protein, other: p.other, solids: p.solids, water: p.water, kcal: p.kcal, pac: p.pac, pod: p.pod }, okCount: calc.okCount, targetCount: calc.targetCount, balanced: calc.balanced, statuses };
  }
  // Depois de alterar um ingrediente da biblioteca, os indicadores guardados nas
  // receitas salvas são recalculados para refletir os novos valores.
  function refreshSavedSnapshots() {
    state.recipes.forEach((rec) => {
      const calc = Logic.calculate(rec.type, rec.rows, state.customIngredients);
      if (!calc.empty) rec.snapshot = buildSnapshot(rec.type, calc);
    });
  }
  function openSaveModal(preferNew) {
    const mode = currentMode();
    const draft = state.drafts[mode];
    const calc = Logic.calculate(mode, draft.rows, state.customIngredients);
    if (calc.empty) { toast('Adicione pelo menos um ingrediente antes de salvar.', 'info'); return; }
    view.saveMode = mode;
    const isUpdate = draft.source === 'saved' && state.recipes.some((r) => r.id === draft.sourceId);
    $('#saveModalTitle').textContent = isUpdate && !preferNew ? 'Salvar alterações' : 'Salvar receita';
    $('#saveName').value = draft.name && draft.name !== 'Novo gelato' && draft.name !== 'Novo sorbet' ? draft.name : (preferNew && draft.name ? draft.name + ' (nova versão)' : (mode === 'gelato' ? 'Meu gelato' : 'Meu sorbet'));
    $('#saveNotes').value = draft.notes || '';
    $('#btnSaveSubmit').textContent = isUpdate && !preferNew ? 'Atualizar receita' : 'Salvar receita';
    $('#btnSaveAsNew').hidden = !(isUpdate && !preferNew);
    const balanced = calc.balanced;
    $('#saveSummary').innerHTML = `<span>${mode === 'gelato' ? 'Gelato' : 'Sorbet'}</span><span>${fmtFlex(calc.total, 1)} g</span><span>Sólidos ${fmt(calc.pct.solids, 1)}%</span><span>${fmt(calc.pct.kcal, 0)} kcal/100 g</span><span>PAC ${fmt(calc.pct.pac, 0)}</span><span>POD ${fmt(calc.pct.pod, 0)}</span><span class="${balanced ? 'good' : 'attention'}">${balanced ? '✓ ' + calc.okCount + '/' + calc.targetCount + ' metas' : (calc.targetCount - calc.okCount) + ' ponto(s) para ajustar'}</span>`;
    showFormError('#saveError', '');
    openModal('saveModal');
    setTimeout(() => { $('#saveName').focus(); $('#saveName').select(); }, 60);
  }
  function attemptSave(asNew) {
    const mode = view.saveMode;
    const draft = state.drafts[mode];
    const name = $('#saveName').value.trim();
    if (!name) { showFormError('#saveError', 'Dê um nome para salvar a receita.'); $('#saveName').focus(); return; }
    const notes = $('#saveNotes').value.trim().slice(0, 500);
    const calc = Logic.calculate(mode, draft.rows, state.customIngredients);
    if (calc.empty) { showFormError('#saveError', 'A receita não tem ingredientes.'); return; }
    const now = new Date().toISOString();
    const snapshot = buildSnapshot(mode, calc);
    let recipe;
    const existing = !asNew && draft.source === 'saved' ? state.recipes.find((r) => r.id === draft.sourceId) : null;
    if (existing) {
      existing.name = name; existing.notes = notes; existing.rows = clone(draft.rows); existing.updatedAt = now; existing.snapshot = snapshot;
      recipe = existing;
      toast('Receita atualizada com os novos valores.', 'success');
    } else {
      recipe = { id: uid('rec'), name, type: mode, notes, rows: clone(draft.rows), createdAt: now, updatedAt: now, snapshot };
      state.recipes.push(recipe);
      toast('Receita salva neste aparelho.', 'success');
    }
    draft.name = name; draft.notes = notes; draft.source = 'saved'; draft.sourceId = recipe.id;
    closeModal('saveModal');
    persistNow();
    renderCalculator(mode);
    if (view.tab === 'receitas') renderRecipes();
  }
  async function newRecipe() {
    const mode = currentMode();
    const draft = state.drafts[mode];
    if (draft.rows.length) {
      const confirmed = await appConfirm({
        title: 'Começar uma nova receita?',
        message: 'O rascunho atual será substituído. Se você ainda não salvou esta versão, ela será perdida.',
        confirmLabel: 'Criar nova receita', cancelLabel: 'Continuar nesta', tone: 'primary'
      });
      if (!confirmed) return;
    }
    state.drafts[mode] = freshDraft(mode);
    persistNow();
    renderCalculator(mode);
    toast('Novo rascunho pronto. Adicione os ingredientes quando quiser.', 'info');
  }

  /* --------------------------------- escalar --------------------------------- */
  function openScaleModal() {
    const mode = currentMode();
    const total = state.drafts[mode].rows.reduce((s, r) => s + (Number(r.grams) || 0), 0);
    if (total <= 0) { toast('Adicione ingredientes antes de escalar a receita.', 'info'); return; }
    $('#scaleDescription').innerHTML = `A receita atual rende <strong>${fmtFlex(total, 2)} g</strong>. Informe abaixo a massa final que você quer produzir. As massas serão arredondadas para <strong>gramas inteiras</strong> a partir de 500 g (e para uma casa decimal em lotes menores), fechando exatamente no total escolhido.`;
    const quick = Logic.toNumber($('#quickScaleTarget').value, 0);
    $('#scaleGrams').value = quick > 0 ? quick : Math.round(total);
    openModal('scaleModal');
    setTimeout(() => { $('#scaleGrams').focus(); $('#scaleGrams').select(); }, 60);
  }
  function applyScale(event) {
    event.preventDefault();
    const mode = currentMode();
    const draft = state.drafts[mode];
    const total = draft.rows.reduce((s, r) => s + (Number(r.grams) || 0), 0);
    const target = Logic.toNumber($('#scaleGrams').value, 0);
    if (!(target > 0)) { $('#scaleGrams').focus(); return; }
    if (total <= 0) { closeModal('scaleModal'); return; }
    const scaled = Logic.scaleMassValues(draft.rows.map((r) => r.grams), target);
    draft.rows.forEach((r, i) => { r.grams = scaled[i]; });
    draft.source = null; draft.sourceId = null; // a versão escalada é uma nova formulação
    closeModal('scaleModal');
    persistNow();
    renderCalculator(mode);
    const actual = scaled.reduce((sum, v) => sum + v, 0);
    toast(`Receita escalada para ${fmtFlex(actual, 1)} g. Massas arredondadas para ${target >= 500 ? 'gramas inteiras' : 'uma casa decimal'}.`, 'success');
  }

  /* -------------------------------- receitas --------------------------------- */
  function libraryForSearch() { return Logic.library(state.customIngredients); }
  function recipeCalc(rec, isModel) {
    const fresh = Logic.calculate(rec.type, rec.rows, state.customIngredients);
    if (!isModel && rec.snapshot && rec.snapshot.pct) {
      const s = rec.snapshot;
      return { ...fresh, pct: { ...fresh.pct, ...s.pct }, total: s.total, okCount: s.okCount, targetCount: s.targetCount, balanced: !!s.balanced, snapshotOnly: true };
    }
    return fresh;
  }
  function recipeCard(rec, isModel) {
    const calc = recipeCalc(rec, isModel);
    const map = libraryForSearch();
    const p = calc.pct;
    const needs = (calc.targetCount || 0) - (calc.okCount || 0);
    const balClass = calc.balanced ? 'balanced' : 'needs';
    const balLabel = calc.balanced ? 'Equilibrada' : (calc.targetCount ? (needs === 1 ? '1 ajuste' : needs + ' ajustes') : '—');
    const typeLabel = rec.type === 'sorbet' ? 'Sorbet' : 'Gelato';
    const names = rec.rows.map((r) => map[r.ingredientId]?.name || r.ingredientId).join(' ');
    const updated = rec.updatedAt ? new Date(rec.updatedAt).toLocaleDateString('pt-BR') : '';
    const subParts = [fmtFlex(calc.total, 1) + ' g', rec.rows.length + ' ingrediente' + (rec.rows.length === 1 ? '' : 's')];
    if (!isModel && updated) subParts.push('salva em ' + updated);
    if (isModel) subParts.push('receita-modelo');
    const notes = rec.notes && !isModel ? `<p class="recipe-sub">${esc(rec.notes.length > 112 ? rec.notes.slice(0, 112) + '…' : rec.notes)}</p>` : '';
    return `<article class="recipe-card type-${rec.type} ${isModel ? 'model' : 'saved'}" data-search="${esc(norm(rec.name + ' ' + (rec.notes || '') + ' ' + names))}" data-type="${rec.type}" data-balanced="${calc.balanced ? '1' : '0'}">
      <div class="recipe-topline"><span class="type-pill ${rec.type}">${typeLabel}</span>${isModel ? '<span class="muted" style="font-size:.64rem;font-weight:650;letter-spacing:.05em;text-transform:uppercase">modelo</span>' : ''}<span class="balance-pill ${balClass}">${calc.balanced ? '✓ ' : ''}${balLabel}</span></div>
      <h3>${esc(rec.name)}</h3>
      <p class="recipe-sub">${esc(subParts.join(' · '))}</p>
      ${notes}
      <div class="recipe-metrics">
        <div class="recipe-metric"><span>Sólidos</span><strong>${fmt(p.solids, 1)}%</strong></div>
        <div class="recipe-metric"><span>Açúcares</span><strong>${fmt(p.sugar, 1)}%</strong></div>
        <div class="recipe-metric"><span>Gordura</span><strong>${fmt(p.fat, 1)}%</strong></div>
        <div class="recipe-metric"><span>Energia</span><strong>${fmt(p.kcal || 0, 0)} kcal</strong></div>
        <div class="recipe-metric"><span>PAC</span><strong>${fmt(p.pac, 0)}</strong></div>
        <div class="recipe-metric"><span>POD</span><strong>${fmt(p.pod, 0)}</strong></div>
      </div>
      <div class="recipe-actions">
        <button class="btn btn-small btn-primary" type="button" data-open-recipe="${esc(rec.id)}" data-open-model="${isModel ? '1' : '0'}">Abrir</button>
        <button class="btn btn-small btn-outline" type="button" data-duplicate-recipe="${esc(rec.id)}" data-dup-model="${isModel ? '1' : '0'}">Duplicar</button>
        <span class="spacer"></span>
        ${isModel
          ? `<button class="btn btn-small btn-text danger-btn" type="button" data-delete-model="${esc(rec.id)}" aria-label="Excluir modelo ${esc(rec.name)}" title="Excluir modelo (pode restaurar depois)">Excluir</button>`
          : `<button class="btn btn-small btn-text danger-btn" type="button" data-delete-recipe="${esc(rec.id)}" aria-label="Excluir receita ${esc(rec.name)}">Excluir</button>`}
      </div>
    </article>`;
  }
  function filteredBySearchFilter(cards, query, filter) {
    return cards.filter((c) => {
      if (filter === 'gelato' && c.dataset.type !== 'gelato') return false;
      if (filter === 'sorbet' && c.dataset.type !== 'sorbet') return false;
      if (filter === 'balanced' && c.dataset.balanced !== '1') return false;
      if (query && !c.dataset.search.includes(query)) return false;
      return true;
    });
  }
  function renderRecipes() {
    if (!$('#savedRecipes')) return;
    const q = norm(view.recipeSearch);
    const savedCount = $('#savedCount'), modelsCount = $('#modelsCount');
    savedCount.textContent = String(state.recipes.length);
    const models = availableModels();
    modelsCount.textContent = String(models.length);
    $('#hiddenModelsCount').textContent = String(state.hiddenModels.length);
    $('#btnRestoreModels').hidden = state.hiddenModels.length === 0;
    const makeCards = (list, isModel) => {
      const wrap = document.createElement('div');
      wrap.innerHTML = list.map((r) => recipeCard(r, isModel)).join('');
      return Array.from(wrap.children);
    };
    const savedSorted = state.recipes.slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    const savedCards = filteredBySearchFilter(makeCards(savedSorted, false), q, view.recipeFilter);
    const modelCards = filteredBySearchFilter(makeCards(models, true), q, view.recipeFilter);
    const savedWrap = $('#savedRecipes'), modelWrap = $('#modelRecipes');
    if (savedCards.length) savedWrap.innerHTML = savedCards.map((c) => c.outerHTML).join('');
    else if (!state.recipes.length) savedWrap.innerHTML = `<div class="empty-state"><div class="empty-state-icon">♡</div><strong>Nenhuma receita sua ainda.</strong><p>Abra um modelo de receita, ajuste os valores até as metas ficarem verdes e toque em <strong>Salvar receita</strong>. Ela aparece aqui, neste aparelho.</p><button class="btn btn-outline btn-small" type="button" data-scroll-models="1">Ver modelos de receitas</button></div>`;
    else savedWrap.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⌕</div><strong>Nenhuma receita sua combina com estes filtros.</strong><p>Tente outro termo ou limpe a busca. Você ainda tem ${state.recipes.length} receita(s) salva(s).</p><button class="btn btn-outline btn-small" type="button" data-clear-recipe-filters="1">Limpar filtros</button></div>`;
    if (modelCards.length) modelWrap.innerHTML = modelCards.map((c) => c.outerHTML).join('');
    else if (!models.length) modelWrap.innerHTML = `<div class="empty-state"><div class="empty-state-icon">↺</div><strong>Você removeu todos os modelos.</strong><p>Eles continuam guardados no aplicativo. Use o botão abaixo para trazê-los de volta quando quiser.</p><button class="btn btn-outline btn-small" type="button" data-restore-models="1">Restaurar modelos removidos</button></div>`;
    else modelWrap.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⌕</div><strong>Nenhum modelo combina com estes filtros.</strong><p>Limpe a busca ou troque o filtro para ver as receitas-modelo.</p><button class="btn btn-outline btn-small" type="button" data-clear-recipe-filters="1">Limpar filtros</button></div>`;
  }
  function findRecipe(id, isModel) { return isModel ? DATA.modelos.find((m) => m.id === id) : state.recipes.find((r) => r.id === id); }
  function openRecipe(id, isModel) {
    const rec = findRecipe(id, !!isModel);
    if (!rec) { toast('Não foi possível encontrar esta receita.', 'error'); return; }
    view.recipeFilter = 'all'; view.recipeSearch = '';
    const search = $('#recipeSearch'); if (search) search.value = '';
    $$('#recipeFilters .filter-chip').forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
    state.drafts[rec.type] = { name: rec.name, notes: rec.notes || '', rows: clone(rec.rows), source: isModel ? 'model' : 'saved', sourceId: rec.id };
    persistNow();
    setTab(rec.type);
    toast(isModel ? 'Modelo aberto. Ajuste e salve a sua versão.' : 'Receita aberta para edição.', 'info');
  }
  function duplicateRecipe(id, isModel) {
    const rec = findRecipe(id, !!isModel);
    if (!rec) return;
    state.drafts[rec.type] = { name: rec.name + ' (cópia)', notes: rec.notes || '', rows: clone(rec.rows), source: null, sourceId: null };
    persistNow();
    setTab(rec.type);
    toast('Cópia aberta como novo rascunho. Ajuste e salve.', 'info');
  }
  async function deleteRecipe(id) {
    const rec = state.recipes.find((r) => r.id === id);
    if (!rec) return;
    const confirmed = await appConfirm({
      title: 'Excluir receita?',
      message: `“${rec.name}” será removida definitivamente das suas receitas salvas. Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir receita', cancelLabel: 'Cancelar', tone: 'danger'
    });
    if (!confirmed) return;
    state.recipes = state.recipes.filter((r) => r.id !== id);
    ['gelato', 'sorbet'].forEach((mode) => {
      const d = state.drafts[mode];
      if (d.source === 'saved' && d.sourceId === id) state.drafts[mode] = freshDraft(mode);
    });
    persistNow();
    if (view.tab === 'gelato' || view.tab === 'sorbet') renderCalculator(view.tab); else renderRecipes();
    toast('Receita excluída.', 'success');
  }
  async function deleteModel(id) {
    const rec = getModel(id);
    if (!rec || state.hiddenModels.includes(id)) return;
    const confirmed = await appConfirm({
      title: 'Excluir modelo?',
      message: `“${rec.name}” será removido da seção “Modelos de receitas” neste aparelho. Você poderá restaurá-lo depois em “Restaurar modelos removidos”. Suas receitas salvas não são afetadas.`,
      confirmLabel: 'Excluir modelo', cancelLabel: 'Cancelar', tone: 'danger'
    });
    if (!confirmed) return;
    state.hiddenModels = sanitizeHiddenModels(state.hiddenModels.concat(id));
    ['gelato', 'sorbet'].forEach((mode) => {
      const d = state.drafts[mode];
      if (d.source === 'model' && d.sourceId === id) { d.source = null; d.sourceId = null; }
    });
    persistNow();
    if (view.tab === 'gelato' || view.tab === 'sorbet') renderCalculator(view.tab); else renderRecipes();
    toast('Modelo excluído. Para recuperá-lo, use “Restaurar modelos removidos”.', 'success');
  }
  function restoreModels() {
    const count = state.hiddenModels.length;
    if (!count) return;
    state.hiddenModels = [];
    persistNow();
    renderRecipes();
    toast(`${count} modelo${count === 1 ? '' : 's'} restaurado${count === 1 ? '' : 's'}.`, 'success');
  }
  function clearRecipeFilters() {
    view.recipeSearch = ''; view.recipeFilter = 'all';
    const input = $('#recipeSearch'); if (input) input.value = '';
    $$('#recipeFilters .filter-chip').forEach((b) => b.classList.toggle('is-active', b.dataset.filter === 'all'));
    renderRecipes();
  }
  function exportRecipes() {
    const payload = { app: 'Seu Gelato', schema: 1, exportedAt: new Date().toISOString(), customIngredients: state.customIngredients, recipes: state.recipes, hiddenModels: state.hiddenModels };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'seu-gelato-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(state.recipes.length ? `Backup com ${state.recipes.length} receita(s) exportado.` : 'Backup exportado (ainda sem receitas salvas).', 'success');
  }
  function importRecipesFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.recipes) || !Array.isArray(parsed.customIngredients)) throw new Error('Formato inválido');
        const confirmed = await appConfirm({
          title: 'Importar este backup?',
          message: 'As suas receitas, ingredientes personalizados e modelos removidos atuais serão substituídos pelos do arquivo. Esta ação não pode ser desfeita.',
          confirmLabel: 'Importar backup', cancelLabel: 'Cancelar', tone: 'primary'
        });
        if (!confirmed) { $('#importFile').value = ''; return; }
        state.customIngredients = parsed.customIngredients.filter(validCustom).map((c) => {
          const base = Logic.makeCustomIngredient(c);
          return { ...base, id: c.id, createdAt: c.createdAt || new Date().toISOString(), updatedAt: c.updatedAt || new Date().toISOString(), custom: true, builtinOverride: !!c.builtinOverride };
        });
        state.recipes = parsed.recipes.filter(validRecipe).map(normalizeRecipe);
        state.hiddenModels = sanitizeHiddenModels(parsed.hiddenModels);
        ['gelato', 'sorbet'].forEach((mode) => {
          if (!state.drafts[mode] || state.drafts[mode].rows.some((r) => !ingredientMap()[r.ingredientId])) {
            state.drafts[mode] = freshDraft(mode);
          }
          const d = state.drafts[mode];
          if (d.source === 'model' && (state.hiddenModels.includes(d.sourceId) || !DATA.modelos.some((m) => m.id === d.sourceId))) { d.source = null; d.sourceId = null; }
        });
        persistNow(); renderRecipes();
        if (view.tab === 'gelato' || view.tab === 'sorbet') renderCalculator(view.tab);
        toast(`Backup importado: ${state.recipes.length} receita(s) e ${state.customIngredients.length} ingrediente(s) personalizado(s).`, 'success');
      } catch (err) {
        toast('Não foi possível importar: o arquivo não parece ser um backup válido do Seu Gelato.', 'error');
      }
      $('#importFile').value = '';
    };
    reader.onerror = () => toast('Não foi possível ler o arquivo escolhido.', 'error');
    reader.readAsText(file, 'utf-8');
  }

  /* ------------------------------- eventos globais ---------------------------- */
  function bindEvents() {
    // Navegação por abas (desktop, mobile e marca)
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) { setTab(tabBtn.dataset.tab); return; }
      const goTab = e.target.closest('[data-go-tab]');
      if (goTab) { e.preventDefault(); setTab(goTab.dataset.goTab); }
    });

    // Header autosave etc. — eventos da calculadora (delegação)
    $('#calculatorMount').addEventListener('click', (e) => {
      const add = e.target.closest('[data-action="add-ingredient"]');
      if (add) { openIngredientModal(); return; }
      const remove = e.target.closest('[data-action="remove-row"]');
      if (remove) { removeRow(Number(remove.dataset.index)); return; }
      const swap = e.target.closest('[data-action="swap-row"]');
      if (swap) { openSwapModal(Number(swap.dataset.index)); return; }
      if (e.target.closest('#btnNewRecipe')) { newRecipe(); return; }
      if (e.target.closest('#btnDeleteDraft')) {
        const draft = state.drafts[currentMode()];
        if (draft.source === 'saved' && draft.sourceId) deleteRecipe(draft.sourceId);
        else if (draft.source === 'model' && draft.sourceId) deleteModel(draft.sourceId);
        return;
      }
      if (e.target.closest('#btnSaveRecipe')) { openSaveModal(false); return; }
      if (e.target.closest('#btnScaleQuick')) { openScaleModal(); return; }
      if (e.target.closest('#btnPrintRecipe')) { openPrintPreview(); return; }
    });
    $('#calculatorMount').addEventListener('input', (e) => {
      const mode = currentMode();
      const draft = state.drafts[mode];
      if (e.target.id === 'recipeNameInput') {
        draft.name = e.target.value.slice(0, 80);
        persistDebounced();
        return;
      }
      if (e.target.classList.contains('ingredient-grams')) {
        const rowEl = e.target.closest('.ing-row');
        const idx = Number(rowEl.dataset.rowIndex);
        const row = draft.rows[idx];
        if (!row) return;
        const raw = e.target.value;
        let n = Logic.toNumber(raw, 0);
        if (n < 0 || !Number.isFinite(n)) n = 0;
        row.grams = n;
        persistDebounced();
        refreshCalculatorLive(mode);
      }
    });
    $('#calculatorMount').addEventListener('change', (e) => {
      if (e.target.classList.contains('ingredient-grams')) {
        const n = Math.max(0, Logic.toNumber(e.target.value, 0));
        if (!Number.isFinite(n)) e.target.value = '0';
        else if (String(e.target.value).trim() === '' || n < 0) e.target.value = '0';
      }
    });
    $('#calculatorMount').addEventListener('keydown', (e) => {
      if (e.target.id === 'recipeNameInput' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
    });

    // Modais: fechar por botão, clique no fundo e Escape
    document.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-close]');
      if (closer) { closeModal(closer.dataset.close); return; }
      if (e.target.classList.contains('modal-overlay')) { closeModal(e.target.id); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && anyModalOpen()) { e.preventDefault(); closeTopModal(); }
      // atalho de busca quando não estiver digitando
      if (e.key === '/' && !anyModalOpen() && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        if (view.tab === 'receitas') { e.preventDefault(); $('#recipeSearch').focus(); }
      }
    });

    // Biblioteca de ingredientes
    $('#ingredientSearch').addEventListener('input', (e) => { view.ingredientSearch = e.target.value; renderIngredientLibrary(); });
    $('#ingredientCategories').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-ingredient-category]');
      if (!chip) return;
      view.ingredientCategory = chip.dataset.ingredientCategory;
      renderIngredientCategories(); renderIngredientLibrary();
    });
    $('#ingredientList').addEventListener('click', (e) => {
      const edit = e.target.closest('[data-edit-ingredient]');
      if (edit) { openCustomModal(edit.dataset.editIngredient); return; }
      const add = e.target.closest('[data-add-id]');
      if (!add || add.disabled) return;
      if (view.swapIndex != null) swapIngredient(view.swapIndex, add.dataset.addId);
      else addIngredient(add.dataset.addId);
    });
    $('#btnNewCustom').addEventListener('click', () => openCustomModal(null));
    $('#btnDoPrint').addEventListener('click', printRecipeSheet);
    $('#customForm').addEventListener('input', updateCustomPreview);
    $('#customForm').addEventListener('change', updateCustomPreview);
    $('#customForm').addEventListener('submit', submitCustomForm);
    $('#btnResetCustom').addEventListener('click', resetCustomIngredient);
    $('#confirmOk').addEventListener('click', () => settleConfirm(true));
    $('#confirmCancel').addEventListener('click', () => settleConfirm(false));
    $('#btnSaveAsNew').addEventListener('click', () => {
      const nameInput = $('#saveName');
      if (nameInput.value.trim() === state.drafts[view.saveMode].name) nameInput.value = nameInput.value.trim() + ' (nova versão)';
      attemptSave(true);
    });

    // Salvar e escalar
    $('#saveForm').addEventListener('submit', (e) => { e.preventDefault(); attemptSave(false); });
    $('#scaleForm').addEventListener('submit', applyScale);
    // Receitas: busca, filtros e ações dos cartões
    $('#recipeSearch').addEventListener('input', (e) => { view.recipeSearch = e.target.value; renderRecipes(); });
    $('#recipeFilters').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      view.recipeFilter = chip.dataset.filter;
      $$('#recipeFilters .filter-chip').forEach((b) => b.classList.toggle('is-active', b === chip));
      renderRecipes();
    });
    $('#panel-receitas').addEventListener('click', (e) => {
      const open = e.target.closest('[data-open-recipe]');
      if (open) { openRecipe(open.dataset.openRecipe, open.dataset.openModel === '1'); return; }
      const dup = e.target.closest('[data-duplicate-recipe]');
      if (dup) { duplicateRecipe(dup.dataset.duplicateRecipe, dup.dataset.dupModel === '1'); return; }
      const del = e.target.closest('[data-delete-recipe]');
      if (del) { deleteRecipe(del.dataset.deleteRecipe); return; }
      const delModel = e.target.closest('[data-delete-model]');
      if (delModel) { deleteModel(delModel.dataset.deleteModel); return; }
      if (e.target.closest('[data-restore-models]')) { restoreModels(); return; }
      if (e.target.closest('[data-scroll-models]')) { $('#modelsTitle').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (e.target.closest('[data-clear-recipe-filters]')) { clearRecipeFilters(); return; }
    });
    $('#btnExportRecipes').addEventListener('click', exportRecipes);
    $('#btnImportRecipes').addEventListener('click', () => $('#importFile').click());
    $('#importFile').addEventListener('change', (e) => importRecipesFile(e.target.files && e.target.files[0]));

    // hash da URL para links diretos às abas
    window.addEventListener('hashchange', () => {
      const tab = location.hash.replace('#', '');
      if (TABS.includes(tab) && tab !== view.tab) setTab(tab, { updateHash: false });
    });
  }

  function cloneMobileNav() {
    const main = $('.main-nav');
    const mobile = $('#mobileNav');
    if (main && mobile) {
      mobile.innerHTML = main.innerHTML;
      // a barra móvel é uma cópia visual: não pode repetir os ids da navegação desktop
      mobile.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    let hadController = !!navigator.serviceWorker.controller;
    let reloadingForUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // A primeira instalação não deve recarregar a página.
      if (!hadController) { hadController = true; return; }
      if (reloadingForUpdate) return;
      reloadingForUpdate = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((registration) => {
        const checkForUpdate = () => {
          if (document.visibilityState === 'visible') registration.update().catch(() => {});
        };
        // Ao voltar para o app, ao recuperar a internet e a cada 30 minutos,
        // procura uma publicação nova. O service worker assume e atualiza a tela.
        document.addEventListener('visibilitychange', checkForUpdate);
        window.addEventListener('online', checkForUpdate);
        setInterval(checkForUpdate, 30 * 60 * 1000);
      }).catch(() => {});
    });
  }

  function attachManifest() {
    // O navegador bloqueia a leitura do manifest em file:// por CORS.
    // O HTML é usado tanto aberto direto quanto hospedado; o manifest só faz sentido via HTTP(S).
    if (!/^https?:$/.test(location.protocol)) return;
    if (document.querySelector('link[rel="manifest"]')) return;
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = 'manifest.webmanifest';
    document.head.appendChild(link);
  }

  function init() {
    cloneMobileNav();
    initCustomFormOptions();
    bindEvents();
    attachManifest();
    registerServiceWorker();
    const fromHash = location.hash.replace('#', '');
    // A abertura normal do app é sempre a página editorial inicial.
    // Um hash explícito (#gelato, #receitas etc.) continua abrindo a seção pedida.
    let initial = TABS.includes(fromHash) ? fromHash : 'inicio';
    setTab(initial, { updateHash: false, scroll: false });
    setAutosave('saved');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
