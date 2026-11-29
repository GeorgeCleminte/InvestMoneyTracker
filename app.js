// Firebase Configuration
// IMPORTANT: Update with your Firebase web config from Firebase Console
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAQJWG0x0YJGE8hHZKRxLdHZnHJZnH3Zo0",
    authDomain: "investmoneytracker.firebaseapp.com",
    projectId: "investmoneytracker",
    storageBucket: "investmoneytracker.appspot.com",
    messagingSenderId: "117878570412061155268",
    appId: "1:117878570412061155268:web:a5c3f5e2b1d9e7c4f5a2b1d"
};

let firebaseDb;
let isFirebaseReady = false;

// Initialize Firebase
try {
    firebase.initializeApp(FIREBASE_CONFIG);
    firebaseDb = firebase.database();
    isFirebaseReady = true;
    console.log('Firebase Initialized');
} catch (error) {
    console.error('Firebase Error:', error);
    isFirebaseReady = false;
}

// Date Format Helpers - Convert between YYYY-MM-DD and DD/MM/YYYY
function dateToDisplayFormat(dateStr) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
}

function displayFormatToDate(displayStr) {
    if (!displayStr) return '';
    const [day, month, year] = displayStr.split('/');
    return `${year}-${month}-${day}`;
}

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
                this.updateDBStatus('Eroare');
                reject(request.error);
            };

            request.onsuccess = () => {
                db = request.result;
                console.log('DB Initialized');
                this.updateDBStatus('Conectat');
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

        document.querySelector('#editModal .close').addEventListener('click', () => {
            this.closeModal('editModal');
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
            alert('Completează toate câmpurile obligatorii');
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
            remainingAmount: amount,
            accumulatedProfit: 0  // Track profit from previous cycles
        };

        try {
            await this.saveInvestment(investment);
            alert('Investiție adăugată cu succes!');
            document.getElementById('addInvestmentForm').reset();
            this.setTodayDate();
            await this.loadInvestments();
            await this.updateStatistics();
            this.switchTab('investments');
        } catch (error) {
            console.error('Error adding investment:', error);
            alert('Eroare la adăugarea investiției');
        }
    }

    // Save Investment to DB
    saveInvestment(investment) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(investment);

            request.onsuccess = () => {
                const investmentId = request.result;
                console.log('Investment saved to IndexedDB:', investmentId);
                
                // Also save to Firebase
                if (isFirebaseReady) {
                    investment.id = investmentId;
                    firebaseDb.ref('investments/' + investmentId).set(investment)
                        .then(() => {
                            console.log('Investment synced to Firebase:', investmentId);
                            resolve(investmentId);
                        })
                        .catch(error => {
                            console.error('Firebase save error:', error);
                            resolve(investmentId); // Still resolve even if Firebase fails
                        });
                } else {
                    resolve(investmentId);
                }
            };

            request.onerror = () => {
                console.error('Error saving investment:', request.error);
                reject(request.error);
            };
        });
    }

    // Load Investments from Firebase (with sync)
    async loadInvestments() {
        // If Firebase is ready, load from Firebase instead
        if (isFirebaseReady) {
            return new Promise((resolve) => {
                firebaseDb.ref('investments').on('value', (snapshot) => {
                    const firebaseData = snapshot.val();
                    const investments = firebaseData ? Object.values(firebaseData) : [];
                    
                    // Clear local IndexedDB and sync with Firebase
                    this.syncFromFirebase(investments).then(() => {
                        resolve(investments);
                    });
                });
            });
        } else {
            // Fallback to IndexedDB only
            return this.loadFromIndexedDB();
        }
    }

    // Load from IndexedDB only
    loadFromIndexedDB() {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                const investments = request.result.sort((a, b) => {
                    return new Date(a.maturityDate) - new Date(b.maturityDate);
                });
                this.renderInvestments(investments);
                this.updateMaturityBadge(investments);
                this.checkAndAutoShowMaturity(investments);
                resolve(investments);
            };

            request.onerror = () => {
                console.error('Error loading investments:', request.error);
                reject(request.error);
            };
        });
    }

    // Sync Firebase data to IndexedDB
    syncFromFirebase(investments) {
        return new Promise((resolve) => {
            const transaction = db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const clearRequest = store.clear();

            clearRequest.onsuccess = () => {
                investments.forEach(inv => {
                    if (inv && inv.id) {
                        store.add(inv);
                    }
                });
                transaction.oncomplete = () => {
                    this.renderInvestments(investments);
                    this.updateMaturityBadge(investments);
                    this.checkAndAutoShowMaturity(investments);
                    this.updateStatistics();
                    resolve();
                };
            };
        });
    }

    // Get Matured Investments
    getMaturendInvestments(investments) {
        return investments.filter(inv => {
            const daysLeft = this.getDaysUntilMaturity(inv.maturityDate);
            return daysLeft <= 0 && inv.status === 'active';
        });
    }

    // Update Maturity Badge
    updateMaturityBadge(investments) {
        const maturedInvestments = this.getMaturendInvestments(investments);
        const badge = document.getElementById('maturityBadge');
        const badgeCount = badge.querySelector('.badge-count');

        if (maturedInvestments.length > 0) {
            badgeCount.textContent = maturedInvestments.length;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    }

    // Auto Show First Matured Investment
    checkAndAutoShowMaturity(investments) {
        const maturedInvestments = this.getMaturendInvestments(investments);
        if (maturedInvestments.length > 0) {
            // Auto-show first matured investment
            this.showMaturityOptions(maturedInvestments[0].id);
        }
    }

    // Render Investments
    renderInvestments(investments) {
        const listDiv = document.getElementById('investmentsList');

        if (investments.length === 0) {
            listDiv.innerHTML = '<p class="empty-state">Nicio investiție încă. Adaugă una pentru a începe!</p>';
            return;
        }

        const today = new Date().toISOString().split('T')[0];
        console.log('Rendering investments:', investments.length, investments);

        listDiv.innerHTML = investments.map((inv, idx) => {
            try {
                const daysLeft = this.getDaysUntilMaturity(inv.maturityDate);
                const isMatured = today >= inv.maturityDate;
                
                // Available = suma real disponibilă AZI
                const availableAmount = isMatured ? inv.maturityAmount : inv.amount;
                
                // Profit calculation
                const accumulatedProfit = inv.accumulatedProfit || 0;
                const currentCycleProfit = inv.maturityAmount - inv.amount;
                const displayProfit = isMatured ? currentCycleProfit : accumulatedProfit;
                
                // Possible Additional
                const possibleAdditionalEarning = inv.amount * (inv.interestRate / 100);

                const html = `
                    <div class="investment-card ${isMatured ? 'matured' : ''}">
                        <div class="card-actions">
                            <button class="btn" onclick="app.showEditModal(${inv.id})" title="Editează">✏️</button>
                            <button class="btn" onclick="app.showDetails(${inv.id})" title="Detalii">📝</button>
                            ${isMatured ? `<button class="btn btn-primary" onclick="app.showMaturityOptions(${inv.id})" title="Gestionar">Gestionar</button>` : ''}
                            <button class="btn" onclick="app.deleteInvestment(${inv.id})" title="Șterge">🗑️</button>
                        </div>
                        
                        <div class="card-main">
                            <div class="card-item compact">
                                <span class="card-label">💵 Suma</span>
                                <span class="card-value large">${inv.amount.toFixed(2)}</span>
                            </div>
                            
                            <div class="card-item compact">
                                <span class="card-label">📅 Perioada</span>
                                <span class="card-value">${dateToDisplayFormat(inv.date)}</span>
                                <span class="card-value" style="font-size: 11px;">→ ${dateToDisplayFormat(inv.maturityDate)}</span>
                            </div>
                            
                            <div class="card-item compact">
                                <span class="card-label">% Dobândă</span>
                                <span class="card-value large">${inv.interestRate}%</span>
                            </div>
                            
                            <div class="card-item compact">
                                <span class="card-label">🎯 Disponibil</span>
                                <span class="card-value amount">${availableAmount.toFixed(2)}</span>
                            </div>
                            
                            <div class="card-item compact">
                                <span class="card-label">📈 Profit</span>
                                <span class="card-value profit">+${displayProfit.toFixed(2)}</span>
                            </div>
                            
                            <div class="card-item compact">
                                <span class="card-label">💰 Posibil</span>
                                <span class="card-value additional-earning">+${possibleAdditionalEarning.toFixed(2)}</span>
                            </div>
                            
                            <div class="card-item compact">
                                ${daysLeft > 0 ? `<span class="status active">⏱️ ${daysLeft}z</span>` : ''}
                                ${isMatured ? `<span class="status matured">⚠️ MATURIZAT</span>` : ''}
                                ${inv.status === 'completed' ? `<span class="status completed">✅ RETRAS</span>` : ''}
                            </div>
                        </div>
                    </div>
                `;
                console.log('Investment', idx, ':', html);
                return html;
            } catch (error) {
                console.error('Error rendering investment', idx, ':', error, inv);
                return '';
            }
        }).join('');
    }

    // Export data to JSON file
    exportData() {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => {
            const investments = request.result;
            const dataStr = JSON.stringify(investments, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `InvestMoneyTracker_${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            URL.revokeObjectURL(url);
            console.log('Data exported successfully:', investments.length, 'investments');
        };
    }

    // Import data from JSON file
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                let investments = JSON.parse(e.target.result);
                
                // Daca e format vechi cu wrapper, extract investments array
                if (investments.investments && Array.isArray(investments.investments)) {
                    investments = investments.investments;
                }
                
                if (!Array.isArray(investments)) {
                    alert('Fisierul nu contine un array de investitii!');
                    return;
                }

                const transaction = db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                let count = 0;

                investments.forEach(inv => {
                    if (inv && inv.id) {
                        store.put(inv);  // put permite suprascriere daca ID exista
                        count++;
                    }
                });

                transaction.oncomplete = () => {
                    console.log('Data imported successfully:', count, 'investments');
                    alert('✅ ' + count + ' investitii importate cu succes!');
                    // Reset file input
                    document.getElementById('importFileInput').value = '';
                    this.loadInvestments();
                };

                transaction.onerror = () => {
                    alert('❌ Eroare la importare. Verificati ca datele sa fie valide.');
                    console.error('Import error:', transaction.error);
                };
            } catch (error) {
                alert('❌ Eroare la citirea fisierului: ' + error.message);
                console.error('File read error:', error);
            }
        };
        reader.readAsText(file);
    }
    showDetails(id) {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            const inv = request.result;
            if (!inv) return;

            const content = `
                <p><strong>Suma:</strong> ${inv.amount.toFixed(2)} RON</p>
                <p><strong>Data Investiției:</strong> ${dateToDisplayFormat(inv.date)}</p>
                <p><strong>Data Maturizării:</strong> ${dateToDisplayFormat(inv.maturityDate)}</p>
                <p><strong>Rata Dobânzii:</strong> ${inv.interestRate}%</p>
                <p><strong>Suma la Maturizare:</strong> ${inv.maturityAmount.toFixed(2)} RON</p>
                <p><strong>Total Câștiguri:</strong> ${(inv.maturityAmount - inv.amount).toFixed(2)} RON</p>
                <p><strong>Status:</strong> ${inv.status === 'active' ? 'ACTIV' : (inv.status === 'completed' ? 'FINALIZAT' : 'NEDETERMINAT')}</p>
                <p><strong>Creat:</strong> ${new Date(inv.createdAt).toLocaleString('ro-RO')}</p>
                ${inv.notes ? `<p><strong>Note:</strong> ${inv.notes}</p>` : ''}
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
                <p>Investiția din <strong>${dateToDisplayFormat(inv.date)}</strong> a maturizat!</p>
                <p><strong>Suma:</strong> ${inv.amount.toFixed(2)} RON</p>
                <p><strong>Dobândă Câștigată:</strong> ${(inv.maturityAmount - inv.amount).toFixed(2)} RON</p>
                <p><strong>Valoare Totală:</strong> ${inv.maturityAmount.toFixed(2)} RON</p>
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
                    inv.date = inv.maturityDate; // Start from OLD maturity date
                    inv.maturityDate = this.calculateMaturityDate(inv.date);
                    inv.maturityAmount = interestAmount * (1 + inv.interestRate / 100);
                    inv.status = 'active';
                    inv.createdAt = new Date().toISOString();
                    break;

                case 'keep_invested':
                    // Compound interest - new cycle (from old maturity date + 1 year)
                    // Add current profit to accumulated profit
                    const currentProfit = inv.maturityAmount - inv.amount;
                    inv.accumulatedProfit = (inv.accumulatedProfit || 0) + currentProfit;
                    
                    // The old maturity amount becomes the new invested amount
                    const oldMaturityAmount = inv.maturityAmount;
                    inv.amount = oldMaturityAmount;
                    inv.maturityAmount = oldMaturityAmount * (1 + inv.interestRate / 100);
                    
                    inv.date = inv.maturityDate; // Start from OLD maturity date
                    inv.maturityDate = this.calculateMaturityDate(inv.date); // Calculate from that date
                    inv.createdAt = new Date().toISOString();
                    break;
            }

            const updateRequest = store.put(inv);
            updateRequest.onsuccess = () => {
                const actionMap = {
                    'withdraw_all': 'retras cu succes',
                    'withdraw_amount': 'retras cu succes',
                    'keep_invested': 'reinvestit cu succes'
                };
                alert(`Investiție ${actionMap[action] || action}!`);
                
                // Also update in Firebase
                if (isFirebaseReady) {
                    firebaseDb.ref('investments/' + inv.id).set(inv)
                        .then(() => {
                            console.log('Investment updated in Firebase:', inv.id);
                            this.closeModal('maturityModal');
                            this.loadInvestments();
                            this.updateStatistics();
                        })
                        .catch(error => {
                            console.error('Firebase update error:', error);
                            this.closeModal('maturityModal');
                            this.loadInvestments();
                            this.updateStatistics();
                        });
                } else {
                    this.closeModal('maturityModal');
                    this.loadInvestments();
                    this.updateStatistics();
                }
            };
        };
    }

    // Delete Investment
    deleteInvestment(id) {
        if (!confirm('Sigur dorești să ștergi această investiție?')) return;

        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => {
            alert('Investiție ștearsă');
            
            // Also delete from Firebase
            if (isFirebaseReady) {
                firebaseDb.ref('investments/' + id).remove()
                    .then(() => {
                        console.log('Investment removed from Firebase:', id);
                        this.loadInvestments();
                        this.updateStatistics();
                    })
                    .catch(error => {
                        console.error('Firebase delete error:', error);
                        this.loadInvestments();
                        this.updateStatistics();
                    });
            } else {
                this.loadInvestments();
                this.updateStatistics();
            }
        };
    }

    // Show Edit Modal for Notes
    showEditModal(id) {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            const inv = request.result;
            if (!inv) return;

            const content = `
                <p><strong>Suma:</strong> ${inv.amount.toFixed(2)} RON</p>
                <p><strong>Data:</strong> ${dateToDisplayFormat(inv.date)}</p>
                <p><strong>Maturizare:</strong> ${dateToDisplayFormat(inv.maturityDate)}</p>
                <div class="form-group">
                    <label>Note:</label>
                    <textarea id="editNotes" rows="4" style="width: 100%; padding: 8px; font-size: 14px; border: 1px solid #ddd; border-radius: 4px;">${inv.notes || ''}</textarea>
                </div>
            `;

            document.getElementById('editModalContent').innerHTML = content;
            document.getElementById('editSaveBtn').onclick = () => {
                this.saveEditNote(id);
            };
            this.showModal('editModal');
        };
    }

    // Save Edited Note
    saveEditNote(id) {
        const newNotes = document.getElementById('editNotes').value;

        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            const inv = request.result;
            inv.notes = newNotes;

            const updateRequest = store.put(inv);
            updateRequest.onsuccess = () => {
                alert('Notă salvată!');
                
                // Also update in Firebase
                if (isFirebaseReady) {
                    firebaseDb.ref('investments/' + inv.id).set(inv)
                        .then(() => {
                            console.log('Note updated in Firebase:', inv.id);
                            this.closeModal('editModal');
                            this.loadInvestments();
                        })
                        .catch(error => {
                            console.error('Firebase update error:', error);
                            this.closeModal('editModal');
                            this.loadInvestments();
                        });
                } else {
                    this.closeModal('editModal');
                    this.loadInvestments();
                }
            };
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

                // Earnings = accumulated profit from all investments + profit from completed ones
                const totalEarnings = investments.reduce((sum, inv) => {
                    const accProfit = inv.accumulatedProfit || 0;
                    const currentCycleProfit = inv.status === 'completed' ? (inv.maturityAmount - inv.amount) : 0;
                    return sum + accProfit + currentCycleProfit;
                }, 0);

                const activeCount = investments.filter(inv => inv.status === 'active').length;

                document.getElementById('totalInvested').textContent = `${totalInvested.toFixed(2)} RON`;
                document.getElementById('totalEarnings').textContent = `${totalEarnings.toFixed(2)} RON`;
                document.getElementById('activeCount').textContent = activeCount;
                document.getElementById('totalCount').textContent = investments.length;
                document.getElementById('lastSync').textContent = new Date().toLocaleString('ro-RO');

                // Update badge
                this.updateMaturityBadge(investments);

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
        const dbStatusEl = document.getElementById('dbStatus');
        if (dbStatusEl) {
            dbStatusEl.textContent = status;
        }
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
    if (!confirm('Sigur? Asta va șterge TOATE investițiile!')) return;

    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => {
        alert('Toate datele au fost șterse');
        app.loadInvestments();
        app.updateStatistics();
    };
}

