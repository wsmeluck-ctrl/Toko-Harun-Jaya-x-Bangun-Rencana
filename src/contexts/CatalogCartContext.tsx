import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { fetchProduk } from '@/services/produk';
import type { Product, CartItem, CatalogState, CartState, CatalogSort } from '@/types';

type CatalogAction =
  | { type: 'SET_PRODUCTS'; products: Product[] }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'SET_QUERY'; query: string }
  | { type: 'SET_CATEGORY'; category: string }
  | { type: 'SET_SORT'; sort: CatalogSort }
  | { type: 'SET_DETAIL'; id: string | null };

type CartAction =
  | { type: 'ADD'; item: CartItem }
  | { type: 'UPDATE_QTY'; productId: string; qty: number }
  | { type: 'REMOVE'; productId: string }
  | { type: 'CLEAR' }
  | { type: 'RESTORE'; items: CartItem[] };


const CART_KEY = 'bangunrencana_cart';

function catalogReducer(state: CatalogState, action: CatalogAction): CatalogState {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { ...state, products: action.products, loading: false, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.loading };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false };
    case 'SET_QUERY':
      return { ...state, query: action.query };
    case 'SET_CATEGORY':
      return { ...state, category: action.category };
    case 'SET_SORT':
      return { ...state, sort: action.sort };
    case 'SET_DETAIL':
      return { ...state, detailId: action.id };
    default:
      return state;
  }
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD': {
      const qty = action.item.qty;
      const existing = state.items.find((i) => i.productId === action.item.productId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.productId === action.item.productId ? { ...i, qty: i.qty + qty } : i
          ),
        };
      }
      return { items: [...state.items, action.item] };
    }
    case 'UPDATE_QTY': {
      const q = Math.max(1, action.qty);
      return { items: state.items.map((i) => (i.productId === action.productId ? { ...i, qty: q } : i)) };
    }
    case 'REMOVE':
      return { items: state.items.filter((i) => i.productId !== action.productId) };
    case 'CLEAR':
      return { items: [] };
    case 'RESTORE':
      return { items: action.items };
    default:
      return state;
  }
}


type ContextValue = {
  catalog: CatalogState;
  cart: CartState;
  setQuery: (q: string) => void;
  setCategory: (c: string) => void;
  setSort: (s: CatalogSort) => void;
  setDetailId: (id: string | null) => void;
  addToCart: (productId: string, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

const Ctx = createContext<ContextValue | null>(null);

export function CatalogCartProvider({ children }: { children: ReactNode }) {
  const [catalog, dispatchCatalog] = useReducer(catalogReducer, {
    products: [],
    loading: true,
    error: null,
    query: '',
    category: 'Semua',
    sort: 'default',
    detailId: null,
  });
  const [cart, dispatchCart] = useReducer(cartReducer, { items: [] });

  // fetch products
  useEffect(() => {
    let aktif = true;
    dispatchCatalog({ type: 'SET_LOADING', loading: true });
    fetchProduk()
      .then((data) => {
        if (aktif) dispatchCatalog({ type: 'SET_PRODUCTS', products: data });
      })
      .catch(() => {
        if (aktif) dispatchCatalog({ type: 'SET_ERROR', error: 'Gagal memuat produk.' });
      });
    return () => {
      aktif = false;
    };
  }, []);

  // restore cart
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) dispatchCart({ type: 'RESTORE', items: parsed });
      }
    } catch {
      // in-memory fallback
    }
  }, []);

  // persist cart
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart.items));
    } catch {
      // ignore
    }
  }, [cart.items]);

  const value = useMemo<ContextValue>(
    () => ({
      catalog,
      cart,
      setQuery: (q) => dispatchCatalog({ type: 'SET_QUERY', query: q }),
      setCategory: (c) => dispatchCatalog({ type: 'SET_CATEGORY', category: c }),
      setSort: (s) => dispatchCatalog({ type: 'SET_SORT', sort: s }),
      setDetailId: (id) => dispatchCatalog({ type: 'SET_DETAIL', id }),
      addToCart: (productId, qty = 1) => {
        const product = catalog.products.find((p) => p.id === productId);
        if (!product) return;
        dispatchCart({
          type: 'ADD',
          item: {
            productId: product.id,
            name: product.name,
            unit: product.unit,
            qty,
            unitPrice: product.price,
            priceStatus: product.price_status,
          },
        });
      },
      updateQty: (productId, qty) => dispatchCart({ type: 'UPDATE_QTY', productId, qty }),
      removeFromCart: (productId) => dispatchCart({ type: 'REMOVE', productId }),
      clearCart: () => dispatchCart({ type: 'CLEAR' }),
    }),
    [catalog, cart]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalogCart(): ContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCatalogCart harus di dalam CatalogCartProvider');
  return v;
}

// helper for components that only need cart
export function useCart() {
  const v = useCatalogCart();
  return {
    items: v.cart.items,
    addToCart: v.addToCart,
    updateQty: v.updateQty,
    removeFromCart: v.removeFromCart,
    clearCart: v.clearCart,
  };
}
