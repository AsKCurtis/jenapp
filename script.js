// JANET APPIAH Herbal Shop - Sales Record System
// Main JavaScript Application

// Global Variables
let salesRecords = [];
let editingId = null;
let profitChart = null;
let currentViewMode = 'date'; // 'date', 'week', 'month', 'year'
let customItems = {}; // Store custom items with their prices

// Item Prices Database
const defaultItemPrices = {
    "Taabea Mix": { costPrice: 23, sellingPrice: 30 },
    "3P Garlic Mix": { costPrice: 38, sellingPrice: 45 },
    "Haccer MIx": { costPrice: 34, sellingPrice: 40 },
    "Kongo Ointiment": { costPrice: 16, sellingPrice: 20 },
    "Impresser Caps": { costPrice: 70, sellingPrice: 100 },
    "Chochoo Soap": { costPrice: 10, sellingPrice: 15 },
    "Gifas Caps": { costPrice: 28, sellingPrice: 35 },
    "Lucky V. Care": { costPrice: 12, sellingPrice: 18 },
    "Masada": { costPrice: 25, sellingPrice: 32 }
};

// Combined item prices (default + custom)
let itemPrices = { ...defaultItemPrices };

// DOM Elements
const loginContainer = document.getElementById('loginContainer');
const mainApp = document.getElementById('mainApp');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const salesForm = document.getElementById('salesForm');
const salesTableBody = document.getElementById('salesTableBody');
const noRecords = document.getElementById('noRecords');
const confirmModal = document.getElementById('confirmModal');
const confirmMessage = document.getElementById('confirmMessage');
const confirmYes = document.getElementById('confirmYes');
const confirmNo = document.getElementById('confirmNo');

// Login Elements
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('togglePassword');
const eyeIcon = document.getElementById('eyeIcon');

// Form Elements
const dateInput = document.getElementById('date');
const itemSelectInput = document.getElementById('itemSelect');
const itemNameInput = document.getElementById('itemName');
const quantityInput = document.getElementById('quantity');
const costPriceInput = document.getElementById('costPrice');
const sellingPriceInput = document.getElementById('sellingPrice');
const totalCostInput = document.getElementById('totalCost');
const totalRevenueFieldInput = document.getElementById('totalRevenueField');
const profitInput = document.getElementById('profit');

// Dashboard Elements
const dailyRevenueEl = document.getElementById('dailyRevenue');
const dailyProfitEl = document.getElementById('dailyProfit');
const totalRevenueEl = document.getElementById('totalRevenue');
const totalProfitEl = document.getElementById('totalProfit');

// Search and Filter Elements
const searchInput = document.getElementById('searchInput');
const filterDateInput = document.getElementById('filterDate');
const clearFilterBtn = document.getElementById('clearFilterBtn');

// Action Buttons
const exportCsvBtn = document.getElementById('exportCsvBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const toggleChartBtn = document.getElementById('toggleChartBtn');
const chartSection = document.getElementById('chartSection');

// Monthly Summary
const monthlySummaryContent = document.getElementById('monthlySummaryContent');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (isLoggedIn()) {
        showMainApp();
    } else {
        showLogin();
    }

    // Set today's date as default
    dateInput.valueAsDate = new Date();

    // Load sales records from localStorage
    loadSalesRecords();
    
    // Load custom items from localStorage
    loadCustomItems();
    
    // Event Listeners
    setupEventListeners();
    
    // Update dashboard
    updateDashboard();
    
    // Render table
    renderTable();
    
    // Update monthly summary
    updateMonthlySummary();
});

