
import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useAppContext } from './contexts/AppContext';
import AdminDashboard from './components/AdminDashboard';
import BookingFlow from './components/BookingFlow';
import Header from './components/Header';
import BookingLinkModal from './components/BookingLinkModal';
import AdminLogin from './components/admin/AdminLogin';
import AdminRegister from './components/admin/AdminRegister';
import AdminRecovery from './components/admin/AdminRecovery';
import ThemeEngine from './components/ThemeEngine';
import { Appointment, Service } from './types';

export enum View {
  CLIENT_BOOKING = 'client_booking',
  ADMIN_DASHBOARD = 'admin_dashboard',
  ADMIN_LOGIN = 'admin_login',
  ADMIN_REGISTER = 'admin_register',
  ADMIN_RECOVERY = 'admin_recovery'
}

function AppContent() {
  const [currentView, setCurrentView] = useState<View>(View.CLIENT_BOOKING);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const { isAuthenticated, login, adminSettings } = useAppContext();

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      
      // Rotas protegidas ou específicas
      if (hash.startsWith('/admin')) {
        if (hash === '/admin/register') {
            setCurrentView(View.ADMIN_REGISTER);
        } else if (hash === '/admin/recovery') {
            setCurrentView(View.ADMIN_RECOVERY);
        } else if (isAuthenticated) {
            setCurrentView(View.ADMIN_DASHBOARD);
        } else {
            setCurrentView(View.ADMIN_LOGIN);
        }
      } else {
        setCurrentView(View.CLIENT_BOOKING);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Check on mount

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAuthenticated]);

  const getBookingLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/#`;
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${adminSettings.themeMode === 'dark' ? 'dark' : ''}`} style={{ backgroundColor: 'var(--app-bg)', color: 'var(--text-main)' }}>
      <ThemeEngine />
      <Header 
        currentView={currentView} 
        onShowBookingLink={() => setIsBookingModalOpen(true)}
      />
      
      <main className="pt-6">
        {currentView === View.CLIENT_BOOKING && <BookingFlow />}
        {currentView === View.ADMIN_DASHBOARD && <AdminDashboard />}
        {currentView === View.ADMIN_LOGIN && <AdminLogin />}
        {currentView === View.ADMIN_REGISTER && <AdminRegister />}
        {currentView === View.ADMIN_RECOVERY && <AdminRecovery />}
      </main>

      <BookingLinkModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
        link={getBookingLink()} 
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}