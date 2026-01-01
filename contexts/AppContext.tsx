
import React, { createContext, PropsWithChildren, useContext, useState, useMemo } from 'react';
import { Service, Appointment, Professional, BusinessHours, AdminUser, Product, MonthlyPlan, Client } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';

interface AdminSettings {
  pixKey: string;
  profilePicture: string;
  clientPageBackground: string;
  whatsappNumber: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  mutedTextColor: string;
  themeMode: 'light' | 'dark';
  notificationSound: string;
  enableNotificationSound: boolean;
  // Font and List Colors
  fontFamily: string;
  listTitleColor: string;
  listPriceColor: string;
  listMetaColor: string;
}

interface AppContextType {
  isAuthenticated: boolean;
  isRegistrationAllowed: boolean;
  adminUser: AdminUser | null;
  login: (identifier: string, password: string) => boolean;
  logout: () => void;
  register: (data: Omit<AdminUser, 'isConfirmed' | 'activationCode' | 'createdAt'>) => { success: boolean; message: string; code?: string };
  verifyActivationCode: (code: string) => { success: boolean; message: string };
  requestPassword_Reset: (identifier: string) => { success: boolean; message: string; code?: string; phone?: string };
  resetPassword: (code: string, newPassword: string) => { success: boolean; message: string };
  confirmAccount: () => void;

  services: Service[];
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;

  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;

  monthlyPlans: MonthlyPlan[];
  addMonthlyPlan: (plan: Omit<MonthlyPlan, 'id'>) => void;
  updateMonthlyPlan: (plan: MonthlyPlan) => void;
  deleteMonthlyPlan: (id: string) => void;
  
  professionals: Professional[];
  addProfessional: (professional: Omit<Professional, 'id'>) => void;
  updateProfessional: (professional: Professional) => void;
  deleteProfessional: (id: string) => void;

  clients: Client[];
  updateClient: (client: Client) => void;

  appointments: Appointment[];
  addAppointment: (appointment: Omit<Appointment, 'id' | 'status' | 'reminderSent' | 'createdAt'>) => Appointment;
  confirmAppointment: (id: string, notify?: boolean) => Promise<void>;
  cancelAppointment: (id: string) => Promise<void>;
  markReminderSent: (id: string) => void;
  
  businessHours: BusinessHours;
  updateBusinessHours: (hours: BusinessHours) => void;

  adminSettings: AdminSettings;
  updateAdminSettings: (settings: AdminSettings) => void;
  toggleThemeMode: () => void;

  isPremiumActive: boolean;
  trialDaysLeft: number;
  upgradePlan: (planType: 'month' | 'semester' | 'year') => void;
}

const DEFAULT_SERVICES: Service[] = [
  { id: uuidv4(), name: 'Barba', price: 17, duration: 20, deposit: 2 },
  { id: uuidv4(), name: 'Área vip', price: 0.01, duration: 30, deposit: 0 },
  { id: uuidv4(), name: 'Corte simples', price: 20, duration: 15, deposit: 2 },
  { id: uuidv4(), name: 'Corte Social', price: 22, duration: 20, deposit: 3 },
  { id: uuidv4(), name: 'Corte+Barba+Sobrancelha Pigmentada', price: 50, duration: 40, deposit: 5 },
  { id: uuidv4(), name: 'Corte+ Barba', price: 35, duration: 30, deposit: 4 },
  { id: uuidv4(), name: 'Design de Sobrancelhas', price: 20, duration: 20, deposit: 2 },
  { id: uuidv4(), name: 'Design de sobrancelhas com henna', price: 35, duration: 60, deposit: 4 },
  { id: uuidv4(), name: 'Corte Degradê Navalhado/ Americano', price: 25, duration: 30, deposit: 3 },
];

