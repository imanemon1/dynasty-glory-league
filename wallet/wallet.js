// Storage Keys
const STORAGE_KEYS = {
  rionIncome: 'wallet_rion_income',
  tradingIncome: 'wallet_trading_income',
  expenses: 'wallet_expenses',
  usdRate: 'wallet_usd_rate',
  rateTime: 'wallet_rate_time'
};

let usdRate = 1; // Default fallback

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  fetchUSDRate();
  setupTabs();
  renderAll();
  setInterval(fetchUSDRate, 300000); // Update every 5 minutes
});

// 🌐 Fetch Live USD/IRR Rate
async function fetchUSDRate() {
  try {
    const response = await fetch('https://api.pricedb.ir/v1/currency/usd');
    const data = await response.json();
    
    if (data && data.rial) {
      usdRate = parseInt(data.rial);
      localStorage.setItem(STORAGE_KEYS.usdRate, usdRate);
      localStorage.setItem(STORAGE_KEYS.rateTime, new Date().toLocaleString('fa-IR'));
      updateRateDisplay();
    }
  } catch (err) {
    console.error('خطا در دریافت نرخ:', err);
    usdRate = parseInt(localStorage.getItem(STORAGE_KEYS.usdRate)) || 42000; // Fallback
  }
}

function updateRateDisplay() {
  const rateEl = document.getElementById('usdRate');
  const timeEl = document.getElementById('rateTime');
  
  rateEl.textContent = usdRate.toLocaleString('fa-IR') + ' ریال';
  timeEl.textContent = localStorage.getItem(STORAGE_KEYS.rateTime) || 'آپدیت شده';
}

// 💾 Data Management
function getTransactions(type) {
  const data = localStorage.getItem(STORAGE_KEYS[type]);
  return data ? JSON.parse(data) : [];
}

function saveTransaction(type, tx) {
  const list = getTransactions(type);
  tx.id = Date.now();
  tx.date = new Date().toLocaleString('fa-IR');
  list.unshift(tx);
  localStorage.setItem(STORAGE_KEYS[type], JSON.stringify(list));
}

// ✅ Add Rion Income
function addRionIncome() {
  const sales = parseFloat(document.getElementById('rionSales').value);
  const percent = parseFloat(document.getElementById('rionPercent').value);
  const note = document.getElementById('rionNote').value;
  
  if (!sales || sales <= 0 || !percent) {
    alert('لطفاً مبلغ و درصد را وارد کنید');
    return;
  }
  
  const earned = Math.round(sales * percent / 100);
  
  saveTransaction('rionIncome', {
    sales,
    percent,
    earned,
    note,
    type: 'rion'
  });
  
  document.getElementById('rionSales').value = '';
  document.getElementById('rionPercent').value = '';
  document.getElementById('rionNote').value = '';
  
  renderRionList();
  updateSummary();
}

// ✅ Add Trading Income
function addTradingIncome() {
  const amount = parseFloat(document.getElementById('tradingAmount').value);
  const type = document.getElementById('tradingType').value;
  const note = document.getElementById('tradingNote').value;
  
  if (!amount || amount <= 0) {
    alert('لطفاً مبلغ را وارد کنید');
    return;
  }
  
  saveTransaction('tradingIncome', {
    amount,
    type,
    note,
    sign: type === 'profit' ? 1 : -1
  });
  
  document.getElementById('tradingAmount').value = '';
  document.getElementById('tradingNote').value = '';
  
  renderTradingList();
  updateSummary();
}

// ✅ Add Expense
function addExpense() {
  const amount = parseFloat(document.getElementById('expenseAmount').value);
  const category = document.getElementById('expenseCategory').value;
  const note = document.getElementById('expenseNote').value;
  
  if (!amount || amount <= 0) {
    alert('لطفاً مبلغ را وارد کنید');
    return;
  }
  
  saveTransaction('expenses', {
    amount,
    category,
    note,
    type: 'expense'
  });
  
  document.getElementById('expenseAmount').value = '';
  document.getElementById('expenseNote').value = '';
  
  renderExpenseList();
  updateSummary();
}

