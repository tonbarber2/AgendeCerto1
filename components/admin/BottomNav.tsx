
import React from 'react';
import CalendarIcon from '../icons/CalendarIcon';
import DollarSignIcon from '../icons/DollarSignIcon';
import UsersIcon from '../icons/UsersIcon';
import UserCircleIcon from '../icons/UserCircleIcon';
import HelpCircleIcon from '../icons/HelpCircleIcon';

export type AdminTab = 'agenda' | 'financeiro' | 'clientes' | 'suporte' | 'conta';

interface BottomNavProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  profilePic?: string;
}

const NavItem = ({ id, label, icon: Icon, active, onClick, profilePic }: { id: AdminTab, label: string, icon: any, active: boolean, onClick: () => void, profilePic?: string }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center justify-center flex-1 py-2 transition-colors ${active ? 'text-theme-primary' : 'text-gray-500'}`}
    >
        {id === 'conta' && profilePic ? (
            <div className={`w-7 h-7 rounded-full overflow-hidden border-2 ${active ? 'border-theme-primary' : 'border-transparent'}`}>
                <img src={profilePic} className="w-full h-full object-cover" alt="Profile" />
            </div>
        ) : (
            <Icon className={`w-6 h-6 mb-1 ${active ? 'text-theme-primary' : 'text-gray-500'}`} />
        )}
        <span className={`text-[10px] font-bold uppercase tracking-tighter ${active ? 'text-theme-primary' : 'text-gray-500'}`}>{label}</span>
    </button>
);

const BottomNav = ({ activeTab, onTabChange, profilePic }: BottomNavProps) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 px-1 py-1 flex items-center justify-around z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-colors">
            <NavItem id="agenda" label="Agenda" icon={CalendarIcon} active={activeTab === 'agenda'} onClick={() => onTabChange('agenda')} />
            <NavItem id="financeiro" label="Finanças" icon={DollarSignIcon} active={activeTab === 'financeiro'} onClick={() => onTabChange('financeiro')} />
            <NavItem id="clientes" label="Clientes" icon={UsersIcon} active={activeTab === 'clientes'} onClick={() => onTabChange('clientes')} />
            <NavItem id="suporte" label="Suporte" icon={HelpCircleIcon} active={activeTab === 'suporte'} onClick={() => onTabChange('suporte')} />
            <NavItem id="conta" label="Conta" icon={UserCircleIcon} active={activeTab === 'conta'} onClick={() => onTabChange('conta')} profilePic={profilePic} />
        </nav>
    );
};

export default BottomNav;