const DEFAULT_HOURS: BusinessHours = {
  monday: { isOpen: true, startTime: '08:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00' },
  tuesday: { isOpen: true, startTime: '08:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00' },
  wednesday: { isOpen: true, startTime: '08:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00' },
  thursday: { isOpen: true, startTime: '08:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00' },
  friday: { isOpen: true, startTime: '08:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00' },
  saturday: { isOpen: true, startTime: '08:00', endTime: '13:00', lunchStart: '12:00', lunchEnd: '12:00' },
  sunday: { isOpen: false, startTime: '08:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00' },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: PropsWithChildren<{}>) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useLocalStorage<AdminUser | null>('adminUser', null);
  const isRegistrationAllowed = !adminUser || !adminUser.isConfirmed;

  const [services, setServices] = useLocalStorage<Service[]>('services', DEFAULT_SERVICES);
  const [products, setProducts] = useLocalStorage<Product[]>('products', []);
  const [monthlyPlans, setMonthlyPlans] = useLocalStorage<MonthlyPlan[]>('monthlyPlans', []);
  const [professionals, setProfessionals] = useLocalStorage<Professional[]>('professionals', [{ id: uuidv4(), name: 'Profissional Principal' }]);
  const [appointments, setAppointments] = useLocalStorage<Appointment[]>('appointments', []);
  const [clients, setClients] = useLocalStorage<Client[]>('clients', []);
  const [businessHours, setBusinessHours] = useLocalStorage<BusinessHours>('businessHours', DEFAULT_HOURS);
  const [adminSettings, setAdminSettings] = useLocalStorage<AdminSettings>('adminSettings', {
    pixKey: '71993973115', 
    profilePicture: '', 
    clientPageBackground: '', 
    whatsappNumber: '5511999999999',
    primaryColor: '#f59e0b',
    secondaryColor: '#111827',
    accentColor: '#fbbf24',
    backgroundColor: '#ffffff', // Default to white, will be overridden by theme engine
    textColor: '#000000',
    mutedTextColor: '#5d4037',
    themeMode: 'light',
    notificationSound: 'default',
    enableNotificationSound: true,
    fontFamily: 'Inter',
    listTitleColor: '#000000', // Padrão
    listPriceColor: '#f59e0b', // Padrão
    listMetaColor: '#6b7280'   // Padrão
  });

  const { isPremiumActive, trialDaysLeft } = useMemo(() => {
    if (!adminUser) return { isPremiumActive: false, trialDaysLeft: 0 };
    if (adminUser.email === 'ton222418@gmail.com') return { isPremiumActive: true, trialDaysLeft: 9999 };

    const now = new Date();
    if (adminUser.subscriptionExpiresAt) {
      const expiry = new Date(adminUser.subscriptionExpiresAt);
      if (expiry > now) return { isPremiumActive: true, trialDaysLeft: 0 };
    }

    const creationDate = new Date(adminUser.createdAt);
    const trialExpiry = new Date(creationDate);
    trialExpiry.setDate(trialExpiry.getDate() + 7);
    const diffTime = trialExpiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { isPremiumActive: diffDays > 0, trialDaysLeft: diffDays > 0 ? diffDays : 0 };
  }, [adminUser]);

  const upgradePlan = (planType: 'month' | 'semester' | 'year') => {
    if (!adminUser) return;
    const now = new Date();
    const baseDate = adminUser.subscriptionExpiresAt && new Date(adminUser.subscriptionExpiresAt) > now ? new Date(adminUser.subscriptionExpiresAt) : now;
    const newExpiry = new Date(baseDate);
    if (planType === 'month') newExpiry.setDate(newExpiry.getDate() + 30);
    if (planType === 'semester') newExpiry.setDate(newExpiry.getDate() + 180);
    if (planType === 'year') newExpiry.setDate(newExpiry.getDate() + 365);
    setAdminUser({ ...adminUser, subscriptionExpiresAt: newExpiry.toISOString() });
  };

  const login = (identifier: string, password: string): boolean => {
    if (adminUser && adminUser.isConfirmed && (adminUser.username === identifier || adminUser.email === identifier || adminUser.phone === identifier) && adminUser.password === password) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => { setIsAuthenticated(false); window.location.hash = '/admin/login'; };
  
  const register = (data: Omit<AdminUser, 'isConfirmed' | 'activationCode' | 'createdAt'>) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const createdAt = new Date().toISOString();
    setAdminUser({ ...data, isConfirmed: false, activationCode: code, createdAt });
    return { success: true, message: 'Código gerado!', code };
  };

  const verifyActivationCode = (code: string) => {
    if (adminUser?.activationCode === code) {
      setAdminUser({ ...adminUser, isConfirmed: true, activationCode: undefined });
      setIsAuthenticated(true);
      return { success: true, message: 'Sucesso!' };
    }
    return { success: false, message: 'Incorreto.' };
  };

  const requestPassword_Reset = (identifier: string) => {
    if (adminUser && (adminUser.username === identifier || adminUser.email === identifier || adminUser.phone === identifier)) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setAdminUser({ ...adminUser, activationCode: code });
      return { success: true, message: 'Código gerado!', code, phone: adminUser.phone };
    }
    return { success: false, message: 'Não encontrado.' };
  };

  const resetPassword = (code: string, newPassword: string) => {
    if (adminUser?.activationCode === code) {
      setAdminUser({ ...adminUser, password: newPassword, activationCode: undefined, isConfirmed: true });
      setIsAuthenticated(true);
      return { success: true, message: 'Sucesso!' };
    }
    return { success: false, message: 'Incorreto.' };
  };

  const confirmAccount = () => { if (adminUser) setAdminUser({ ...adminUser, isConfirmed: true }); };
  const addService = (s: Omit<Service, 'id'>) => setServices(prev => [...prev, { ...s, id: uuidv4() }]);
  const updateService = (s: Service) => setServices(prev => prev.map(i => i.id === s.id ? s : i));
  const deleteService = (id: string) => setServices(prev => prev.filter(i => i.id !== id));
  const addProduct = (p: Omit<Product, 'id'>) => setProducts(prev => [...prev, { ...p, id: uuidv4() }]);
  const updateProduct = (p: Product) => setProducts(prev => prev.map(i => i.id === p.id ? p : i));
  const deleteProduct = (id: string) => setProducts(prev => prev.filter(i => i.id !== id));
  const addMonthlyPlan = (p: Omit<MonthlyPlan, 'id'>) => setMonthlyPlans(prev => [...prev, { ...p, id: uuidv4() }]);
  const updateMonthlyPlan = (p: MonthlyPlan) => setMonthlyPlans(prev => prev.map(i => i.id === p.id ? p : i));
  const deleteMonthlyPlan = (id: string) => setMonthlyPlans(prev => prev.filter(i => i.id !== id));
  const addProfessional = (p: Omit<Professional, 'id'>) => setProfessionals(prev => [...prev, { ...p, id: uuidv4() }]);
  const updateProfessional = (p: Professional) => setProfessionals(prev => prev.map(i => i.id === p.id ? p : i));
  const deleteProfessional = (id: string) => setProfessionals(prev => prev.filter(i => i.id !== id));

  const updateClient = (client: Client) => setClients(prev => prev.map(c => c.id === client.id ? client : c));

  const addAppointment = (a: Omit<Appointment, 'id'|'status'|'reminderSent'|'createdAt'>) => {
    const n: Appointment = { ...a, id: uuidv4(), status: 'pending', reminderSent: false, createdAt: new Date().toISOString() };
    setAppointments(prev => [...prev, n]);

    // Auto-save Client Logic
    setClients(prev => {
        const existingClientIndex = prev.findIndex(c => c.phone.replace(/\D/g, '') === a.clientPhone.replace(/\D/g, ''));
        if (existingClientIndex >= 0) {
            // Update existing client
            const updatedClients = [...prev];
            updatedClients[existingClientIndex] = {
                ...updatedClients[existingClientIndex],
                name: `${a.clientName} ${a.clientLastName}`,
                totalVisits: updatedClients[existingClientIndex].totalVisits + 1,
                lastVisit: a.date
            };
            return updatedClients;
        } else {
            // Create new client
            return [...prev, {
                id: uuidv4(),
                name: `${a.clientName} ${a.clientLastName}`,
                phone: a.clientPhone,
                totalVisits: 1,
                lastVisit: a.date,
                createdAt: new Date().toISOString()
            }];
        }
    });

    return n;
  };

  const confirmAppointment = async (id: string) => setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'confirmed' } : a));
  const cancelAppointment = async (id: string) => setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'canceled' } : a));
  const markReminderSent = (id: string) => setAppointments(prev => prev.map(a => a.id === id ? { ...a, reminderSent: true } : a));
  const updateBusinessHours = (h: BusinessHours) => setBusinessHours(h);
  const updateAdminSettings = (s: AdminSettings) => setAdminSettings(s);
  const toggleThemeMode = () => {
    const nextMode = adminSettings.themeMode === 'light' ? 'dark' : 'light';
    setAdminSettings({ ...adminSettings, themeMode: nextMode });
  };

  return (
    <AppContext.Provider value={{ 
        isAuthenticated, isRegistrationAllowed, adminUser, login, logout, register, verifyActivationCode, requestPasswordReset: requestPassword_Reset, resetPassword, confirmAccount,
        services, addService, updateService, deleteService,
        products, addProduct, updateProduct, deleteProduct,
        monthlyPlans, addMonthlyPlan, updateMonthlyPlan, deleteMonthlyPlan,
        professionals, addProfessional, updateProfessional, deleteProfessional,
        clients, updateClient,
        appointments, addAppointment, confirmAppointment, cancelAppointment, markReminderSent,
        businessHours, updateBusinessHours,
        adminSettings, updateAdminSettings, toggleThemeMode,
        isPremiumActive, trialDaysLeft, upgradePlan
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider');
  return context;
};