// 📊 Render Functions
function renderRionList() {
  const list = getTransactions('rionIncome');
  const container = document.getElementById('rion-list');
  
  if (list.length === 0) {
    container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mu)">هنوز درآمدی ثبت نشده</div>';
    return;
  }
  
  container.innerHTML = list.map(tx => `
    <div class="tx-item">
      <div class="tx-info">
        <h4>فروش: ${tx.sales.toLocaleString('fa-IR')} ریال</h4>
        <p>درصد: ${tx.percent}% = ${tx.earned.toLocaleString('fa-IR')} ریال</p>
        ${tx.note ? `<span class="badge">${tx.note}</span>` : ''}
        <p style="margin-top:4px;font-size:10px;color:var(--mu)">${tx.date}</p>
      </div>
      <div class="tx-amount pos">+${tx.earned.toLocaleString('fa-IR')}</div>
    </div>
  `).join('');
}

function renderTradingList() {
  const list = getTransactions('tradingIncome');
  const container = document.getElementById('trading-list');
  
  if (list.length === 0) {
    container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mu)">هنوز معاملهای ثبت نشده</div>';
    return;
  }
  
  container.innerHTML = list.map(tx => `
    <div class="tx-item">
      <div class="tx-info">
        <h4>${tx.type === 'profit' ? '✓ سود' : '✗ زیان'}: ${tx.amount.toFixed(2)} USD</h4>
        <p>معادل: ${Math.round(tx.amount * usdRate).toLocaleString('fa-IR')} ریال</p>
        ${tx.note ? `<span class="badge">${tx.note}</span>` : ''}
        <p style="margin-top:4px;font-size:10px;color:var(--mu)">${tx.date}</p>
      </div>
      <div class="tx-amount ${tx.sign > 0 ? 'pos' : 'neg'}">${tx.sign > 0 ? '+' : '-'}${tx.amount.toFixed(2)}</div>
    </div>
  `).join('');
}

function renderExpenseList() {
  const list = getTransactions('expenses');
  const container = document.getElementById('expense-list');
  
  if (list.length === 0) {
    container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mu)">هنوز هزینهای ثبت نشده</div>';
    return;
  }
  
  const categoryNames = {
    food: '🍔 غذا',
    transport: '🚗 حمل‌ونقل',
    utility: '💡 قبض',
    health: '🏥 سلامت',
    other: '📌 دیگر'
  };
  
  container.innerHTML = list.map(tx => `
    <div class="tx-item">
      <div class="tx-info">
        <h4>${categoryNames[tx.category] || tx.category}</h4>
        <p>${tx.amount.toLocaleString('fa-IR')} ریال</p>
        ${tx.note ? `<span class="badge">${tx.note}</span>` : ''}
        <p style="margin-top:4px;font-size:10px;color:var(--mu)">${tx.date}</p>
      </div>
      <div class="tx-amount neg">-${tx.amount.toLocaleString('fa-IR')}</div>
    </div>
  `).join('');
}

function renderHistoryList() {
  const rion = getTransactions('rionIncome').map(t => ({...t, source: 'rion'}));
  const trading = getTransactions('tradingIncome').map(t => ({...t, source: 'trading'}));
  const expenses = getTransactions('expenses').map(t => ({...t, source: 'expense'}));
  
  const all = [...rion, ...trading, ...expenses].sort((a, b) => b.id - a.id);
  const container = document.getElementById('history-list');
  
  if (all.length === 0) {
    container.innerHTML = '<div style="padding:20px;text-align:center;color:var(--mu)">هیچ معاملهای ثبت نشده</div>';
    return;
  }
  
  container.innerHTML = all.map(tx => {
    let display = '';
    if (tx.source === 'rion') {
      display = `ری‌کالکشن: ${tx.earned.toLocaleString('fa-IR')} ریال`;
    } else if (tx.source === 'trading') {
      display = `${tx.type === 'profit' ? 'سود' : 'زیان'}: ${tx.amount.toFixed(2)} USD`;
    } else {
      display = `هزینه: ${tx.amount.toLocaleString('fa-IR')} ریال`;
    }
    
    return `
      <div class="tx-item">
        <div class="tx-info">
          <h4>${display}</h4>
          <p style="font-size:10px;color:var(--mu)">${tx.date}</p>
        </div>
      </div>
    `;
  }).join('');
}

