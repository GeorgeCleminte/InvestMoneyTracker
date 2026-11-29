export interface Investment {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  maturityDate: string; // YYYY-MM-DD
  interestRate: number; // percentage
  notes: string;
  maturityAmount: number;
  status: 'active' | 'completed' | 'partial';
  createdAt: string;
}
