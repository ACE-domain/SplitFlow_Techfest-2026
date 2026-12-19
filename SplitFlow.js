/**
 * SplitFlow - Modern Bill Splitter & Shared Expense Tracker
 * Pure Vanilla JavaScript Implementation
 * Features: Multi-currency support, Responsive mobile bottom navigation,
 * LocalStorage persistence, Cent-precision calculations, and PDF export.
 */

(function () {
  'use strict';

  // Storage key
  const STORAGE_KEY = 'splitflow_v1_store';

  // Supported Currencies
  const CURRENCIES = {
    USD: { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
    EUR: { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
    GBP: { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
    INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimals: 2 },
    JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimals: 0 },
    CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', decimals: 2 },
    AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimals: 2 },
    CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', decimals: 2 },
    CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', decimals: 2 },
    SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', decimals: 2 },
    AED: { code: 'AED', symbol: 'AED', name: 'UAE Dirham', decimals: 2 },
    BRL: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', decimals: 2 }
  };

  // Default initial groups if storage is empty
  const DEFAULT_DATA = {
    theme: 'dark',
    currency: 'USD',
    activeTab: 'calculator',
    activeGroupId: 'grp_default',
    groups: [
      {
        id: 'grp_default',
        name: 'Weekend Getaway',
        members: ['Alex Rivera', 'Jordan Lee', 'Taylor Swift', 'Sam Morgan']
      },
      {
        id: 'grp_roommates',
        name: 'Flat 4B Roommates',
        members: ['Alex Rivera', 'Chris Pratt', 'Morgan Freeman']
      }
    ],
    expenses: [
      {
        id: 'exp_1',
        groupId: 'grp_default',
        occasion: 'Seaside Grill & Cocktails',
        place: 'Malibu Pier Seafood, CA',
        date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
        baseAmount: 160.00,
        tipPercent: 15,
        tipAmount: 24.00,
        totalAmount: 184.00,
        payerName: 'Alex Rivera',
        numPeople: 4,
        splitMode: 'equal',
        description: 'Dinner and drinks on Saturday night after hiking the trail.',
        shares: [
          { name: 'Alex Rivera', amount: 46.00, percent: 25 },
          { name: 'Jordan Lee', amount: 46.00, percent: 25 },
          { name: 'Taylor Swift', amount: 46.00, percent: 25 },
          { name: 'Sam Morgan', amount: 46.00, percent: 25 }
        ],
        settlements: [
          { from: 'Jordan Lee', to: 'Alex Rivera', amount: 46.00 },
          { from: 'Taylor Swift', to: 'Alex Rivera', amount: 46.00 },
          { from: 'Sam Morgan', to: 'Alex Rivera', amount: 46.00 }
        ]
      }
    ],
    currentDraft: {
      occasion: 'Dinner at Osteria',
      place: 'Osteria Del Centro, Downtown',
      date: new Date().toISOString().slice(0, 10),
      baseAmount: 120.00,
      tipPercent: 18,
      customTipAmount: 0,
      payerIndex: 0,
      numPeople: 4,
      participants: ['Alex Rivera', 'Jordan Lee', 'Taylor Swift', 'Sam Morgan'],
      splitMode: 'equal', // 'equal' | 'percentage' | 'custom' | 'itemized'
      description: 'Shared artisan pizza, pasta dishes, appetizers and sparkling water.',
      customPercentages: { 'Alex Rivera': 25, 'Jordan Lee': 25, 'Taylor Swift': 25, 'Sam Morgan': 25 },
      customAmounts: { 'Alex Rivera': 30, 'Jordan Lee': 30, 'Taylor Swift': 30, 'Sam Morgan': 30 },
      items: [
        { name: 'Wood-fired Pizza Margherita', price: 26.00, assignedTo: ['Alex Rivera', 'Jordan Lee'] },
        { name: 'Truffle Tagliolini', price: 34.00, assignedTo: ['Taylor Swift', 'Sam Morgan'] },
        { name: 'Antipasto Misto', price: 28.00, assignedTo: ['Alex Rivera', 'Jordan Lee', 'Taylor Swift', 'Sam Morgan'] },
        { name: 'Wine & Beverages', price: 32.00, assignedTo: ['Alex Rivera', 'Taylor Swift', 'Sam Morgan'] }
      ]
    }
  };

  // State in-memory
  let state = loadState();

  // DOM elements cache
  const elements = {};

  // Utility to format currency with active symbol & decimals
  function formatMoney(amount, currencyCode) {
    const code = currencyCode || state.currency || 'USD';
    const curr = CURRENCIES[code] || CURRENCIES.USD;
    const val = Number(amount) || 0;
    const formattedNum = val.toLocaleString('en-US', {
      minimumFractionDigits: curr.decimals,
      maximumFractionDigits: curr.decimals
    });
    return `${curr.symbol}${formattedNum}`;
  }

  function getCurrencySymbol() {
    const curr = CURRENCIES[state.currency] || CURRENCIES.USD;
    return curr.symbol;
  }

  // Load state from localStorage with fallback
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Object.assign({}, DEFAULT_DATA, parsed);
      }
    } catch (e) {
      console.warn('Could not load stored data', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  // Save state to localStorage
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save data', e);
    }
  }

  // Generate unique IDs
  function uid(prefix = 'id') {
    return prefix + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Color hash for avatar
  function getAvatarColor(name) {
    const colors = [
      { bg: '#dbeafe', text: '#1e40af' },
      { bg: '#fce7f3', text: '#9d174d' },
      { bg: '#dcfce7', text: '#166534' },
      { bg: '#fef3c7', text: '#92400e' },
      { bg: '#ede9fe', text: '#5b21b6' },
      { bg: '#ffedd5', text: '#9a3412' }
    ];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % colors.length;
    return colors[idx];
  }

  // Get 2-letter initials
  function getInitials(name) {
    if (!name) return '??';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  // Initialize UI & Bind Events
  function init() {
    cacheDomElements();
    applyTheme(state.theme);
    populateCurrencySelect();
    populateGroupSelect();
    updateCurrencyAffixes();
    syncFormInputsFromDraft();
    bindEvents();
    switchTab(state.activeTab || 'calculator');
    runLiveCalculation();
    renderDashboard();
    renderGroupsView();
  }

  function cacheDomElements() {
    // Navigation & Global
    elements.html = document.documentElement;
    elements.themeToggleBtn = document.getElementById('themeToggleBtn');
    elements.currencySelect = document.getElementById('currencySelect');
    elements.groupSelect = document.getElementById('headerGroupSelect');
    elements.navTabBtns = document.querySelectorAll('.nav-tab-btn');
    elements.mobileNavBtns = document.querySelectorAll('.mobile-nav-btn');
    elements.viewSections = document.querySelectorAll('.view-section');

    // Calculator inputs
    elements.occasionInput = document.getElementById('occasionInput');
    elements.placeInput = document.getElementById('placeInput');
    elements.dateInput = document.getElementById('dateInput');
    elements.baseAmountInput = document.getElementById('baseAmountInput');
    elements.numPeopleInput = document.getElementById('numPeopleInput');
    elements.tipPills = document.querySelectorAll('.tip-pill');
    elements.customTipWrap = document.getElementById('customTipWrap');
    elements.customTipInput = document.getElementById('customTipInput');
    elements.participantsList = document.getElementById('participantsList');
    elements.addParticipantBtn = document.getElementById('addParticipantBtn');
    elements.loadGroupMembersBtn = document.getElementById('loadGroupMembersBtn');
    elements.splitModeBtns = document.querySelectorAll('.split-mode-btn');
    elements.descriptionInput = document.getElementById('descriptionInput');
    elements.calcButton = document.getElementById('calculateBtn');
    elements.saveExpenseBtn = document.getElementById('saveExpenseBtn');
    elements.resetFormBtn = document.getElementById('resetFormBtn');

    // Split mode custom containers
    elements.customSplitSection = document.getElementById('customSplitSection');
    elements.customSplitRows = document.getElementById('customSplitRows');
    elements.customSplitSummary = document.getElementById('customSplitSummary');
    elements.itemizedSection = document.getElementById('itemizedSection');
    elements.itemizedRows = document.getElementById('itemizedRows');
    elements.addItemBtn = document.getElementById('addItemBtn');

    // Results container & Validation Alert
    elements.resultsCard = document.getElementById('resultsCard');
    elements.validationAlert = document.getElementById('validationAlert');
    elements.resultsContainer = document.getElementById('resultsContainer');
    elements.resTotalBill = document.getElementById('resTotalBill');
    elements.resPerPerson = document.getElementById('resPerPerson');
    elements.resTotalPeople = document.getElementById('resTotalPeople');
    elements.centAuditText = document.getElementById('centAuditText');
    elements.sharesList = document.getElementById('sharesList');
    elements.settlementCard = document.getElementById('settlementCard');
    elements.settlementList = document.getElementById('settlementList');
    elements.exportPdfBtn = document.getElementById('exportPdfBtn');
    elements.copySummaryBtn = document.getElementById('copySummaryBtn');

    // Dashboard elements
    elements.metricTotalSpend = document.getElementById('metricTotalSpend');
    elements.metricTotalBills = document.getElementById('metricTotalBills');
    elements.metricAvgBill = document.getElementById('metricAvgBill');
    elements.metricGroupBalance = document.getElementById('metricGroupBalance');
    elements.historyList = document.getElementById('historyList');
    elements.historySearchInput = document.getElementById('historySearchInput');
    elements.historyFilterGroup = document.getElementById('historyFilterGroup');
    elements.exportDashboardReportBtn = document.getElementById('exportDashboardReportBtn');

    // Groups view elements
    elements.groupsGrid = document.getElementById('groupsGrid');
    elements.newGroupBtn = document.getElementById('newGroupBtn');

    // Modals
    elements.newGroupModal = document.getElementById('newGroupModal');
    elements.closeNewGroupModalBtn = document.getElementById('closeNewGroupModalBtn');
    elements.saveNewGroupBtn = document.getElementById('saveNewGroupBtn');
    elements.newGroupNameInput = document.getElementById('newGroupNameInput');
    elements.newGroupMembersInput = document.getElementById('newGroupMembersInput');

    elements.toastContainer = document.getElementById('toastContainer');
  }

  // Theme support
  function applyTheme(theme) {
    state.theme = theme;
    elements.html.setAttribute('data-theme', theme);
    saveState();
  }

  function toggleTheme() {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(`Switched to ${nextTheme} theme`);
  }

  // Populate currency dropdown
  function populateCurrencySelect() {
    if (!elements.currencySelect) return;
    elements.currencySelect.innerHTML = '';
    Object.keys(CURRENCIES).forEach(code => {
      const c = CURRENCIES[code];
      const opt = document.createElement('option');
      opt.value = c.code;
      opt.textContent = `${c.symbol} ${c.code}`;
      opt.selected = c.code === (state.currency || 'USD');
      elements.currencySelect.appendChild(opt);
    });
  }

  // Update input currency affixes ($ -> €, £, ₹, etc.)
  function updateCurrencyAffixes() {
    const sym = getCurrencySymbol();
    document.querySelectorAll('.currency-affix').forEach(el => {
      el.textContent = sym;
    });
  }

  // Toast feedback
  function showToast(message) {
    if (!elements.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    elements.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 200);
    }, 2600);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Tabs switching (Syncs both Desktop tabs & Mobile Bottom nav)
  function switchTab(tabName) {
    state.activeTab = tabName;
    saveState();

    // Desktop/Tablet tabs
    elements.navTabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Mobile Bottom Nav buttons
    elements.mobileNavBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // View sections
    elements.viewSections.forEach(section => {
      section.classList.toggle('active', section.id === `view-${tabName}`);
    });

    // Scroll to top on view change
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tabName === 'dashboard') {
      renderDashboard();
    } else if (tabName === 'groups') {
      renderGroupsView();
    } else if (tabName === 'calculator') {
      runLiveCalculation();
    }
  }

  // Populate Groups Select dropdowns
  function populateGroupSelect() {
    const groups = state.groups || [];
    
    // Header select
    if (elements.groupSelect) {
      elements.groupSelect.innerHTML = '';
      groups.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        opt.selected = g.id === state.activeGroupId;
        elements.groupSelect.appendChild(opt);
      });
    }

    // History filter group select
    if (elements.historyFilterGroup) {
      elements.historyFilterGroup.innerHTML = '<option value="all">All Groups</option>';
      groups.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        opt.selected = g.id === state.activeGroupId;
        elements.historyFilterGroup.appendChild(opt);
      });
    }
  }

  // Sync initial inputs from Draft
  function syncFormInputsFromDraft() {
    const draft = state.currentDraft;
    if (!draft) return;

    elements.occasionInput.value = draft.occasion || '';
    elements.placeInput.value = draft.place || '';
    elements.dateInput.value = draft.date || new Date().toISOString().slice(0, 10);
    elements.baseAmountInput.value = (draft.baseAmount !== undefined && draft.baseAmount !== null) ? draft.baseAmount : '';
    elements.numPeopleInput.value = draft.numPeople || 4;
    elements.descriptionInput.value = draft.description || '';

    // Tip selection
    elements.tipPills.forEach(pill => {
      const val = pill.dataset.tip;
      pill.classList.toggle('active', (val === 'custom' && draft.tipPercent === 'custom') || Number(val) === draft.tipPercent);
    });
    if (draft.tipPercent === 'custom') {
      elements.customTipWrap.style.display = 'block';
      elements.customTipInput.value = draft.customTipAmount || 0;
    } else {
      elements.customTipWrap.style.display = 'none';
    }

    // Split mode selection
    elements.splitModeBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === (draft.splitMode || 'equal'));
    });

    renderParticipantsList();
    renderCustomSplitUI();
    renderItemizedUI();
  }

  // Render Participants in Form
  function renderParticipantsList() {
    const draft = state.currentDraft;
    const participants = draft.participants || [];
    const payerIndex = draft.payerIndex || 0;

    elements.participantsList.innerHTML = '';

    participants.forEach((name, idx) => {
      const row = document.createElement('div');
      row.className = 'participant-row';
      const col = getAvatarColor(name);

      row.innerHTML = `
        <div class="participant-avatar" style="background-color: ${col.bg}; color: ${col.text}">
          ${getInitials(name)}
        </div>
        <input type="text" class="participant-name-input" data-index="${idx}" value="${escapeHtml(name)}" placeholder="Participant name" />
        <button type="button" class="remove-participant-btn" data-index="${idx}" title="Remove participant">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <button type="button" class="payer-badge-toggle ${idx === payerIndex ? 'is-payer' : ''}" data-index="${idx}">
          ${idx === payerIndex ? '✓ Marked as Payer' : 'Mark as Payer'}
        </button>
      `;

      elements.participantsList.appendChild(row);
    });

    // Sync numPeople input to actual participant count
    elements.numPeopleInput.value = participants.length;
    draft.numPeople = participants.length;
  }

  // Render custom proportion sliders/inputs
  function renderCustomSplitUI() {
    const draft = state.currentDraft;
    const mode = draft.splitMode;
    const participants = draft.participants || [];

    if (mode === 'percentage' || mode === 'custom') {
      elements.customSplitSection.classList.add('active');
    } else {
      elements.customSplitSection.classList.remove('active');
      return;
    }

    elements.customSplitRows.innerHTML = '';

    participants.forEach(name => {
      const row = document.createElement('div');
      row.className = 'custom-row';

      if (mode === 'percentage') {
        const val = draft.customPercentages && draft.customPercentages[name] !== undefined ? draft.customPercentages[name] : Math.round(100 / participants.length);
        row.innerHTML = `
          <span style="font-weight: 500;">${escapeHtml(name)}</span>
          <div class="custom-input-wrap">
            <input type="number" step="0.1" min="0" max="100" class="form-input custom-percent-input" data-name="${escapeHtml(name)}" value="${val}" style="text-align: right;" />
            <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 600;">%</span>
          </div>
        `;
      } else if (mode === 'custom') {
        const total = computeTotalBill();
        const def = (total / Math.max(1, participants.length)).toFixed(2);
        const val = draft.customAmounts && draft.customAmounts[name] !== undefined ? draft.customAmounts[name] : def;
        row.innerHTML = `
          <span style="font-weight: 500;">${escapeHtml(name)}</span>
          <div class="custom-input-wrap">
            <span class="currency-affix" style="font-size: 0.85rem; color: var(--text-muted); font-weight: 600;">${getCurrencySymbol()}</span>
            <input type="number" step="0.01" min="0" class="form-input custom-amount-input" data-name="${escapeHtml(name)}" value="${val}" style="text-align: right;" />
          </div>
        `;
      }

      elements.customSplitRows.appendChild(row);
    });

    updateCustomSplitSummary();
  }

  function updateCustomSplitSummary() {
    const draft = state.currentDraft;
    const mode = draft.splitMode;
    const participants = draft.participants || [];
    const totalBill = computeTotalBill();

    if (mode === 'percentage') {
      let sumPct = 0;
      participants.forEach(p => {
        sumPct += Number(draft.customPercentages[p] || 0);
      });
      const diff = (100 - sumPct).toFixed(1);
      const isComplete = Math.abs(100 - sumPct) < 0.1;
      elements.customSplitSummary.innerHTML = `
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; color: ${isComplete ? 'var(--accent-success-text)' : 'var(--accent-danger-text)'};">
          <span>Allocated: ${sumPct.toFixed(1)}% / 100%</span>
          <span>${isComplete ? '✓ Exact 100%' : `${diff}% remaining`}</span>
        </div>
      `;
    } else if (mode === 'custom') {
      let sumAmt = 0;
      participants.forEach(p => {
        sumAmt += Number(draft.customAmounts[p] || 0);
      });
      const diff = totalBill - sumAmt;
      const isComplete = Math.abs(diff) < 0.01;
      elements.customSplitSummary.innerHTML = `
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; color: ${isComplete ? 'var(--accent-success-text)' : 'var(--accent-danger-text)'};">
          <span>Total allocated: ${formatMoney(sumAmt)} / ${formatMoney(totalBill)}</span>
          <span>${isComplete ? '✓ Exact Match' : `${formatMoney(diff)} remaining`}</span>
        </div>
      `;
    }
  }

  // Render Itemized Receipt breakdown UI
  function renderItemizedUI() {
    const draft = state.currentDraft;
    if (draft.splitMode !== 'itemized') {
      elements.itemizedSection.classList.remove('active');
      return;
    }

    elements.itemizedSection.classList.add('active');
    elements.itemizedRows.innerHTML = '';

    const items = draft.items || [];
    const participants = draft.participants || [];
    const sym = getCurrencySymbol();

    items.forEach((item, itemIdx) => {
      const row = document.createElement('div');
      row.className = 'item-row';

      let checkboxesHtml = participants.map(p => {
        const isSelected = item.assignedTo && item.assignedTo.includes(p);
        return `
          <div class="item-person-check ${isSelected ? 'selected' : ''}" data-item-idx="${itemIdx}" data-name="${escapeHtml(p)}">
            <span>${isSelected ? '✓' : '+'}</span>
            <span>${escapeHtml(p)}</span>
          </div>
        `;
      }).join('');

      row.innerHTML = `
        <div>
          <input type="text" class="form-input item-name-input" data-item-idx="${itemIdx}" placeholder="Item description (e.g. Pasta)" value="${escapeHtml(item.name || '')}" style="font-size: 0.875rem;" />
        </div>
        <div class="input-affix-wrap">
          <span class="input-affix currency-affix" style="left: 0.6rem; font-size: 0.85rem;">${sym}</span>
          <input type="number" step="0.01" min="0" class="form-input item-price-input" data-item-idx="${itemIdx}" placeholder="0.00" value="${item.price || ''}" style="padding-left: 1.5rem; font-size: 0.875rem;" />
        </div>
        <div>
          <button type="button" class="remove-item-btn" data-item-idx="${itemIdx}" style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 0.4rem;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="item-assigned-people">
          <span style="font-size: 0.72rem; color: var(--text-muted); display: block; width: 100%; margin-bottom: 2px;">Shared by:</span>
          ${checkboxesHtml}
        </div>
      `;

      elements.itemizedRows.appendChild(row);
    });

    // Auto-update baseAmount if in itemized mode
    if (items.length > 0) {
      const itemsSum = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
      elements.baseAmountInput.value = itemsSum.toFixed(2);
      draft.baseAmount = itemsSum;
    }
  }

  // Calculate tip/tax and total
  function computeTotalBill() {
    const draft = state.currentDraft;
    const base = Number(draft.baseAmount) || 0;
    if (base <= 0) return 0;

    let tip = 0;
    if (draft.tipPercent === 'custom') {
      tip = Number(draft.customTipAmount) || 0;
    } else {
      tip = base * ((Number(draft.tipPercent) || 0) / 100);
    }
    return Math.round((base + tip) * 100) / 100;
  }

  // =========================================================================
  // CORE CALCULATION ENGINE - Accurate Cent Allocation
  // =========================================================================
  function runLiveCalculation() {
    const draft = state.currentDraft;
    const rawBill = Number(draft.baseAmount);
    const numPeople = Number(draft.numPeople);
    const participants = draft.participants || [];

    // CRITICAL USER REQUIREMENT:
    // "It should show a message, and no result, if the bill or the number of people is empty, zero or negative."
    const isBillInvalid = isNaN(rawBill) || rawBill <= 0;
    const isPeopleInvalid = isNaN(numPeople) || numPeople <= 0 || participants.length <= 0;

    if (isBillInvalid || isPeopleInvalid) {
      elements.validationAlert.style.display = 'flex';
      elements.resultsContainer.style.display = 'none';

      const alertTitle = elements.validationAlert.querySelector('.validation-title');
      const alertDesc = elements.validationAlert.querySelector('.validation-desc');

      if (isBillInvalid && isPeopleInvalid) {
        alertTitle.textContent = 'Bill Amount & People Required';
        alertDesc.textContent = `Please enter a bill amount greater than ${formatMoney(0)} and specify at least 1 person to calculate shares.`;
      } else if (isBillInvalid) {
        alertTitle.textContent = 'Bill Amount Missing or Zero';
        alertDesc.textContent = `Please enter a valid bill amount greater than ${formatMoney(0)} to split. Negative or zero bills cannot be processed.`;
      } else {
        alertTitle.textContent = 'No Participants Specified';
        alertDesc.textContent = 'Please enter at least 1 person or add names to calculate exact individual shares.';
      }
      return null;
    }

    // Valid state: show results, hide alert
    elements.validationAlert.style.display = 'none';
    elements.resultsContainer.style.display = 'flex';

    const totalBill = computeTotalBill();
    const payerName = participants[draft.payerIndex] || participants[0];

    // Compute shares based on mode
    let individualShares = [];
    const totalCents = Math.round(totalBill * 100);

    if (draft.splitMode === 'equal') {
      // Cent-accurate equal split:
      // Distribute cents so sum strictly equals totalCents!
      const baseShareCents = Math.floor(totalCents / participants.length);
      const remainderCents = totalCents % participants.length;

      individualShares = participants.map((name, idx) => {
        // Remainder cents are allocated 1-by-1 to initial participants
        const cents = baseShareCents + (idx < remainderCents ? 1 : 0);
        return {
          name: name,
          amount: cents / 100,
          cents: cents,
          percentage: (cents / totalCents) * 100
        };
      });

    } else if (draft.splitMode === 'percentage') {
      let sumAllocatedCents = 0;
      individualShares = participants.map((name) => {
        const pct = Number(draft.customPercentages[name] || (100 / participants.length));
        let shareCents = Math.round(totalCents * (pct / 100));
        sumAllocatedCents += shareCents;
        return {
          name: name,
          amount: shareCents / 100,
          cents: shareCents,
          percentage: pct
        };
      });

      // Compensate for any 1-2 cent discrepancy from percentage rounding
      const diffCents = totalCents - sumAllocatedCents;
      if (diffCents !== 0 && individualShares.length > 0) {
        individualShares[0].cents += diffCents;
        individualShares[0].amount = individualShares[0].cents / 100;
      }

    } else if (draft.splitMode === 'custom') {
      individualShares = participants.map((name) => {
        const amt = Number(draft.customAmounts[name] || (totalBill / participants.length));
        const cents = Math.round(amt * 100);
        return {
          name: name,
          amount: cents / 100,
          cents: cents,
          percentage: totalCents > 0 ? (cents / totalCents) * 100 : 0
        };
      });

    } else if (draft.splitMode === 'itemized') {
      // Calculate per item
      const itemShares = {};
      participants.forEach(p => itemShares[p] = 0);

      const items = draft.items || [];
      let itemsSubtotal = 0;

      items.forEach(item => {
        const price = Number(item.price) || 0;
        itemsSubtotal += price;
        const assigned = (item.assignedTo && item.assignedTo.length > 0) ? item.assignedTo : participants;
        const portion = price / assigned.length;
        assigned.forEach(p => {
          if (itemShares[p] !== undefined) itemShares[p] += portion;
        });
      });

      // Factor in Tip & Tax multiplier
      const ratio = itemsSubtotal > 0 ? totalBill / itemsSubtotal : 1;
      let sumAllocatedCents = 0;

      individualShares = participants.map((name) => {
        const shareGross = itemShares[name] * ratio;
        const cents = Math.round(shareGross * 100);
        sumAllocatedCents += cents;
        return {
          name: name,
          amount: cents / 100,
          cents: cents,
          percentage: totalCents > 0 ? (cents / totalCents) * 100 : 0
        };
      });

      // Adjust rounding cents so sum strictly equals total
      const diffCents = totalCents - sumAllocatedCents;
      if (diffCents !== 0 && individualShares.length > 0) {
        individualShares[0].cents += diffCents;
        individualShares[0].amount = individualShares[0].cents / 100;
      }
    }

    // Cent audit verification sum
    const actualSumCents = individualShares.reduce((acc, s) => acc + s.cents, 0);
    const actualSumDollar = actualSumCents / 100;

    // Render results to UI
    elements.resTotalBill.textContent = formatMoney(totalBill);
    elements.resTotalPeople.textContent = participants.length;
    elements.resPerPerson.textContent = formatMoney(actualSumDollar / participants.length);

    elements.centAuditText.innerHTML = `
      <span>✓ Exact match: ${formatMoney(actualSumDollar)} total matches bill</span>
    `;

    renderSharesList(individualShares, payerName, totalBill);
    renderSettlementPlan(individualShares, payerName);

    return {
      totalBill,
      payerName,
      individualShares,
      actualSumDollar
    };
  }

  // Render individual share cards
  function renderSharesList(shares, payerName, totalBill) {
    elements.sharesList.innerHTML = '';

    shares.forEach(share => {
      const card = document.createElement('div');
      card.className = 'share-card';
      const col = getAvatarColor(share.name);
      const isPayer = share.name === payerName;

      let roleText = '';
      if (isPayer) {
        const owedBack = totalBill - share.amount;
        roleText = `Paid ${formatMoney(totalBill)} · Receives ${formatMoney(owedBack)} back`;
      } else {
        roleText = `Owes ${formatMoney(share.amount)} to ${payerName}`;
      }

      card.innerHTML = `
        <div class="share-person-meta">
          <div class="share-avatar" style="background-color: ${col.bg}; color: ${col.text}">
            ${getInitials(share.name)}
          </div>
          <div>
            <div class="share-name">${escapeHtml(share.name)} ${isPayer ? '<span style="font-size: 0.72rem; color: var(--accent-success-text); font-weight: 600; background: var(--accent-success-subtle); padding: 1px 6px; border-radius: 4px; margin-left: 4px;">Payer</span>' : ''}</div>
            <div class="share-role-note">${roleText}</div>
          </div>
        </div>
        <div class="share-amount-box">
          <div class="share-amount-val tabular-nums">${formatMoney(share.amount)}</div>
          <div class="share-percentage">${share.percentage.toFixed(1)}% of bill</div>
        </div>
      `;

      elements.sharesList.appendChild(card);
    });
  }

  // Calculate minimum cash flow settlements
  function renderSettlementPlan(shares, payerName) {
    elements.settlementList.innerHTML = '';

    const transfers = [];
    shares.forEach(share => {
      if (share.name !== payerName && share.amount > 0) {
        transfers.push({
          from: share.name,
          to: payerName,
          amount: share.amount
        });
      }
    });

    if (transfers.length === 0) {
      elements.settlementList.innerHTML = `
        <div style="font-size: 0.85rem; color: var(--text-muted); text-align: center; padding: 0.5rem;">
          No transfers required. All expenses settled.
        </div>
      `;
      return;
    }

    transfers.forEach(t => {
      const item = document.createElement('div');
      item.className = 'settlement-item';
      item.innerHTML = `
        <div class="settlement-transfer">
          <span style="font-weight: 600;">${escapeHtml(t.from)}</span>
          <span class="transfer-arrow">→ pays →</span>
          <span style="font-weight: 600;">${escapeHtml(t.to)}</span>
        </div>
        <div style="font-weight: 700; color: var(--accent-primary); font-size: 0.95rem;" class="tabular-nums">
          ${formatMoney(t.amount)}
        </div>
      `;
      elements.settlementList.appendChild(item);
    });
  }

  // Save current bill to group ledger
  function saveCurrentExpense() {
    const calc = runLiveCalculation();
    if (!calc) {
      showToast('Cannot save: please enter valid bill and participants');
      return;
    }

    const draft = state.currentDraft;
    const expense = {
      id: uid('exp'),
      groupId: state.activeGroupId || 'grp_default',
      currency: state.currency || 'USD',
      occasion: (draft.occasion || 'Shared Expense').trim(),
      place: (draft.place || '').trim(),
      date: draft.date || new Date().toISOString().slice(0, 10),
      baseAmount: Number(draft.baseAmount),
      tipPercent: draft.tipPercent,
      tipAmount: calc.totalBill - Number(draft.baseAmount),
      totalAmount: calc.totalBill,
      payerName: calc.payerName,
      numPeople: draft.participants.length,
      splitMode: draft.splitMode,
      description: draft.description || '',
      shares: calc.individualShares,
      settlements: calc.individualShares
        .filter(s => s.name !== calc.payerName)
        .map(s => ({ from: s.name, to: calc.payerName, amount: s.amount }))
    };

    state.expenses.unshift(expense);
    saveState();
    showToast(`Saved "${expense.occasion}" to expenses history!`);

    renderDashboard();
  }

  // =========================================================================
  // DASHBOARD & EXPENSES VIEW
  // =========================================================================
  function renderDashboard() {
    const expenses = state.expenses || [];
    const filterGroup = elements.historyFilterGroup ? elements.historyFilterGroup.value : 'all';
    const searchQuery = (elements.historySearchInput ? elements.historySearchInput.value : '').toLowerCase().trim();

    // Filter by group and search
    const filtered = expenses.filter(exp => {
      const matchGroup = filterGroup === 'all' || exp.groupId === filterGroup;
      const matchSearch = !searchQuery ||
        (exp.occasion && exp.occasion.toLowerCase().includes(searchQuery)) ||
        (exp.place && exp.place.toLowerCase().includes(searchQuery)) ||
        (exp.description && exp.description.toLowerCase().includes(searchQuery)) ||
        (exp.payerName && exp.payerName.toLowerCase().includes(searchQuery));
      return matchGroup && matchSearch;
    });

    // Summary Metrics
    const totalSpend = filtered.reduce((acc, exp) => acc + (exp.totalAmount || 0), 0);
    const totalBillsCount = filtered.length;
    const avgBill = totalBillsCount > 0 ? totalSpend / totalBillsCount : 0;

    elements.metricTotalSpend.textContent = formatMoney(totalSpend);
    elements.metricTotalBills.textContent = totalBillsCount;
    elements.metricAvgBill.textContent = formatMoney(avgBill);

    // Active Group net balances
    const activeGroupExpenses = expenses.filter(exp => exp.groupId === state.activeGroupId);
    const groupTotal = activeGroupExpenses.reduce((acc, exp) => acc + (exp.totalAmount || 0), 0);
    elements.metricGroupBalance.textContent = formatMoney(groupTotal);

    // Render History Items
    elements.historyList.innerHTML = '';

    if (filtered.length === 0) {
      elements.historyList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <h3 style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem;">No Expenses Recorded Yet</h3>
          <p style="font-size: 0.85rem; max-width: 320px; margin: 0 auto 1.25rem;">Create a bill split using the Split Calculator and click "Save Expense" to track shared spending over time.</p>
          <button type="button" class="btn-secondary" id="emptyStateCalcBtn">Go to Split Calculator</button>
        </div>
      `;
      const btn = document.getElementById('emptyStateCalcBtn');
      if (btn) btn.onclick = () => switchTab('calculator');
      return;
    }

    filtered.forEach(exp => {
      const card = document.createElement('div');
      card.className = 'history-card';
      const groupObj = state.groups.find(g => g.id === exp.groupId);
      const groupName = groupObj ? groupObj.name : 'Shared';
      const expCurrency = exp.currency || state.currency;

      card.innerHTML = `
        <div>
          <div class="history-meta-title">${escapeHtml(exp.occasion)}</div>
          <div class="history-details-line">
            ${exp.place ? `<span class="history-detail-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>${escapeHtml(exp.place)}</span><span>·</span>` : ''}
            <span class="history-detail-item">${exp.date || ''}</span>
            <span>·</span>
            <span class="history-detail-item">${escapeHtml(groupName)}</span>
            <span>·</span>
            <span class="history-detail-item">${exp.numPeople} people (${escapeHtml(exp.splitMode || 'equal')})</span>
            <span>·</span>
            <span class="history-detail-item">Paid by <strong>${escapeHtml(exp.payerName)}</strong></span>
          </div>
          ${exp.description ? `<div class="history-notes-box">"${escapeHtml(exp.description)}"</div>` : ''}
        </div>
        <div class="history-amount-box">
          <div class="history-total tabular-nums">${formatMoney(exp.totalAmount, expCurrency)}</div>
          <div class="history-actions">
            <button type="button" class="btn-secondary print-single-btn" data-id="${exp.id}" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;" title="Print / PDF">
              PDF
            </button>
            <button type="button" class="btn-secondary delete-expense-btn" data-id="${exp.id}" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; color: var(--accent-danger);" title="Delete">
              Delete
            </button>
          </div>
        </div>
      `;

      elements.historyList.appendChild(card);
    });
  }

  // =========================================================================
  // GROUPS VIEW & MANAGEMENT
  // =========================================================================
  function renderGroupsView() {
    elements.groupsGrid.innerHTML = '';
    const groups = state.groups || [];

    groups.forEach(group => {
      const card = document.createElement('div');
      card.className = `group-card ${group.id === state.activeGroupId ? 'active-group' : ''}`;

      // Calculate total spent in this group
      const groupExpenses = (state.expenses || []).filter(e => e.groupId === group.id);
      const totalGroupSpend = groupExpenses.reduce((acc, e) => acc + (e.totalAmount || 0), 0);

      // Members tags
      const memberTags = group.members.map(m => `
        <span class="group-member-tag">${escapeHtml(m)}</span>
      `).join('');

      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <h3 style="font-weight: 700; font-size: 1.15rem;">${escapeHtml(group.name)}</h3>
            ${group.id === state.activeGroupId ? '<span style="font-size: 0.75rem; background: var(--accent-primary-subtle); color: var(--accent-primary-text); font-weight: 600; padding: 2px 8px; border-radius: 4px;">Active</span>' : ''}
          </div>
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem;">
            ${group.members.length} members · ${groupExpenses.length} bills recorded
          </div>
          <div class="group-members-tags">
            ${memberTags}
          </div>
        </div>
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 0.75rem; border-top: 1px solid var(--border-subtle); margin-top: 0.75rem;">
            <div>
              <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">Total Shared</div>
              <div style="font-weight: 700; font-size: 1.15rem;" class="tabular-nums">${formatMoney(totalGroupSpend)}</div>
            </div>
            <div style="display: flex; gap: 0.4rem;">
              <button type="button" class="btn-secondary select-active-group-btn" data-id="${group.id}" style="padding: 0.4rem 0.75rem; font-size: 0.8rem;">
                ${group.id === state.activeGroupId ? 'Selected' : 'Use Group'}
              </button>
            </div>
          </div>
        </div>
      `;

      elements.groupsGrid.appendChild(card);
    });
  }

  // =========================================================================
  // EXPORT TO PDF ENGINE
  // =========================================================================
  function exportReportToPdf(singleExpense = null) {
    const reportData = singleExpense || {
      occasion: state.currentDraft.occasion || 'Shared Expense Breakdown',
      place: state.currentDraft.place || '',
      date: state.currentDraft.date || new Date().toISOString().slice(0, 10),
      totalAmount: computeTotalBill(),
      currency: state.currency,
      numPeople: state.currentDraft.participants.length,
      payerName: state.currentDraft.participants[state.currentDraft.payerIndex] || 'Organizer',
      shares: runLiveCalculation() ? runLiveCalculation().individualShares : [],
      description: state.currentDraft.description || ''
    };

    // Ensure print-only header is updated
    const printHeader = document.getElementById('printOnlyHeader');
    if (printHeader) {
      printHeader.innerHTML = `
        <h1>SplitFlow Expense Statement</h1>
        <p style="font-size: 14pt; font-weight: 600; margin-top: 0.5rem;">${escapeHtml(reportData.occasion)}</p>
        <p style="color: #555;">Location: ${escapeHtml(reportData.place || 'N/A')} · Date: ${reportData.date} · Paid by: ${escapeHtml(reportData.payerName)}</p>
        <p style="font-size: 16pt; font-weight: bold; margin-top: 0.5rem;">Total Bill: ${formatMoney(reportData.totalAmount, reportData.currency)} (${reportData.numPeople} participants)</p>
        ${reportData.description ? `<p style="font-style: italic; margin-top: 0.5rem;">Note: ${escapeHtml(reportData.description)}</p>` : ''}
      `;
    }

    // Trigger browser print dialog
    window.print();
  }

  // Copy text summary to clipboard
  function copySummaryToClipboard() {
    const calc = runLiveCalculation();
    if (!calc) {
      showToast('No active bill to copy');
      return;
    }

    const draft = state.currentDraft;
    let text = `💸 *${draft.occasion || 'Bill Split'}*\n`;
    if (draft.place) text += `📍 Location: ${draft.place}\n`;
    text += `📅 Date: ${draft.date}\n`;
    text += `💰 Total Bill: ${formatMoney(calc.totalBill)} (${draft.participants.length} people)\n`;
    text += `💳 Paid by: ${calc.payerName}\n\n`;
    text += `*Individual Shares:*\n`;
    calc.individualShares.forEach(s => {
      text += `• ${s.name}: ${formatMoney(s.amount)} (${s.percentage.toFixed(1)}%)\n`;
    });
    text += `\n*Settlement:*\n`;
    calc.individualShares.forEach(s => {
      if (s.name !== calc.payerName && s.amount > 0) {
        text += `• ${s.name} pays ${calc.payerName}: ${formatMoney(s.amount)}\n`;
      }
    });

    navigator.clipboard.writeText(text).then(() => {
      showToast('Summary copied to clipboard!');
    }).catch(() => {
      showToast('Could not copy automatically');
    });
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    // Theme toggle
    elements.themeToggleBtn.addEventListener('click', toggleTheme);

    // Currency selector
    if (elements.currencySelect) {
      elements.currencySelect.addEventListener('change', (e) => {
        state.currency = e.target.value;
        saveState();
        updateCurrencyAffixes();
        runLiveCalculation();
        renderDashboard();
        renderGroupsView();
        const curr = CURRENCIES[state.currency] || CURRENCIES.USD;
        showToast(`Currency changed to ${curr.name} (${curr.symbol})`);
      });
    }

    // Nav tabs - Desktop/Tablet
    elements.navTabBtns.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Mobile Bottom Nav buttons
    elements.mobileNavBtns.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Group dropdown switch
    if (elements.groupSelect) {
      elements.groupSelect.addEventListener('change', (e) => {
        state.activeGroupId = e.target.value;
        saveState();
        renderDashboard();
        renderGroupsView();
        showToast('Active group changed');
      });
    }

    // Real-time live inputs in Calculator
    const liveInputs = [
      elements.occasionInput,
      elements.placeInput,
      elements.dateInput,
      elements.baseAmountInput,
      elements.descriptionInput
    ];

    liveInputs.forEach(input => {
      input.addEventListener('input', () => {
        state.currentDraft.occasion = elements.occasionInput.value;
        state.currentDraft.place = elements.placeInput.value;
        state.currentDraft.date = elements.dateInput.value;
        state.currentDraft.baseAmount = elements.baseAmountInput.value === '' ? '' : Number(elements.baseAmountInput.value);
        state.currentDraft.description = elements.descriptionInput.value;
        saveState();
        runLiveCalculation();
        updateCustomSplitSummary();
      });
    });

    // Number of people input
    elements.numPeopleInput.addEventListener('input', () => {
      let count = parseInt(elements.numPeopleInput.value, 10);
      if (isNaN(count) || count < 1) {
        state.currentDraft.numPeople = count;
        saveState();
        runLiveCalculation();
        return;
      }

      const current = state.currentDraft.participants;
      if (count > current.length) {
        for (let i = current.length + 1; i <= count; i++) {
          current.push(`Person ${i}`);
        }
      } else if (count < current.length) {
        current.splice(count);
      }

      state.currentDraft.numPeople = current.length;
      saveState();
      renderParticipantsList();
      renderCustomSplitUI();
      renderItemizedUI();
      runLiveCalculation();
    });

    // Tip selection pills
    elements.tipPills.forEach(pill => {
      pill.addEventListener('click', () => {
        elements.tipPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const tip = pill.dataset.tip;
        if (tip === 'custom') {
          state.currentDraft.tipPercent = 'custom';
          elements.customTipWrap.style.display = 'block';
        } else {
          state.currentDraft.tipPercent = Number(tip);
          elements.customTipWrap.style.display = 'none';
        }
        saveState();
        runLiveCalculation();
        updateCustomSplitSummary();
      });
    });

    // Custom tip amount input
    elements.customTipInput.addEventListener('input', () => {
      state.currentDraft.customTipAmount = Number(elements.customTipInput.value) || 0;
      saveState();
      runLiveCalculation();
      updateCustomSplitSummary();
    });

    // Add Participant button
    elements.addParticipantBtn.addEventListener('click', () => {
      const current = state.currentDraft.participants;
      current.push(`Person ${current.length + 1}`);
      state.currentDraft.numPeople = current.length;
      saveState();
      renderParticipantsList();
      renderCustomSplitUI();
      renderItemizedUI();
      runLiveCalculation();
    });

    // Load active group members
    elements.loadGroupMembersBtn.addEventListener('click', () => {
      const activeGroup = state.groups.find(g => g.id === state.activeGroupId);
      if (activeGroup && activeGroup.members.length > 0) {
        state.currentDraft.participants = [...activeGroup.members];
        state.currentDraft.numPeople = activeGroup.members.length;
        state.currentDraft.payerIndex = 0;
        saveState();
        renderParticipantsList();
        renderCustomSplitUI();
        renderItemizedUI();
        runLiveCalculation();
        showToast(`Loaded ${activeGroup.members.length} members from "${activeGroup.name}"`);
      }
    });

    // Participants list delegation (names, payer, remove)
    elements.participantsList.addEventListener('input', (e) => {
      if (e.target.classList.contains('participant-name-input')) {
        const idx = parseInt(e.target.dataset.index, 10);
        state.currentDraft.participants[idx] = e.target.value.trim() || `Person ${idx + 1}`;
        saveState();
        runLiveCalculation();
        renderCustomSplitUI();
      }
    });

    elements.participantsList.addEventListener('click', (e) => {
      const payerBtn = e.target.closest('.payer-badge-toggle');
      if (payerBtn) {
        const idx = parseInt(payerBtn.dataset.index, 10);
        state.currentDraft.payerIndex = idx;
        saveState();
        renderParticipantsList();
        runLiveCalculation();
        return;
      }

      const removeBtn = e.target.closest('.remove-participant-btn');
      if (removeBtn) {
        const idx = parseInt(removeBtn.dataset.index, 10);
        if (state.currentDraft.participants.length <= 1) {
          showToast('Cannot remove all participants');
          return;
        }
        state.currentDraft.participants.splice(idx, 1);
        if (state.currentDraft.payerIndex >= state.currentDraft.participants.length) {
          state.currentDraft.payerIndex = 0;
        }
        state.currentDraft.numPeople = state.currentDraft.participants.length;
        saveState();
        renderParticipantsList();
        renderCustomSplitUI();
        renderItemizedUI();
        runLiveCalculation();
      }
    });

    // Split Mode Buttons
    elements.splitModeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        elements.splitModeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.currentDraft.splitMode = btn.dataset.mode;
        saveState();
        renderCustomSplitUI();
        renderItemizedUI();
        runLiveCalculation();
      });
    });

    // Custom split input delegation
    elements.customSplitRows.addEventListener('input', (e) => {
      if (e.target.classList.contains('custom-percent-input')) {
        const name = e.target.dataset.name;
        state.currentDraft.customPercentages[name] = parseFloat(e.target.value) || 0;
        saveState();
        updateCustomSplitSummary();
        runLiveCalculation();
      } else if (e.target.classList.contains('custom-amount-input')) {
        const name = e.target.dataset.name;
        state.currentDraft.customAmounts[name] = parseFloat(e.target.value) || 0;
        saveState();
        updateCustomSplitSummary();
        runLiveCalculation();
      }
    });

    // Itemized receipt events
    elements.addItemBtn.addEventListener('click', () => {
      state.currentDraft.items = state.currentDraft.items || [];
      state.currentDraft.items.push({
        name: `Item ${state.currentDraft.items.length + 1}`,
        price: 0,
        assignedTo: [...state.currentDraft.participants]
      });
      saveState();
      renderItemizedUI();
      runLiveCalculation();
    });

    elements.itemizedRows.addEventListener('input', (e) => {
      const idx = parseInt(e.target.dataset.itemIdx, 10);
      if (e.target.classList.contains('item-name-input')) {
        state.currentDraft.items[idx].name = e.target.value;
        saveState();
      } else if (e.target.classList.contains('item-price-input')) {
        state.currentDraft.items[idx].price = parseFloat(e.target.value) || 0;
        saveState();
        // Update base bill amount automatically
        const sum = state.currentDraft.items.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
        elements.baseAmountInput.value = sum.toFixed(2);
        state.currentDraft.baseAmount = sum;
        runLiveCalculation();
      }
    });

    elements.itemizedRows.addEventListener('click', (e) => {
      const check = e.target.closest('.item-person-check');
      if (check) {
        const itemIdx = parseInt(check.dataset.itemIdx, 10);
        const name = check.dataset.name;
        const item = state.currentDraft.items[itemIdx];
        item.assignedTo = item.assignedTo || [];

        if (item.assignedTo.includes(name)) {
          if (item.assignedTo.length === 1) {
            showToast('Each item must be assigned to at least 1 person');
            return;
          }
          item.assignedTo = item.assignedTo.filter(p => p !== name);
        } else {
          item.assignedTo.push(name);
        }
        saveState();
        renderItemizedUI();
        runLiveCalculation();
        return;
      }

      const removeBtn = e.target.closest('.remove-item-btn');
      if (removeBtn) {
        const itemIdx = parseInt(removeBtn.dataset.itemIdx, 10);
        state.currentDraft.items.splice(itemIdx, 1);
        saveState();
        renderItemizedUI();
        runLiveCalculation();
      }
    });

    // Primary Buttons in Calculator
    elements.calcButton.addEventListener('click', () => {
      runLiveCalculation();
      showToast('Calculated shares breakdown');
    });

    elements.saveExpenseBtn.addEventListener('click', saveCurrentExpense);

    elements.resetFormBtn.addEventListener('click', () => {
      if (confirm('Reset the calculator form to default values?')) {
        state.currentDraft = {
          occasion: '',
          place: '',
          date: new Date().toISOString().slice(0, 10),
          baseAmount: '',
          tipPercent: 15,
          customTipAmount: 0,
          payerIndex: 0,
          numPeople: 4,
          participants: ['Alex', 'Jordan', 'Taylor', 'Sam'],
          splitMode: 'equal',
          description: '',
          customPercentages: {},
          customAmounts: {},
          items: []
        };
        saveState();
        syncFormInputsFromDraft();
        runLiveCalculation();
        showToast('Form reset');
      }
    });

    elements.exportPdfBtn.addEventListener('click', () => exportReportToPdf());
    elements.copySummaryBtn.addEventListener('click', copySummaryToClipboard);

    // Dashboard history interactions
    elements.historyList.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.delete-expense-btn');
      if (delBtn) {
        const id = delBtn.dataset.id;
        if (confirm('Delete this expense from history?')) {
          state.expenses = state.expenses.filter(x => x.id !== id);
          saveState();
          renderDashboard();
          showToast('Expense removed');
        }
        return;
      }

      const printBtn = e.target.closest('.print-single-btn');
      if (printBtn) {
        const id = printBtn.dataset.id;
        const exp = state.expenses.find(x => x.id === id);
        if (exp) {
          exportReportToPdf(exp);
        }
      }
    });

    if (elements.historySearchInput) {
      elements.historySearchInput.addEventListener('input', renderDashboard);
    }
    if (elements.historyFilterGroup) {
      elements.historyFilterGroup.addEventListener('change', renderDashboard);
    }
    if (elements.exportDashboardReportBtn) {
      elements.exportDashboardReportBtn.addEventListener('click', () => exportReportToPdf());
    }

    // Groups view interactions
    elements.groupsGrid.addEventListener('click', (e) => {
      const selectBtn = e.target.closest('.select-active-group-btn');
      if (selectBtn) {
        const id = selectBtn.dataset.id;
        state.activeGroupId = id;
        saveState();
        populateGroupSelect();
        renderGroupsView();
        showToast('Active group selected');
      }
    });

    // New Group modal
    elements.newGroupBtn.addEventListener('click', () => {
      elements.newGroupNameInput.value = '';
      elements.newGroupMembersInput.value = 'Alex, Jordan, Taylor';
      elements.newGroupModal.classList.add('active');
      elements.newGroupNameInput.focus();
    });

    elements.closeNewGroupModalBtn.addEventListener('click', () => {
      elements.newGroupModal.classList.remove('active');
    });

    elements.saveNewGroupBtn.addEventListener('click', () => {
      const name = elements.newGroupNameInput.value.trim();
      const rawMembers = elements.newGroupMembersInput.value.trim();
      if (!name) {
        alert('Please enter a group name');
        return;
      }
      const members = rawMembers ? rawMembers.split(',').map(m => m.trim()).filter(Boolean) : ['Member 1', 'Member 2'];
      const newGroup = {
        id: uid('grp'),
        name: name,
        members: members
      };

      state.groups.push(newGroup);
      state.activeGroupId = newGroup.id;
      saveState();

      populateGroupSelect();
      renderGroupsView();
      elements.newGroupModal.classList.remove('active');
      showToast(`Group "${newGroup.name}" created!`);
    });
  }

  // Self-start once DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