function renderAll() {
  updateRateDisplay();
  renderRionList();
  renderTradingList();
  renderExpenseList();
  renderHistoryList();
  updateSummary();
}

// 📈 Summary Calculations
function updateSummary() {
  const rionList = getTransactions('rionIncome');
  const tradingList = getTransactions('tradingIncome');
  const expenseList = getTransactions('expenses');
  
  // Current month
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  // Calculate totals
  let rionTotal = 0, tradingUSD = 0, expenseTotal = 0;
  
  rionList.forEach(tx => {
    rionTotal += tx.earned;
  });
  
  tradingList.forEach(tx => {
    tradingUSD += tx.amount * tx.sign;
  });
  
  expenseList.forEach(tx => {
    expenseTotal += tx.amount;
  });
  
  // Convert to Rial equivalent
  const tradingRial = Math.round(tradingUSD * usdRate);
  const totalIncome = rionTotal + tradingRial;
  
  // Update UI
  document.getElementById('usdBalance').textContent = tradingUSD.toFixed(2);
  document.getElementById('irrBalance').textContent = rionTotal.toLocaleString('fa-IR');
  document.getElementById('monthIncome').textContent = totalIncome.toLocaleString('fa-IR');
  document.getElementById('monthExpense').textContent = expenseTotal.toLocaleString('fa-IR');
}

// Tabs
function setupTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
      
      btn.classList.add('active');
      document.getElementById(tab + '-tab').style.display = 'block';
    });
  });
}

// 📊 Parse Excel File
async function parseExcelFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // Search for income, debt, and USD values
    const result = extractAccountingData(data);
    displayAccountingResult(result);
    
  } catch (err) {
    console.error('خطا در پارس اکسل:', err);
    document.getElementById('accounting-result').innerHTML = `
      <div style="background:var(--card);border:1px solid #EF7380;border-radius:10px;padding:12px;color:#EF7380">
        ❌ خطا در خواندن فایل. لطفاً فایل معتبر اپلود کنید.
      </div>
    `;
  }
}

function extractAccountingData(data) {
  const result = {
    income: 0,
    debt: 0,
    usdBalance: 0,
    currentBalance: 0,
    rows: []
  };
  
  // Find column indices from header row (row 0)
  let amountColIdx = -1, balanceColIdx = -1;
  
  if (data.length > 0 && data[0]) {
    const headerRow = data[0];
    for (let j = 0; j < headerRow.length; j++) {
      const cellStr = String(headerRow[j]).toLowerCase().trim();
      if (cellStr === 'مبلغ') amountColIdx = j;
      if (cellStr.includes('مانده')) balanceColIdx = j;
    }
  }
  
  // Fallback: search in first 10 rows if columns not found
  if (amountColIdx === -1 || balanceColIdx === -1) {
    for (let i = 0; i < Math.min(data.length, 10); i++) {
      const row = data[i];
      if (!row) continue;
      for (let j = 0; j < row.length; j++) {
        const cellStr = String(row[j]).toLowerCase().trim();
        if (amountColIdx === -1 && cellStr.includes('مبلغ')) amountColIdx = j;
        if (balanceColIdx === -1 && cellStr.includes('مانده')) balanceColIdx = j;
      }
    }
  }
  
  // Extract data from rows
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row) continue;
    
    const rowStr = row.map(cell => String(cell || '').toLowerCase().trim()).join(' ');
    let amount = amountColIdx >= 0 && row[amountColIdx] ? parseFloat(row[amountColIdx]) || 0 : 0;
    
    // Update balance
    if (balanceColIdx >= 0 && row[balanceColIdx]) {
      const bal = parseFloat(row[balanceColIdx]);
      if (!isNaN(bal)) result.currentBalance = bal;
    }
    
    // Categorize transactions
    if (rowStr.includes('فاكتور فروش') || rowStr.includes('فاکتور فروش')) {
      result.income += Math.abs(amount);
      result.rows.push({ label: 'درآمد - فاکتور فروش', value: Math.abs(amount), unit: 'ریال' });
    } else if (rowStr.includes('پورسانت') || rowStr.includes('کمیسیون')) {
      result.income += Math.abs(amount);
      result.rows.push({ label: 'درآمد - پورسانت', value: Math.abs(amount), unit: 'ریال' });
    } else if (rowStr.includes('حقوق')) {
      result.debt += Math.abs(amount);
      result.rows.push({ label: 'بدهی - حقوق', value: Math.abs(amount), unit: 'ریال' });
    } else if (rowStr.includes('وام') || rowStr.includes('قرض')) {
      result.debt += Math.abs(amount);
      result.rows.push({ label: 'بدهی - وام', value: Math.abs(amount), unit: 'ریال' });
    }
  }
  
  return result;
}

