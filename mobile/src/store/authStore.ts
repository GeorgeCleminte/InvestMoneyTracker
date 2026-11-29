import { create } from 'zustand';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';

interface User {
  uid: string;
  email: string | null;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  checkAuthStatus: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => {
  const auth = getAuth();

  onAuthStateChanged(auth, (user) => {
    if (user) {
      set({
        user: { uid: user.uid, email: user.email },
        isAuthenticated: true,
      });
    } else {
      set({ user: null, isAuthenticated: false });
    }
  });

  return {
    user: null,
    isAuthenticated: false,
    setUser: (user) => set({ user, isAuthenticated: !!user }),
    checkAuthStatus: () => {
      const user = auth.currentUser;
      if (user) {
        set({ user: { uid: user.uid, email: user.email }, isAuthenticated: true });
      }
    },
    logout: async () => {
      await signOut(auth);
      set({ user: null, isAuthenticated: false });
    },
  };
});
