import { create } from 'zustand';
import { 
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import * as SQLite from 'expo-sqlite';
import { Investment } from '../types/investment';

interface InvestmentStore {
  investments: Investment[];
  addInvestment: (data: Omit<Investment, 'id' | 'maturityDate' | 'maturityAmount' | 'status' | 'createdAt'>) => Promise<void>;
  loadInvestments: () => Promise<void>;
  deleteInvestment: (id: string) => Promise<void>;
  updateInvestment: (id: string, action: 'withdraw_all' | 'withdraw_amount' | 'keep_invested') => Promise<void>;
}

export const useInvestmentStore = create<InvestmentStore>((set, get) => {
  const auth = getAuth();
  const firestore = getFirestore();
  const db = SQLite.openDatabaseSync('investments.db');

  // Initialize local database
  db.execAsync(`
    CREATE TABLE IF NOT EXISTS investments (
      id TEXT PRIMARY KEY,
      amount REAL,
      date TEXT,
      maturityDate TEXT,
      interestRate REAL,
      notes TEXT,
      maturityAmount REAL,
      status TEXT,
      createdAt TEXT,
      syncedWithCloud INTEGER
    );
  `);

  return {
    investments: [],

    addInvestment: async (data) => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId) throw new Error('User not authenticated');

        const maturityDate = new Date(data.date);
        maturityDate.setFullYear(maturityDate.getFullYear() + 1);

        const maturityAmount = data.amount * (1 + data.interestRate / 100);

        const investment: Investment = {
          id: `${Date.now()}`,
          amount: data.amount,
          date: data.date,
          interestRate: data.interestRate,
          notes: data.notes,
          maturityDate: maturityDate.toISOString().split('T')[0],
          maturityAmount,
          status: 'active',
          createdAt: new Date().toISOString(),
        };

        // Save to local DB
        db.runAsync(
          `INSERT INTO investments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            investment.id,
            investment.amount,
            investment.date,
            investment.maturityDate,
            investment.interestRate,
            investment.notes,
            investment.maturityAmount,
            investment.status,
            investment.createdAt,
            0,
          ]
        );

        // Save to Firebase
        await addDoc(collection(firestore, `users/${userId}/investments`), investment);

        // Update store
        set((state) => ({ investments: [...state.investments, investment] }));
      } catch (error) {
        console.error('Error adding investment:', error);
        throw error;
      }
    },

    loadInvestments: async () => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId) return;

        // Load from Firebase
        const q = query(collection(firestore, `users/${userId}/investments`));
        const snapshot = await getDocs(q);
        const investments = snapshot.docs.map((doc) => doc.data() as Investment);

        // Update local DB and store
        investments.forEach((inv) => {
          db.runAsync(
            `INSERT OR REPLACE INTO investments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              inv.id,
              inv.amount,
              inv.date,
              inv.maturityDate,
              inv.interestRate,
              inv.notes,
              inv.maturityAmount,
              inv.status,
              inv.createdAt,
              1,
            ]
          );
        });

        set({ investments });
      } catch (error) {
        console.error('Error loading investments:', error);
      }
    },

    deleteInvestment: async (id) => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId) throw new Error('User not authenticated');

        // Delete from local DB
        db.runAsync(`DELETE FROM investments WHERE id = ?`, [id]);

        // Delete from Firebase
        await deleteDoc(doc(firestore, `users/${userId}/investments`, id));

        set((state) => ({
          investments: state.investments.filter((inv) => inv.id !== id),
        }));
      } catch (error) {
        console.error('Error deleting investment:', error);
        throw error;
      }
    },

    updateInvestment: async (id, action) => {
      try {
        const userId = auth.currentUser?.uid;
        if (!userId) throw new Error('User not authenticated');

        const investment = get().investments.find((inv) => inv.id === id);
        if (!investment) throw new Error('Investment not found');

        let updated: Investment;

        if (action === 'withdraw_all') {
          updated = { ...investment, status: 'completed' };
        } else if (action === 'withdraw_amount') {
          const interestAmount = investment.maturityAmount - investment.amount;
          const newMaturityDate = new Date();
          newMaturityDate.setFullYear(newMaturityDate.getFullYear() + 1);

          updated = {
            ...investment,
            amount: interestAmount,
            date: new Date().toISOString().split('T')[0],
            maturityDate: newMaturityDate.toISOString().split('T')[0],
            maturityAmount: interestAmount * (1 + investment.interestRate / 100),
            status: 'active',
            createdAt: new Date().toISOString(),
          };
        } else {
          const newMaturityDate = new Date();
          newMaturityDate.setFullYear(newMaturityDate.getFullYear() + 1);

          updated = {
            ...investment,
            date: new Date().toISOString().split('T')[0],
            maturityDate: newMaturityDate.toISOString().split('T')[0],
            maturityAmount: investment.maturityAmount * (1 + investment.interestRate / 100),
            createdAt: new Date().toISOString(),
          };
        }

        // Update local DB
        db.runAsync(
          `UPDATE investments SET amount=?, date=?, maturityDate=?, maturityAmount=?, status=?, createdAt=? WHERE id=?`,
          [
            updated.amount,
            updated.date,
            updated.maturityDate,
            updated.maturityAmount,
            updated.status,
            updated.createdAt,
            id,
          ]
        );

        // Update Firebase
        await updateDoc(
          doc(firestore, `users/${userId}/investments`, id),
          updated
        );

        set((state) => ({
          investments: state.investments.map((inv) => (inv.id === id ? updated : inv)),
        }));
      } catch (error) {
        console.error('Error updating investment:', error);
        throw error;
      }
    },
  };
});
