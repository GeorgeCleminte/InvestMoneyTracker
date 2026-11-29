// IndexedDB Setup
let db;
const dbName = 'InvestMoneyTracker';
const storeName = 'investments';

class InvestmentApp {
    constructor() {
        this.initDB();
        this.setupEventListeners();
        this.setTodayDate();
    }

    // Initialize IndexedDB
    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(dbName, 1);

            request.onerror = () => {
                console.error('DB Error:', request.error);
                this.updateDBStatus('Error');
                reject(request.error);
            };

            request.onsuccess = () => {
                db = request.result;
                console.log('DB Initialized');
                this.updateDBStatus('Connected');
                this.loadInvestments();
                this.updateStatistics();
                resolve(db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(storeName)) {
                    const store = db.createObjectStore(storeName, { keyPath: 'id', autoIncrement: true });
                    store.createIndex('maturityDate', 'maturityDate', { unique: false });
                    store.createIndex('status', 'status', { unique: false });
                    console.log('DB Schema Created');
                }
            };
        });
    }

    // Setup Event Listeners
    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Form submission
        document.getElementById('addInvestmentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addInvestment();
        });

        // Modal close button
        document.querySelector('#detailsModal .close').addEventListener('click', () => {
            this.closeModal('detailsModal');
        });

        document.querySelector('#maturityModal .close').addEventListener('click', () => {
            this.closeModal('maturityModal');
        });

        // Modal outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    // Set today's date as default
    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('investDate').value = today;
    }

    // Switch Tab
    switchTab(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        document.getElementById(tabName).classList.add('active');
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        if (tabName === 'statistics') {
            this.updateStatistics();
        }
    }

    // Add Investment
    async addInvestment() {
        const amount = parseFloat(document.getElementById('amount').value);
        const date = document.getElementById('investDate').value;
        const interestRate = parseFloat(document.getElementById('interestRate').value);
        const notes = document.getElementById('notes').value;

        if (!amount || !date || !interestRate) {
            alert('Please fill all required fields');
            return;
        }

        const maturityDate = this.calculateMaturityDate(date);
        const maturityAmount = amount * (1 + interestRate / 100);

        const investment = {
            amount,
            date,
            maturityDate,
            interestRate,
            notes,
            maturityAmount,
            status: 'active',
            createdAt: new Date().toISOString(),
            remainingAmount: amount
        };

        try {
            await this.saveInvestment(investment);
            alert('Investment added successfully!');
            document.getElementById('addInvestmentForm').reset();
            this.setTodayDate();
            await this.loadInvestments();
            await this.updateStatistics();
            this.switchTab('investments');
        } catch (error) {
            console.error('Error adding investment:', error);
            alert('Error adding investment');
        }
    }

    // Save Investment to DB
    saveInvestment(investment) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(investment);

            request.onsuccess = () => {
                console.log('Investment saved:', request.result);
                resolve(request.result);
            };

            request.onerror = () => {
                console.error('Error saving investment:', request.error);
                reject(request.error);
            };
        });
    }

    // Load Investments
    async loadInvestments() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                const investments = request.result.sort((a, b) => {
                    return new Date(a.maturityDate) - new Date(b.maturityDate);
                });
                this.renderInvestments(investments);
                resolve(investments);
            };

            request.onerror = () => {
                console.error('Error loading investments:', request.error);
                reject(request.error);
            };
        });
    }

    // Render Investments
    renderInvestments(investments) {
        const listDiv = document.getElementById('investmentsList');

        if (investments.length === 0) {
            listDiv.innerHTML = '<p class="empty-state">No investments yet. Add one to get started!</p>';
            return;
        }

        listDiv.innerHTML = investments.map(inv => {
            const daysLeft = this.getDaysUntilMaturity(inv.maturityDate);
            const isMatured = daysLeft <= 0;

            return `
                <div class="investment-card ${isMatured ? 'matured' : ''}">
                    <h3>RON ${inv.amount.toFixed(2)}</h3>
                    <p><strong>Date:</strong> ${inv.date}</p>
                    <p><strong>Interest:</strong> ${inv.interestRate}%</p>
                    <p><strong>Maturity:</strong> ${inv.maturityDate}</p>
                    <p class="amount">🎯 ${inv.maturityAmount.toFixed(2)} RON</p>
                    ${inv.notes ? `<p><strong>Notes:</strong> ${inv.notes}</p>` : ''}
                    ${daysLeft > 0 ? `<p class="status active">Days until maturity: ${daysLeft}</p>` : ''}
                    ${isMatured ? `<p class="days-left">⚠️ MATURED - Action Required!</p>` : ''}
                    <div class="card-actions">
                        <button class="btn" onclick="app.showDetails(${inv.id})">Details</button>
                        ${isMatured ? `<button class="btn btn-primary" onclick="app.showMaturityOptions(${inv.id})">Handle</button>` : ''}
                        <button class="btn btn-secondary" onclick="app.deleteInvestment(${inv.id})">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Show Investment Details
    showDetails(id) {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            const inv = request.result;
            if (!inv) return;

            const content = `
                <p><strong>Amount:</strong> ${inv.amount.toFixed(2)} RON</p>
                <p><strong>Investment Date:</strong> ${inv.date}</p>
                <p><strong>Maturity Date:</strong> ${inv.maturityDate}</p>
                <p><strong>Interest Rate:</strong> ${inv.interestRate}%</p>
                <p><strong>Maturity Amount:</strong> ${inv.maturityAmount.toFixed(2)} RON</p>
                <p><strong>Total Earnings:</strong> ${(inv.maturityAmount - inv.amount).toFixed(2)} RON</p>
                <p><strong>Status:</strong> ${inv.status.toUpperCase()}</p>
                <p><strong>Created:</strong> ${new Date(inv.createdAt).toLocaleString()}</p>
                ${inv.notes ? `<p><strong>Notes:</strong> ${inv.notes}</p>` : ''}
            `;

            document.getElementById('detailsContent').innerHTML = content;
            this.showModal('detailsModal');
        };
    }

    // Show Maturity Options
    showMaturityOptions(id) {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            const inv = request.result;
            if (!inv) return;

            const content = `
                <p>Investment in <strong>${inv.date}</strong> has reached maturity!</p>
                <p><strong>Amount:</strong> ${inv.amount.toFixed(2)} RON</p>
                <p><strong>Interest Earned:</strong> ${(inv.maturityAmount - inv.amount).toFixed(2)} RON</p>
                <p><strong>Total Value:</strong> ${inv.maturityAmount.toFixed(2)} RON</p>
            `;

            document.getElementById('maturityContent').innerHTML = content;

            document.getElementById('withdrawAllBtn').onclick = () => {
                this.handleMaturity(id, 'withdraw_all');
            };

            document.getElementById('withdrawAmountBtn').onclick = () => {
                this.handleMaturity(id, 'withdraw_amount');
            };

            document.getElementById('keepInvestedBtn').onclick = () => {
                this.handleMaturity(id, 'keep_invested');
            };

            this.showModal('maturityModal');
        };
    }

    // Handle Maturity Action
    handleMaturity(id, action) {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            const inv = request.result;

            switch (action) {
                case 'withdraw_all':
                    inv.status = 'completed';
                    inv.remainingAmount = 0;
                    break;

                case 'withdraw_amount':
                    // Keep interest, reinvest it
                    const interestAmount = inv.maturityAmount - inv.amount;
                    inv.amount = interestAmount;
                    inv.remainingAmount = interestAmount;
                    inv.date = new Date().toISOString().split('T')[0];
                    inv.maturityDate = this.calculateMaturityDate(inv.date);
                    inv.maturityAmount = interestAmount * (1 + inv.interestRate / 100);
                    inv.status = 'active';
                    inv.createdAt = new Date().toISOString();
                    break;

                case 'keep_invested':
                    // Compound interest - new cycle
                    inv.maturityAmount = inv.maturityAmount * (1 + inv.interestRate / 100);
                    inv.date = new Date().toISOString().split('T')[0];
                    inv.maturityDate = this.calculateMaturityDate(inv.date);
                    inv.createdAt = new Date().toISOString();
                    break;
            }

            const updateRequest = store.put(inv);
            updateRequest.onsuccess = () => {
                alert(`Investment ${action.replace(/_/g, ' ')} successfully!`);
                this.closeModal('maturityModal');
                this.loadInvestments();
                this.updateStatistics();
            };
        };
    }

    // Delete Investment
    deleteInvestment(id) {
        if (!confirm('Are you sure you want to delete this investment?')) return;

        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => {
            alert('Investment deleted');
            this.loadInvestments();
            this.updateStatistics();
        };
    }

    // Update Statistics
    async updateStatistics() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                const investments = request.result;

                const totalInvested = investments
                    .filter(inv => inv.status !== 'completed')
                    .reduce((sum, inv) => sum + inv.amount, 0);

                const totalEarnings = investments
                    .filter(inv => inv.status === 'completed')
                    .reduce((sum, inv) => sum + (inv.maturityAmount - inv.amount), 0);

                const activeCount = investments.filter(inv => inv.status === 'active').length;

                document.getElementById('totalInvested').textContent = `${totalInvested.toFixed(2)} RON`;
                document.getElementById('totalEarnings').textContent = `${totalEarnings.toFixed(2)} RON`;
                document.getElementById('activeCount').textContent = activeCount;
                document.getElementById('totalCount').textContent = investments.length;
                document.getElementById('lastSync').textContent = new Date().toLocaleString();

                resolve();
            };

            request.onerror = reject;
        });
    }

    // Calculate Maturity Date (1 year from start date)
    calculateMaturityDate(startDate) {
        const date = new Date(startDate);
        date.setFullYear(date.getFullYear() + 1);
        return date.toISOString().split('T')[0];
    }

    // Get Days Until Maturity
    getDaysUntilMaturity(maturityDate) {
        const today = new Date();
        const maturity = new Date(maturityDate);
        const diffTime = maturity - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    // Show Modal
    showModal(modalId) {
        document.getElementById(modalId).classList.add('show');
    }

    // Close Modal
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('show');
    }

    // Update DB Status
    updateDBStatus(status) {
        document.getElementById('dbStatus').textContent = status;
    }
}

// Global App Instance
let app;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    app = new InvestmentApp();
});

// Helper Functions
function clearAllData() {
    if (!confirm('Are you sure? This will delete ALL investments!')) return;

    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => {
        alert('All data cleared');
        app.loadInvestments();
        app.updateStatistics();
    };
}

function exportData() {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => {
        const data = {
            exportDate: new Date().toISOString(),
            investments: request.result
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `investments_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    };
}

function showDatabaseContents() {
    const outputDiv = document.getElementById('databaseContents');
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => {
        const dataStr = JSON.stringify(request.result, null, 2);
        outputDiv.textContent = dataStr;
        outputDiv.style.display = 'block';
    };
}