// Setup Event Listeners
function setupEventListeners() {
    // Login Form
    loginForm.addEventListener('submit', handleLogin);
    
    // Password Toggle
    togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Sales Form
    salesForm.addEventListener('submit', handleSalesSubmit);
    
    // Item Selection
    itemSelectInput.addEventListener('change', handleItemSelectChange);
    itemNameInput.addEventListener('input', handleCustomItemInput);
    
    // Form Calculations
    quantityInput.addEventListener('input', calculateTotals);
    costPriceInput.addEventListener('input', calculateTotals);
    sellingPriceInput.addEventListener('input', calculateTotals);
    
    // Search and Filter
    searchInput.addEventListener('input', handleSearch);
    filterDateInput.addEventListener('change', handleFilter);
    clearFilterBtn.addEventListener('click', clearFilters);
    
    // Action Buttons
    exportCsvBtn.addEventListener('click', exportToCSV);
    clearAllBtn.addEventListener('click', confirmClearAll);
    toggleChartBtn.addEventListener('click', toggleChart);
    
    // View Selector Buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', handleViewChange);
    });
    
    // Modal
    confirmYes.addEventListener('click', confirmAction);
    confirmNo.addEventListener('click', closeModal);
}

// Login Functions
function isLoggedIn() {
    return localStorage.getItem('herbalShopLoggedIn') === 'true';
}

function showLogin() {
    loginContainer.style.display = 'flex';
    mainApp.style.display = 'none';
}

function showMainApp() {
    loginContainer.style.display = 'none';
    mainApp.style.display = 'block';
}

function togglePasswordVisibility() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Toggle eye icon SVG
    const eyeIcon = document.getElementById('eyeIcon');
    if (type === 'text') {
        eyeIcon.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20.07a10.07 10.07 0 0 1-5.94-2.13M14.12 14.12a10.07 10.07 0 0 1 0 2.13 10.07 10.07 0 0 1 2.13-2.13M9.88 9.88a3 3 0 0 1-4.24 4.24L3.76 15.76a3 3 0 0 1 4.24-4.24l1.88-1.88a3 3 0 0 1 4.24 4.24l1.88 1.88"/>
            </svg>
        `;
    } else {
        eyeIcon.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4-8-11-8-11 8z"/>
                <circle cx="12" cy="12" r="3"/>
            </svg>
        `;
    }
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication (in production, use proper authentication)
    if (username === 'admin' && password === 'herbal123') {
        localStorage.setItem('herbalShopLoggedIn', 'true');
        showMainApp();
    } else {
        alert('Invalid username or password. Try admin/herbal123');
    }
}

