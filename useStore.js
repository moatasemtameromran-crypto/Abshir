// FIX BUG 4 — this file did not exist at all.
// ManageItems imports { useStore } from '../../store/useStore'
// It destructures: user, profile, clearUser

import { create } from 'zustand';

export const useStore = create((set) => ({
  user:    null,   // Firebase Auth user object  (has .uid)
  profile: null,   // { role, firstName, shopName … } from Realtime DB

  setUser:   (user, profile) => set({ user, profile }),
  clearUser: ()              => set({ user: null, profile: null }),

  // ── cart (student) ──
  cart: [],
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find((i) => i.id === item.id);
      return {
        cart: existing
          ? state.cart.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))
          : [...state.cart, { ...item, quantity: 1 }]
      };
    }),
  removeFromCart: (id) => set((state) => ({ cart: state.cart.filter((i) => i.id !== id) })),
  clearCart: ()         => set({ cart: [] })
}));
