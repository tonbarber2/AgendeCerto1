
import React from 'react';
import { View } from '../App';
import { useAppContext } from '../contexts/AppContext';

interface HeaderProps {
  currentView: View;
  onShowBookingLink: () => void;
}

const NotificationBell = () => {
  const { appointments, isAuthenticated } = useAppContext();
  const pendingCount = appointments.filter(a => a.status === 'pending').length;

  if (!isAuthenticated) return null;

  const handleNotificationClick = () => {
    // Redireciona para uma rota específica que o Dashboard irá capturar
    window.location.hash = '/admin/solicitacoes';
  };

  return (
    <button 
      className="relative p-2 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700 transition-all text-theme-primary shadow-sm"
      title={`${pendingCount} solicitações pendentes`}
      onClick={handleNotificationClick}
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
      {pendingCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600 items-center justify-center">
            <span className="text-[8px] text-white font-black">{pendingCount > 9 ? '9+' : pendingCount}</span>
          </span>
        </span>
      )}
    </button>
  );
};

const ThemeToggle = () => {
  const { adminSettings, toggleThemeMode } = useAppContext();
  const isLight = adminSettings.themeMode === 'light';

  return (
    <button 
      onClick={toggleThemeMode}
      className="p-2 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700 transition-all text-theme-primary shadow-sm"
      title={isLight ? "Ativar Modo Escuro" : "Ativar Modo Claro"}
    >
      {isLight ? (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
        </svg>
      )}
    </button>
  );
};

const Header = ({ currentView, onShowBookingLink }: HeaderProps) => {
  const { adminUser } = useAppContext();
  const isAdminView = currentView === View.ADMIN_DASHBOARD;
  const isAuthView = currentView === View.ADMIN_REGISTER || currentView === View.ADMIN_LOGIN || currentView === View.ADMIN_RECOVERY;
  const isClientView = currentView === View.CLIENT_BOOKING;

  const handleBackToClient = () => {
    window.location.hash = '/';
  };

  if (isAdminView) {
    return (
        <header className="bg-gray-900 border-b border-gray-800 py-4 px-6 flex justify-between items-center sticky top-0 z-50 transition-colors">
            <div className="flex items-center space-x-4">
                <button 
                    onClick={handleBackToClient}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                    title="Voltar para Agendamentos"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>
                <h1 className="text-xl font-bold text-white">Agende<span className="text-theme-primary">Certo</span> ADM</h1>
            </div>
            <div className="flex items-center space-x-3">
                <NotificationBell />
                <ThemeToggle />
                <button
                    onClick={onShowBookingLink}
                    className="text-[10px] bg-gray-800 text-theme-primary border border-theme-primary-20 px-3 py-1.5 rounded-full font-bold uppercase tracking-wider hover:brightness-110"
                >
                    Link de Agendamento
                </button>
            </div>
        </header>
    );
  }

  return (
    <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             {isAuthView && (
                 <button 
                    onClick={handleBackToClient}
                    className="mr-2 text-theme-primary hover:opacity-80 transition-opacity"
                    title="Voltar para Início"
                 >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                    </svg>
                 </button>
             )}
             <h1 className="text-xl font-bold text-white cursor-pointer" onClick={handleBackToClient}>
                Agende<span className="text-theme-primary">Certo</span>
              </h1>
          </div>

          <div className="flex items-center space-x-4">
              <NotificationBell />
              <ThemeToggle />
              {isClientView && (
                  <button 
                    onClick={() => {
                        window.location.hash = '/admin/login';
                    }} 
                    className="btn-outline-primary px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    Acessar Painel ADM
                  </button>
              )}
          </div>
      </div>
    </header>
  );
};

export default Header;
