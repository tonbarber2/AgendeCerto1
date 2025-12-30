
import React, { useState, useEffect } from 'react';
import CalendarView from './admin/CalendarView';
import FinancialReport from './admin/FinancialReport';
import AccountView from './admin/AccountView';
import SupportView from './admin/SupportView';
import BottomNav, { AdminTab } from './admin/BottomNav';
import { useAppContext } from '../contexts/AppContext';
import ServiceEditor from './admin/ServiceEditor';
import ProfessionalEditor from './admin/ProfessionalEditor';
import SettingsView from './admin/SettingsView';
import ProductEditor from './admin/ProductEditor';
import PlanEditor from './admin/PlanEditor';

export type SubView = 'main' | 'barbearia' | 'servicos' | 'produtos' | 'planos-mensais' | 'chat' | 'profissionais' | 'cancelados' | 'meus-dados' | 'realizados' | 'horarios' | 'fechados' | 'suporte' | 'solicitacoes';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('agenda');
  const [currentSubView, setCurrentSubView] = useState<SubView>('main');
  const { adminSettings, isPremiumActive, trialDaysLeft } = useAppContext();

  useEffect(() => {
    const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash === '#/admin/solicitacoes') {
            setActiveTab('agenda');
            setCurrentSubView('solicitacoes');
        }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
    setCurrentSubView('main');
  };

  const renderAccountSubView = () => {
    switch (currentSubView) {
      case 'barbearia': return <SettingsView showOnly="general" onBack={() => setCurrentSubView('main')} />;
      case 'servicos': return (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><ServiceEditor /></div>);
      case 'produtos': return (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><ProductEditor /></div>);
      case 'planos-mensais': return (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><PlanEditor /></div>);
      case 'profissionais': return (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><ProfessionalEditor /></div>);
      case 'horarios': return <SettingsView showOnly="hours" onBack={() => setCurrentSubView('main')} />;
      case 'cancelados': return (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><CalendarView filterStatus="canceled" title="Cancelados" /></div>);
      case 'realizados': return (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><CalendarView filterStatus="confirmed" title="Realizados" /></div>);
      default: return <AccountView onNavigate={(v) => v === 'suporte' ? handleTabChange('suporte') : setCurrentSubView(v)} />;
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'agenda': return currentSubView === 'solicitacoes' ? (<div><button onClick={() => setCurrentSubView('main')} className="mb-4 text-amber-500">← Voltar</button><CalendarView filterStatus="pending" title="Pendentes" /></div>) : <CalendarView />;
      case 'financeiro': return <FinancialReport />;
      case 'clientes': return <div className="py-10 text-center text-gray-400"><h2 className="text-xl font-bold text-white mb-2">Meus Clientes</h2>Em breve: CRM completo.</div>;
      case 'suporte': return <SupportView />;
      case 'conta': return renderAccountSubView();
      default: return <CalendarView />;
    }
  };

  return (
    <div className="min-h-screen pb-24 relative">
      {!isPremiumActive && activeTab !== 'conta' && currentSubView === 'main' && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-6 backdrop-blur-md">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 text-red-500 border border-red-500/20">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Acesso Suspenso</h2>
            <p className="text-gray-400 text-center text-sm mb-8 max-w-xs">Seu período de teste ou assinatura expirou. Ative um plano premium na aba "Conta" para continuar.</p>
            <button onClick={() => handleTabChange('conta')} className="bg-amber-500 text-white font-black py-4 px-8 rounded-2xl shadow-xl uppercase tracking-widest text-xs">Ir para Minha Conta</button>
        </div>
      )}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {renderTabContent()}
      </div>
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} profilePic={adminSettings.profilePicture} />
    </div>
  );
};

export default AdminDashboard;