function handleLogout() {
    localStorage.setItem('herbalShopLoggedIn', 'false');
    showLogin();
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// Sales Form Functions
function handleItemSelectChange() {
    const selectedItem = itemSelectInput.value;
    
    if (selectedItem === 'custom') {
        // Show text input, hide dropdown
        itemSelectInput.style.display = 'none';
        itemNameInput.style.display = 'block';
        itemNameInput.focus();
        
        // Clear prices for custom items
        costPriceInput.value = '';
        sellingPriceInput.value = '';
        calculateTotals();
    } else if (selectedItem && itemPrices[selectedItem]) {
        // Auto-populate prices for selected items
        costPriceInput.value = itemPrices[selectedItem].costPrice;
        sellingPriceInput.value = itemPrices[selectedItem].sellingPrice;
        
        // Set text input value and hide it
        itemNameInput.value = selectedItem;
        itemNameInput.style.display = 'none';
        
        // Calculate totals
        calculateTotals();
    } else {
        // Clear everything
        itemNameInput.value = '';
        itemNameInput.style.display = 'none';
        itemSelectInput.style.display = 'block';
        costPriceInput.value = '';
        sellingPriceInput.value = '';
        calculateTotals();
    }
}

function handleCustomItemInput() {
    // For custom items, prices are entered manually
    // Just recalculate totals when quantity changes
    calculateTotals();
}

function handleItemSelection() {
    // This function is kept for backward compatibility
    // but the main logic is now in handleItemSelectChange
    handleItemSelectChange();
}

function calculateTotals() {
    const quantity = parseFloat(quantityInput.value) || 0;
    const costPrice = parseFloat(costPriceInput.value) || 0;
    const sellingPrice = parseFloat(sellingPriceInput.value) || 0;
    
    const totalCost = quantity * costPrice;
    const totalRevenue = quantity * sellingPrice;
    const profit = totalRevenue - totalCost;
    
    totalCostInput.value = totalCost.toFixed(2);
    totalRevenueFieldInput.value = totalRevenue.toFixed(2);
    profitInput.value = profit.toFixed(2);
}

function handleSalesSubmit(e) {
    e.preventDefault();
    
    const itemName = itemNameInput.value.trim();
    const costPrice = parseFloat(costPriceInput.value);
    const sellingPrice = parseFloat(sellingPriceInput.value);
    
    // Save custom item if it doesn't exist in default items
    if (!defaultItemPrices[itemName] && itemSelectInput.value === 'custom') {
        addCustomItem(itemName, costPrice, sellingPrice);
    }
    
    const saleData = {
        id: editingId || Date.now().toString(),
        date: dateInput.value,
        itemName: itemName,
        quantity: parseInt(quantityInput.value),
        costPrice: costPrice,
        sellingPrice: sellingPrice,
        totalCost: parseFloat(totalCostInput.value),
        totalRevenue: parseFloat(totalRevenueFieldInput.value),
        profit: parseFloat(profitInput.value)
    };
    
    if (editingId) {
        // Update existing record
        const index = salesRecords.findIndex(record => record.id === editingId);
        if (index !== -1) {
            salesRecords[index] = saleData;
        }
        editingId = null;
        salesForm.querySelector('button[type="submit"]').textContent = 'Add Sale Record';
    } else {
        // Add new record
        salesRecords.push(saleData);
    }
    
    // Save to localStorage
    saveSalesRecords();
    
    // Reset form
    salesForm.reset();
    dateInput.valueAsDate = new Date();
    
    // Reset dual input system
    itemSelectInput.style.display = 'block';
    itemNameInput.style.display = 'none';
    
    calculateTotals();
    
    // Update UI
    renderTable();
    updateDashboard();
    updateMonthlySummary();
}

// Table Functions
function renderTable(filteredRecords = null) {
    const recordsToRender = filteredRecords || salesRecords;
    
    if (recordsToRender.length === 0) {
        salesTableBody.innerHTML = '';
        noRecords.style.display = 'block';
        return;
    }
    
    noRecords.style.display = 'none';
    
    let tableHTML = '';
    
    switch(currentViewMode) {
        case 'date':
            tableHTML = renderByDate(recordsToRender);
            break;
        case 'week':
            tableHTML = renderByWeek(recordsToRender);
            break;
        case 'month':
            tableHTML = renderByMonth(recordsToRender);
            break;
        case 'year':
            tableHTML = renderByYear(recordsToRender);
            break;
        default:
            tableHTML = renderByDate(recordsToRender);
    }
    
    salesTableBody.innerHTML = tableHTML;
}

function renderByDate(recordsToRender) {
    // Group records by date
    const groupedByDate = {};
    recordsToRender.forEach(record => {
        if (!groupedByDate[record.date]) {
            groupedByDate[record.date] = [];
        }
        groupedByDate[record.date].push(record);
    });
    
    // Sort dates in descending order (newest first)
    const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b) - new Date(a));
    
    let tableHTML = '';
    
    sortedDates.forEach(date => {
        const dayRecords = groupedByDate[date];
        
        // Calculate daily totals
        const dailyRevenue = dayRecords.reduce((sum, record) => sum + record.totalRevenue, 0);
        const dailyProfit = dayRecords.reduce((sum, record) => sum + record.profit, 0);
        const dailyQuantity = dayRecords.reduce((sum, record) => sum + record.quantity, 0);
        
        // Add date header row
        tableHTML += `
            <tr class="date-header">
                <td colspan="9">
                    <strong>📅 ${formatDate(date)}</strong>
                    <span class="date-summary"> | ${dayRecords.length} items | Qty: ${dailyQuantity} | Revenue: ₵${dailyRevenue.toFixed(2)} | Profit: ₵${dailyProfit.toFixed(2)}</span>
                </td>
            </tr>
        `;
        
        // Add records for this date
        dayRecords.forEach(record => {
            tableHTML += `
                <tr>
                    <td></td>
                    <td>${record.itemName}</td>
                    <td>${record.quantity}</td>
                    <td>₵${record.costPrice.toFixed(2)}</td>
                    <td>₵${record.sellingPrice.toFixed(2)}</td>
                    <td>₵${record.totalCost.toFixed(2)}</td>
                    <td>₵${record.totalRevenue.toFixed(2)}</td>
                    <td>₵${record.profit.toFixed(2)}</td>
                    <td class="actions">
                        <button class="btn-edit" onclick="editRecord('${record.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteRecord('${record.id}')">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        // Add daily total row
        tableHTML += `
            <tr class="daily-total">
                <td colspan="5"><strong>Daily Total for ${formatDate(date)}:</strong></td>
                <td><strong>₵${dayRecords.reduce((sum, record) => sum + record.totalCost, 0).toFixed(2)}</strong></td>
                <td><strong>₵${dailyRevenue.toFixed(2)}</strong></td>
                <td><strong>₵${dailyProfit.toFixed(2)}</strong></td>
                <td></td>
            </tr>
        `;
    });
    
    return tableHTML;
}

function renderByWeek(recordsToRender) {
    // Group records by week
    const groupedByWeek = {};
    recordsToRender.forEach(record => {
        const weekKey = getWeekKey(record.date);
        if (!groupedByWeek[weekKey]) {
            groupedByWeek[weekKey] = [];
        }
        groupedByWeek[weekKey].push(record);
    });
    
    // Sort weeks in descending order
    const sortedWeeks = Object.keys(groupedByWeek).sort((a, b) => {
        const weekA = parseInt(a.split('-W')[1]);
        const yearA = parseInt(a.split('-')[0]);
        const weekB = parseInt(b.split('-W')[1]);
        const yearB = parseInt(b.split('-')[0]);
        
        if (yearA !== yearB) return yearB - yearA;
        return weekB - weekA;
    });
    
    let tableHTML = '';
    
    sortedWeeks.forEach(weekKey => {
        const weekRecords = groupedByWeek[weekKey];
        
        // Calculate weekly totals
        const weeklyRevenue = weekRecords.reduce((sum, record) => sum + record.totalRevenue, 0);
        const weeklyProfit = weekRecords.reduce((sum, record) => sum + record.profit, 0);
        const weeklyQuantity = weekRecords.reduce((sum, record) => sum + record.quantity, 0);
        
        // Add week header row
        tableHTML += `
            <tr class="week-header">
                <td colspan="9">
                    <strong>📆 Week ${weekKey}</strong>
                    <span class="date-summary"> | ${weekRecords.length} items | Qty: ${weeklyQuantity} | Revenue: ₵${weeklyRevenue.toFixed(2)} | Profit: ₵${weeklyProfit.toFixed(2)}</span>
                </td>
            </tr>
        `;
        
        // Add records for this week
        weekRecords.forEach(record => {
            tableHTML += `
                <tr>
                    <td>${formatDate(record.date)}</td>
                    <td>${record.itemName}</td>
                    <td>${record.quantity}</td>
                    <td>₵${record.costPrice.toFixed(2)}</td>
                    <td>₵${record.sellingPrice.toFixed(2)}</td>
                    <td>₵${record.totalCost.toFixed(2)}</td>
                    <td>₵${record.totalRevenue.toFixed(2)}</td>
                    <td>₵${record.profit.toFixed(2)}</td>
                    <td class="actions">
                        <button class="btn-edit" onclick="editRecord('${record.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteRecord('${record.id}')">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        // Add weekly total row
        tableHTML += `
            <tr class="weekly-total">
                <td colspan="5"><strong>Weekly Total for ${weekKey}:</strong></td>
                <td><strong>₵${weekRecords.reduce((sum, record) => sum + record.totalCost, 0).toFixed(2)}</strong></td>
                <td><strong>₵${weeklyRevenue.toFixed(2)}</strong></td>
                <td><strong>₵${weeklyProfit.toFixed(2)}</strong></td>
                <td></td>
            </tr>
        `;
    });
    
    return tableHTML;
}

function renderByMonth(recordsToRender) {
    // Group records by month
    const groupedByMonth = {};
    recordsToRender.forEach(record => {
        const monthKey = record.date.substring(0, 7); // YYYY-MM
        if (!groupedByMonth[monthKey]) {
            groupedByMonth[monthKey] = [];
        }
        groupedByMonth[monthKey].push(record);
    });
    
    // Sort months in descending order
    const sortedMonths = Object.keys(groupedByMonth).sort((a, b) => new Date(b) - new Date(a));
    
    let tableHTML = '';
    
    sortedMonths.forEach(monthKey => {
        const monthRecords = groupedByMonth[monthKey];
        
        // Calculate monthly totals
        const monthlyRevenue = monthRecords.reduce((sum, record) => sum + record.totalRevenue, 0);
        const monthlyProfit = monthRecords.reduce((sum, record) => sum + record.profit, 0);
        const monthlyQuantity = monthRecords.reduce((sum, record) => sum + record.quantity, 0);
        
        // Add month header row
        tableHTML += `
            <tr class="month-header">
                <td colspan="9">
                    <strong>📋 ${formatMonth(monthKey)}</strong>
                    <span class="date-summary"> | ${monthRecords.length} items | Qty: ${monthlyQuantity} | Revenue: ₵${monthlyRevenue.toFixed(2)} | Profit: ₵${monthlyProfit.toFixed(2)}</span>
                </td>
            </tr>
        `;
        
        // Add records for this month
        monthRecords.forEach(record => {
            tableHTML += `
                <tr>
                    <td>${formatDate(record.date)}</td>
                    <td>${record.itemName}</td>
                    <td>${record.quantity}</td>
                    <td>₵${record.costPrice.toFixed(2)}</td>
                    <td>₵${record.sellingPrice.toFixed(2)}</td>
                    <td>₵${record.totalCost.toFixed(2)}</td>
                    <td>₵${record.totalRevenue.toFixed(2)}</td>
                    <td>₵${record.profit.toFixed(2)}</td>
                    <td class="actions">
                        <button class="btn-edit" onclick="editRecord('${record.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteRecord('${record.id}')">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        // Add monthly total row
        tableHTML += `
            <tr class="monthly-total">
                <td colspan="5"><strong>Monthly Total for ${formatMonth(monthKey)}:</strong></td>
                <td><strong>₵${monthRecords.reduce((sum, record) => sum + record.totalCost, 0).toFixed(2)}</strong></td>
                <td><strong>₵${monthlyRevenue.toFixed(2)}</strong></td>
                <td><strong>₵${monthlyProfit.toFixed(2)}</strong></td>
                <td></td>
            </tr>
        `;
    });
    
    return tableHTML;
}

function renderByYear(recordsToRender) {
    // Group records by year
    const groupedByYear = {};
    recordsToRender.forEach(record => {
        const yearKey = record.date.substring(0, 4); // YYYY
        if (!groupedByYear[yearKey]) {
            groupedByYear[yearKey] = [];
        }
        groupedByYear[yearKey].push(record);
    });
    
    // Sort years in descending order
    const sortedYears = Object.keys(groupedByYear).sort((a, b) => b - a);
    
    let tableHTML = '';
    
    sortedYears.forEach(yearKey => {
        const yearRecords = groupedByYear[yearKey];
        
        // Calculate yearly totals
        const yearlyRevenue = yearRecords.reduce((sum, record) => sum + record.totalRevenue, 0);
        const yearlyProfit = yearRecords.reduce((sum, record) => sum + record.profit, 0);
        const yearlyQuantity = yearRecords.reduce((sum, record) => sum + record.quantity, 0);
        
        // Add year header row
        tableHTML += `
            <tr class="year-header">
                <td colspan="9">
                    <strong>📊 Year ${yearKey}</strong>
                    <span class="date-summary"> | ${yearRecords.length} items | Qty: ${yearlyQuantity} | Revenue: ₵${yearlyRevenue.toFixed(2)} | Profit: ₵${yearlyProfit.toFixed(2)}</span>
                </td>
            </tr>
        `;
        
        // Add records for this year
        yearRecords.forEach(record => {
            tableHTML += `
                <tr>
                    <td>${formatDate(record.date)}</td>
                    <td>${record.itemName}</td>
                    <td>${record.quantity}</td>
                    <td>₵${record.costPrice.toFixed(2)}</td>
                    <td>₵${record.sellingPrice.toFixed(2)}</td>
                    <td>₵${record.totalCost.toFixed(2)}</td>
                    <td>₵${record.totalRevenue.toFixed(2)}</td>
                    <td>₵${record.profit.toFixed(2)}</td>
                    <td class="actions">
                        <button class="btn-edit" onclick="editRecord('${record.id}')">Edit</button>
                        <button class="btn-delete" onclick="deleteRecord('${record.id}')">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        // Add yearly total row
        tableHTML += `
            <tr class="yearly-total">
                <td colspan="5"><strong>Yearly Total for ${yearKey}:</strong></td>
                <td><strong>₵${yearRecords.reduce((sum, record) => sum + record.totalCost, 0).toFixed(2)}</strong></td>
                <td><strong>₵${yearlyRevenue.toFixed(2)}</strong></td>
                <td><strong>₵${yearlyProfit.toFixed(2)}</strong></td>
                <td></td>
            </tr>
        `;
    });
    
    return tableHTML;
}

function editRecord(id) {
    const record = salesRecords.find(r => r.id === id);
    if (!record) return;
    
    // Populate form with record data
    dateInput.value = record.date;
    itemNameInput.value = record.itemName;
    quantityInput.value = record.quantity;
    costPriceInput.value = record.costPrice;
    sellingPriceInput.value = record.sellingPrice;
    
    calculateTotals();
    
    // Set editing mode
    editingId = id;
    salesForm.querySelector('button[type="submit"]').textContent = 'Update Record';
    
    // Scroll to form
    salesForm.scrollIntoView({ behavior: 'smooth' });
}

function deleteRecord(id) {
    confirmMessage.textContent = 'Are you sure you want to delete this record?';
    confirmModal.style.display = 'flex';
    
    confirmYes.onclick = function() {
        salesRecords = salesRecords.filter(record => record.id !== id);
        saveSalesRecords();
        renderTable();
        updateDashboard();
        updateMonthlySummary();
        closeModal();
    };
}

// Search and Filter Functions
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredRecords = salesRecords.filter(record => 
        record.itemName.toLowerCase().includes(searchTerm)
    );
    renderTable(filteredRecords);
}

function handleFilter() {
    const filterDate = filterDateInput.value;
    if (!filterDate) {
        renderTable();
        return;
    }
    
    const filteredRecords = salesRecords.filter(record => 
        record.date === filterDate
    );
    renderTable(filteredRecords);
}

function clearFilters() {
    searchInput.value = '';
    filterDateInput.value = '';
    renderTable();
}

// Dashboard Functions
function updateDashboard() {
    const today = new Date().toISOString().split('T')[0];
    
    const todayRecords = salesRecords.filter(record => record.date === today);
    const dailyRevenue = todayRecords.reduce((sum, record) => sum + record.totalRevenue, 0);
    const dailyProfit = todayRecords.reduce((sum, record) => sum + record.profit, 0);
    
    const totalRevenue = salesRecords.reduce((sum, record) => sum + record.totalRevenue, 0);
    const totalProfit = salesRecords.reduce((sum, record) => sum + record.profit, 0);
    
    dailyRevenueEl.textContent = `₵${dailyRevenue.toFixed(2)}`;
    dailyProfitEl.textContent = `₵${dailyProfit.toFixed(2)}`;
    totalRevenueEl.textContent = `₵${totalRevenue.toFixed(2)}`;
    totalProfitEl.textContent = `₵${totalProfit.toFixed(2)}`;
}

// Monthly Summary Functions
function updateMonthlySummary() {
    const monthlyData = {};
    
    salesRecords.forEach(record => {
        const month = record.date.substring(0, 7); // YYYY-MM
        if (!monthlyData[month]) {
            monthlyData[month] = {
                revenue: 0,
                profit: 0,
                count: 0
            };
        }
        monthlyData[month].revenue += record.totalRevenue;
        monthlyData[month].profit += record.profit;
        monthlyData[month].count += 1;
    });
    
    const sortedMonths = Object.keys(monthlyData).sort().reverse();
    
    if (sortedMonths.length === 0) {
        monthlySummaryContent.innerHTML = '<p>No monthly data available</p>';
        return;
    }
    
    monthlySummaryContent.innerHTML = sortedMonths.map(month => `
        <div class="monthly-item">
            <h4>${formatMonth(month)}</h4>
            <p><strong>Revenue:</strong> ₵${monthlyData[month].revenue.toFixed(2)}</p>
            <p><strong>Profit:</strong> ₵${monthlyData[month].profit.toFixed(2)}</p>
            <p><strong>Sales:</strong> ${monthlyData[month].count}</p>
        </div>
    `).join('');
}

// Chart Functions
function toggleChart() {
    if (chartSection.style.display === 'none') {
        showChart();
        chartSection.style.display = 'block';
        toggleChartBtn.textContent = '📊 Hide Chart';
    } else {
        chartSection.style.display = 'none';
        toggleChartBtn.textContent = '📈 Show Chart';
    }
}

function showChart() {
    const ctx = document.getElementById('profitChart').getContext('2d');
    
    // Prepare data for chart
    const monthlyData = {};
    salesRecords.forEach(record => {
        const month = record.date.substring(0, 7);
        if (!monthlyData[month]) {
            monthlyData[month] = { revenue: 0, profit: 0 };
        }
        monthlyData[month].revenue += record.totalRevenue;
        monthlyData[month].profit += record.profit;
    });
    
    const sortedMonths = Object.keys(monthlyData).sort();
    const labels = sortedMonths.map(month => formatMonth(month));
    const revenueData = sortedMonths.map(month => monthlyData[month].revenue);
    const profitData = sortedMonths.map(month => monthlyData[month].profit);
    
    // Destroy existing chart if it exists
    if (profitChart) {
        profitChart.destroy();
    }
    
    // Create new chart
    profitChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Revenue',
                    data: revenueData,
                    borderColor: '#4a7c28',
                    backgroundColor: 'rgba(74, 124, 40, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Profit',
                    data: profitData,
                    borderColor: '#6fa34d',
                    backgroundColor: 'rgba(111, 163, 77, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Monthly Revenue and Profit Trends'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₵' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

// Export Functions
function exportToCSV() {
    if (salesRecords.length === 0) {
        alert('No records to export');
        return;
    }
    
    // Create CSV content
    const headers = ['Date', 'Item Name', 'Quantity', 'Cost Price', 'Selling Price', 'Total Cost', 'Total Revenue', 'Profit'];
    const csvContent = [
        headers.join(','),
        ...salesRecords.map(record => [
            record.date,
            `"${record.itemName}"`,
            record.quantity,
            record.costPrice,
            record.sellingPrice,
            record.totalCost,
            record.totalRevenue,
            record.profit
        ].join(','))
    ].join('\n');
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `herbal_shop_sales_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Clear All Functions
function confirmClearAll() {
    if (salesRecords.length === 0) {
        alert('No records to clear');
        return;
    }
    
    confirmMessage.textContent = 'Are you sure you want to delete ALL records? This action cannot be undone.';
    confirmModal.style.display = 'flex';
    
    confirmYes.onclick = function() {
        salesRecords = [];
        saveSalesRecords();
        renderTable();
        updateDashboard();
        updateMonthlySummary();
        closeModal();
    };
}

// Modal Functions
function closeModal() {
    confirmModal.style.display = 'none';
}

function confirmAction() {
    // This function is called by the specific action handlers
}

// localStorage Functions
function saveSalesRecords() {
    localStorage.setItem('herbalShopSalesRecords', JSON.stringify(salesRecords));
}

function loadSalesRecords() {
    const stored = localStorage.getItem('herbalShopSalesRecords');
    if (stored) {
        salesRecords = JSON.parse(stored);
    }
}

// Utility Functions
function getWeekKey(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const firstDayOfYear = new Date(year, 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    return `${year}-W${weekNumber}`;
}

function handleViewChange(e) {
    // Remove active class from all buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('btn-primary', 'active');
        btn.classList.add('btn-secondary');
    });
    
    // Add active class to clicked button
    e.target.classList.remove('btn-secondary');
    e.target.classList.add('btn-primary', 'active');
    
    // Update current view mode
    currentViewMode = e.target.dataset.view;
    
    // Re-render table
    renderTable();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GH', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function formatMonth(monthString) {
    const [year, month] = monthString.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-GH', { 
        year: 'numeric', 
        month: 'long' 
    });
}

// Edit Record Function for Dual Input System
function editRecord(id) {
    const record = salesRecords.find(r => r.id === id);
    if (!record) return;
    
    // Populate form with record data
    dateInput.value = record.date;
    quantityInput.value = record.quantity;
    costPriceInput.value = record.costPrice;
    sellingPriceInput.value = record.sellingPrice;
    
    // Handle item selection for dual input
    if (itemPrices[record.itemName]) {
        // Item exists in dropdown
        itemSelectInput.value = record.itemName;
        itemNameInput.value = record.itemName;
        itemSelectInput.style.display = 'block';
        itemNameInput.style.display = 'none';
    } else {
        // Custom item
        itemSelectInput.value = 'custom';
        itemNameInput.value = record.itemName;
        itemSelectInput.style.display = 'none';
        itemNameInput.style.display = 'block';
    }
    
    calculateTotals();
    
    // Set editing mode
    editingId = id;
    salesForm.querySelector('button[type="submit"]').textContent = 'Update Record';
    
    // Scroll to form
    salesForm.scrollIntoView({ behavior: 'smooth' });
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target === confirmModal) {
        closeModal();
    }
}

// Custom Items localStorage Functions
function saveCustomItems() {
    localStorage.setItem('herbalShopCustomItems', JSON.stringify(customItems));
}

function loadCustomItems() {
    const stored = localStorage.getItem('herbalShopCustomItems');
    if (stored) {
        customItems = JSON.parse(stored);
        // Update itemPrices to include custom items
        itemPrices = { ...defaultItemPrices, ...customItems };
        updateDropdownOptions();
    }
}

function addCustomItem(itemName, costPrice, sellingPrice) {
    if (!defaultItemPrices[itemName]) {
        customItems[itemName] = { costPrice, sellingPrice };
        itemPrices[itemName] = { costPrice, sellingPrice };
        saveCustomItems();
        updateDropdownOptions();
    }
}

function updateDropdownOptions() {
    // Clear existing options except the first and custom option
    while (itemSelectInput.options.length > 1) {
        itemSelectInput.remove(1);
    }
    
    // Add all items (default + custom)
    const allItems = Object.keys(itemPrices).sort();
    allItems.forEach(item => {
        const option = document.createElement('option');
        option.value = item;
        option.textContent = item;
        itemSelectInput.appendChild(option);
    });
    
    // Add custom option at the end
    const customOption = document.createElement('option');
    customOption.value = 'custom';
    customOption.textContent = '-- Type Custom Item --';
    itemSelectInput.appendChild(customOption);
}