function displayAccountingResult(result) {
  const container = document.getElementById('accounting-result');
  const netIncome = result.income - result.debt;
  const netIncomeRial = Math.round(netIncome + (result.usdBalance * usdRate));
  
  let html = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <div style="background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:12px;text-align:center">
        <div style="color:var(--mu);font-size:12px;margin-bottom:4px">درآمد</div>
        <div style="font-size:18px;font-weight:800;color:var(--pos);direction:ltr">${result.income.toLocaleString('fa-IR')} ریال</div>
      </div>
      
      <div style="background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:12px;text-align:center">
        <div style="color:var(--mu);font-size:12px;margin-bottom:4px">بدهی به شرکت</div>
        <div style="font-size:18px;font-weight:800;color:var(--neg);direction:ltr">-${result.debt.toLocaleString('fa-IR')} ریال</div>
      </div>
      
      <div style="background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:12px;text-align:center">
        <div style="color:var(--mu);font-size:12px;margin-bottom:4px">موجودی فعلی</div>
        <div style="font-size:18px;font-weight:800;color:var(--gold);direction:ltr">${Math.round(result.currentBalance).toLocaleString('fa-IR')} ریال</div>
      </div>
      
      <div style="background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:12px;text-align:center">
        <div style="color:var(--mu);font-size:12px;margin-bottom:4px">نرخ دلار</div>
        <div style="font-size:18px;font-weight:800;color:#2D7DFF;direction:ltr">${usdRate.toLocaleString('fa-IR')} ریال</div>
      </div>
    </div>
    
    <div style="background:var(--card);border:2px solid var(--gold);border-radius:10px;padding:14px;text-align:center;margin-bottom:16px">
      <div style="color:var(--mu);font-size:12px;margin-bottom:4px">💰 خالص درآمد (ریال)</div>
      <div style="font-size:24px;font-weight:800;color:var(--gold);direction:ltr">${netIncome.toLocaleString('fa-IR')}</div>
      <div style="font-size:14px;color:var(--gold);margin-top:4px">${(netIncome / 1000000).toFixed(2)} میلیون ریال</div>
    </div>
    
    <div style="background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:12px">
      <div style="color:var(--gold);font-size:12px;margin-bottom:8px">📋 تفکیک داده‌ها:</div>
      <div style="font-size:12px;line-height:1.8;color:var(--tx)">
        <div>✓ درآمد فاکتور: <strong>${result.income.toLocaleString('fa-IR')}</strong> ریال</div>
        <div>✗ بدهی (حقوق + وام): <strong>${result.debt.toLocaleString('fa-IR')}</strong> ریال</div>
        <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--ln)">
          <div>= خالص درآمد: <strong style="color:var(--gold)">${netIncome.toLocaleString('fa-IR')}</strong> ریال</div>
          <div>📊 موجودی فعلی: <strong style="color:var(--gold)">${Math.round(result.currentBalance).toLocaleString('fa-IR')}</strong> ریال</div>
        </div>
      </div>
    </div>
  `;
  
  container.innerHTML = html;
}

