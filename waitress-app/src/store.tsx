import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from './lib/supabaseClient';

export type ItemType = 'base' | 'sauce' | 'plat' | 'boisson';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  type: ItemType;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  sauces?: MenuItem[];
}

export interface Invoice {
  id: string;
  table: string;
  waitress: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'paid';
  paymentMethod?: 'Espèces' | 'Tmoney' | 'Flooz';
  transactionId?: string;
  createdAt: string;
  paidAt?: string;
}

// Forme des lignes telles que stockées dans la table `invoices` de Supabase.
interface InvoiceRow {
  id: string;
  table_number: string;
  waitress: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'paid';
  payment_method: Invoice['paymentMethod'] | null;
  transaction_id: string | null;
  created_at: string;
  paid_at: string | null;
}

const fromRow = (row: InvoiceRow): Invoice => ({
  id: row.id,
  table: row.table_number,
  waitress: row.waitress,
  items: row.items,
  total: row.total,
  status: row.status,
  paymentMethod: row.payment_method ?? undefined,
  transactionId: row.transaction_id ?? undefined,
  createdAt: row.created_at,
  paidAt: row.paid_at ?? undefined,
});

const toRow = (invoice: Invoice): Partial<InvoiceRow> => ({
  id: invoice.id,
  table_number: invoice.table,
  waitress: invoice.waitress,
  items: invoice.items,
  total: invoice.total,
  status: invoice.status,
  payment_method: invoice.paymentMethod ?? null,
  transaction_id: invoice.transactionId ?? null,
  paid_at: invoice.paidAt ?? null,
});

// Carte alignee sur la bache menu du restaurant.
// Les identifiants existants sont conserves : les anciennes factures
// enregistrees continuent de referencer le bon plat.
export const MENU: MenuItem[] = [
  // Accompagnements
  { id: 'b1', name: 'Akoumé', price: 1000, type: 'base' },
  { id: 'b3', name: 'Riz', price: 1000, type: 'base' },
  { id: 'b4', name: 'Foufou', price: 1000, type: 'base' },
  { id: 'b2', name: 'Couscous', price: 1000, type: 'base' },
  // Sauces
  { id: 's1', name: 'Adémè', price: 500, type: 'sauce' },
  { id: 's2', name: 'Fètri', price: 500, type: 'sauce' },
  { id: 's3', name: 'Gboma', price: 500, type: 'sauce' },
  { id: 's4', name: 'Gnatou', price: 500, type: 'sauce' },
  { id: 's5', name: 'Kodoro', price: 500, type: 'sauce' },
  { id: 's6', name: 'Aloma', price: 500, type: 'sauce' },
  { id: 's7', name: 'Esrou', price: 500, type: 'sauce' },
  // Spaghettis
  { id: 'p3', name: 'Spaghettis', price: 1200, type: 'plat' },
  { id: 'p4', name: 'Spaghettis blancs', price: 1500, type: 'plat' },
  { id: 'p5', name: 'Spaghettis bolognaise', price: 2000, type: 'plat' },
  // Salades
  { id: 'p2', name: 'Salade classique', price: 1500, type: 'plat' },
  { id: 'p6', name: 'Salade aux boulettes de bœuf', price: 2000, type: 'plat' },
  { id: 'p7', name: 'Salade spéciale Dose 228', price: 2500, type: 'plat' },
  // Grillades — prix absent de la bache, a confirmer
  { id: 'p1', name: 'Grillade mixte', price: 3500, type: 'plat' },
  // Boissons — prix absents de la bache, a confirmer
  { id: 'd1', name: 'Boisson locale', price: 500, type: 'boisson' },
  { id: 'd2', name: 'Bière', price: 1000, type: 'boisson' },
];

interface StoreContextType {
  invoices: Invoice[];
  loading: boolean;
  currentUser: string | null;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  saveInvoice: (invoice: Invoice) => Promise<void>;
  payInvoice: (id: string, method: 'Espèces' | 'Tmoney' | 'Flooz', txId?: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentUser, setCurrentUser] = useState<string | null>(() => {
    return localStorage.getItem('dose228_user');
  });

  useEffect(() => {
    let active = true;

    const loadInvoices = async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false });

      if (active && !error && data) {
        setInvoices((data as InvoiceRow[]).map(fromRow));
      }
      if (active) setLoading(false);
    };

    loadInvoices();

    const channel = supabase
      .channel('invoices-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices' },
        (payload) => {
          setInvoices(prev => {
            if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as { id: string }).id;
              return prev.filter(inv => inv.id !== deletedId);
            }
            const row = fromRow(payload.new as InvoiceRow);
            const idx = prev.findIndex(inv => inv.id === row.id);
            if (idx > -1) {
              const next = [...prev];
              next[idx] = row;
              return next;
            }
            return [row, ...prev];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const login = async (pin: string) => {
    const { data, error } = await supabase
      .from('waitresses')
      .select('name')
      .eq('pin', pin)
      .eq('active', true)
      .maybeSingle();

    if (error || !data) return false;

    setCurrentUser(data.name);
    localStorage.setItem('dose228_user', data.name);
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('dose228_user');
  };

  const saveInvoice = async (invoice: Invoice) => {
    setInvoices(prev => {
      const exists = prev.findIndex(i => i.id === invoice.id);
      if (exists > -1) {
        const next = [...prev];
        next[exists] = invoice;
        return next;
      }
      return [invoice, ...prev];
    });

    const { error } = await supabase.from('invoices').upsert(toRow(invoice));
    if (error) {
      console.error('Erreur lors de l\'enregistrement de la commande:', error);
    }
  };

  const payInvoice = async (id: string, method: 'Espèces' | 'Tmoney' | 'Flooz', txId?: string) => {
    const paidAt = new Date().toISOString();

    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        return { ...inv, status: 'paid', paymentMethod: method, transactionId: txId, paidAt };
      }
      return inv;
    }));

    const { error } = await supabase
      .from('invoices')
      .update({
        status: 'paid',
        payment_method: method,
        transaction_id: txId ?? null,
        paid_at: paidAt,
      })
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de l\'encaissement:', error);
    }
  };

  return (
    <StoreContext.Provider value={{ invoices, loading, currentUser, login, logout, saveInvoice, payInvoice }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
