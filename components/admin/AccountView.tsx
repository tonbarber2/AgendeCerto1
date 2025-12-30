
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import UserCircleIcon from '../icons/UserCircleIcon';
import BriefcaseIcon from '../icons/BriefcaseIcon';
import SettingsIcon from '../icons/SettingsIcon';
import UsersIcon from '../icons/UsersIcon';
import CalendarIcon from '../icons/CalendarIcon';
import HelpCircleIcon from '../icons/HelpCircleIcon';
import { SubView } from '../AdminDashboard';

interface AccountItemProps {
    icon: any;
    label: string;
    onClick?: () => void;
    badge?: string;
}

const AccountItem = ({ icon: Icon, label, onClick, badge }: AccountItemProps) => (
    <button 
        onClick={onClick}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-700/30 transition-colors border-b border-gray-800 last:border-0"
    >
        <div className="flex items-center space-x-3">
            <div className="text-gray-400">
                <Icon className="w-5 h-5" />
            </div>
            <span className="text-gray-200 text-sm font-medium">{label}</span>
        </div>
        <div className="flex items-center space-x-2">
            {badge && (
                <span className="bg-amber-500 text-[10px] font-bold text-white px-1.5 py-0.5 rounded">
                    {badge}
                </span>
            )}
            <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
        </div>
    </button>
);

const PremiumModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const { upgradePlan, adminUser } = useAppContext();
    const [step, setStep] = useState<'plans' | 'pix'>('plans');
    const [selectedPlan, setSelectedPlan] = useState<'month' | 'semester' | 'year' | null>(null);

    if (!isOpen) return null;

    const plans = [
        { id: 'month', label: 'Mensal', price: '15,00' },
        { id: 'semester', label: 'Semestral', price: '80,00' },
        { id: 'year', label: 'Anual', price: '150,00' },
    ];

    const handleSelectPlan = (id: any) => {
        setSelectedPlan(id);
        setStep('pix');
    };

    const confirmUpgrade = () => {
        if (selectedPlan) {
            upgradePlan(selectedPlan);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md">
            <div className="bg-gray-900 border border-gray-800 w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl">
                <div className="p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Plano <span className="text-amber-500">Premium</span></h2>
                        <button onClick={onClose} className="text-gray-500 text-2xl">&times;</button>
                    </div>

                    {step === 'plans' ? (
                        <div className="space-y-3">
                            {plans.map(p => (
                                <button key={p.id} onClick={() => handleSelectPlan(p.id)} className="w-full bg-gray-800 hover:bg-gray-700 p-5 rounded-2xl border border-gray-700 flex justify-between items-center transition-all group">
                                    <div className="text-left">
                                        <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest">{p.label}</p>
                                        <p className="text-lg font-bold text-white">R$ {p.price}</p>
                                    </div>
                                    <span className="bg-amber-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase">Assinar</span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6 text-center">
                            <div className="bg-gray-800 p-6 rounded-3xl border border-gray-700">
                                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">Pague via PIX para liberar</p>
                                <p className="text-2xl font-black text-amber-500 mb-2">71993973115</p>
                            </div>
                            <button onClick={confirmUpgrade} className="w-full bg-green-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest shadow-xl">Já realizei o pagamento</button>
                            <button onClick={() => setStep('plans')} className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Voltar</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

interface AccountViewProps {
    onNavigate: (view: SubView) => void;
}

const AccountView = ({ onNavigate }: AccountViewProps) => {
    const { logout, isPremiumActive, adminUser, trialDaysLeft } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="pb-4 animate-in slide-in-from-bottom-4 duration-300">
            <div className="space-y-6">
                <div className="bg-gray-900/40 border border-gray-800 p-6 rounded-[32px] shadow-xl overflow-hidden relative">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Status do Sistema</p>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">
                        {adminUser?.email === 'ton222418@gmail.com' ? 'VITALÍCIO 💎' : isPremiumActive ? (trialDaysLeft > 0 ? 'TRIAL ⏳' : 'PREMIUM ✨') : 'EXPIRADO ❌'}
                    </h2>
                    {!isPremiumActive || (trialDaysLeft > 0 && trialDaysLeft < 8) ? (
                        <button onClick={() => setIsModalOpen(true)} className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest text-xs transition-all hover:bg-amber-600">Assinar Plano Premium</button>
                    ) : (
                         <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-2xl text-center">
                            <p className="text-green-500 text-[10px] font-bold uppercase tracking-widest">Assinatura Ativa</p>
                         </div>
                    )}
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl shadow-lg">
                    <button onClick={() => window.location.hash = '/'} className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-3 rounded-xl flex items-center justify-center space-x-2"><span>VISUALIZAR COMO CLIENTE</span></button>
                </div>

                <div>
                    <h3 className="text-gray-500 text-[11px] uppercase tracking-widest font-bold px-4 mb-2">Configurações Gerais</h3>
                    <div className="bg-gray-900/40 rounded-2xl border border-gray-800 overflow-hidden shadow-xl">
                        <AccountItem icon={UserCircleIcon} label="Meus dados" onClick={() => onNavigate('barbearia')} />
                        <AccountItem icon={CalendarIcon} label="Horário de Funcionamento" onClick={() => onNavigate('horarios')} />
                        <AccountItem icon={BriefcaseIcon} label="Serviços" onClick={() => onNavigate('servicos')} />
                        <AccountItem icon={BriefcaseIcon} label="Produtos" onClick={() => onNavigate('produtos')} />
                        <AccountItem icon={BriefcaseIcon} label="Planos Mensais" onClick={() => onNavigate('planos-mensais')} />
                        <AccountItem icon={UsersIcon} label="Profissionais" onClick={() => onNavigate('profissionais')} />
                        <AccountItem icon={CalendarIcon} label="Agendamentos Cancelados" onClick={() => onNavigate('cancelados')} />
                    </div>
                </div>

                <div className="px-2 pt-4">
                    <button onClick={logout} className="w-full py-4 text-red-400 text-xs font-black bg-red-900/5 hover:bg-red-900/10 rounded-2xl border border-red-900/20 uppercase tracking-widest">Sair da Conta</button>
                </div>
            </div>
            <PremiumModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};

export default AccountView;
