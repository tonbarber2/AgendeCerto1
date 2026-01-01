
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import UserCircleIcon from '../icons/UserCircleIcon';

interface SettingsViewProps {
    showOnly?: 'general' | 'hours';
    onBack?: () => void;
}

const SOUND_LABELS: Record<string, string> = {
  default: 'Padrão (Digital)',
  chime: 'Chime (Suave)',
  ding: 'Ding (Rápido)',
  bell: 'Sino (Clássico)'
};

const FONT_FAMILIES: Record<string, string> = {
    'Inter': 'Inter (Padrão)',
    'Poppins': 'Poppins (Moderna)',
    'Lato': 'Lato (Clássica)',
    'Montserrat': 'Montserrat (Elegante)',
    'Open Sans': 'Open Sans (Legível)',
    'Arial': 'Arial (Sistema)',
    'Times New Roman': 'Times New Roman (Serifa)'
};

const TimeInput = ({ label, day, field, value, onChange, disabled }: { label: string, day: string, field: string, value: string, onChange: (day: string, field: string, value: string) => void, disabled: boolean }) => (
    <div>
        <label className="block text-[10px] font-bold text-gray-500 uppercase">{label}</label>
        <input 
            type="time" 
            value={value} 
            onChange={(e) => onChange(day, field, e.target.value)} 
            disabled={disabled}
            className="mt-1 block w-full px-2 py-1.5 bg-gray-800 border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)] text-white text-xs disabled:opacity-30"
        />
    </div>
);

const ColorPicker = ({ label, name, value, onChange }: { label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
    <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl border border-gray-700">
        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
        <div className="flex items-center space-x-3">
            <span className="text-[10px] font-mono text-gray-500">{value?.toUpperCase()}</span>
            <input 
                type="color" 
                name={name} 
                value={value || '#000000'} 
                onChange={onChange}
                className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer overflow-hidden" 
            />
        </div>
    </div>
);

const SettingsView = ({ showOnly, onBack }: SettingsViewProps) => {
    const { businessHours, updateBusinessHours, adminSettings, updateAdminSettings } = useAppContext();
    const [hours, setHours] = useState(businessHours);
    const [settings, setSettings] = useState(adminSettings);
    const [isSaving, setIsSaving] = useState(false);

    const daysOfWeek = [
        { key: 'monday', label: 'Segunda-feira' },
        { key: 'tuesday', label: 'Terça-feira' },
        { key: 'wednesday', label: 'Quarta-feira' },
        { key: 'thursday', label: 'Quinta-feira' },
        { key: 'friday', label: 'Sexta-feira' },
        { key: 'saturday', label: 'Sábado' },
        { key: 'sunday', label: 'Domingo' },
    ];

    const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as any;
        const val = type === 'checkbox' ? (e.target as any).checked : value;
        
        if (name === 'themeMode') {
            const isLight = value === 'light';
            // Quando troca o tema, redefinimos algumas cores para garantir legibilidade,
            // mas mantemos as personalizadas se o usuário as alterou manualmente antes.
            // Para simplificar, vamos definir defaults sensatos ao trocar.
            
            const nextSettings = { 
                ...settings, 
                themeMode: value as 'light' | 'dark', 
                backgroundColor: isLight ? '#ffffff' : '#000000', // Força Branco/Preto
                textColor: isLight ? '#000000' : '#ffffff',
                mutedTextColor: isLight ? '#4b5563' : '#9ca3af',
                listTitleColor: isLight ? '#000000' : '#ffffff',
                listMetaColor: isLight ? '#6b7280' : '#9ca3af'
            };
            setSettings(nextSettings);
        } else {
            setSettings({ ...settings, [name]: val });
        }
    };
    
    const handleHoursChange = (day: string, field: string, value: string | boolean) => {
        setHours(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'bg') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSettings(prev => ({ 
                    ...prev, 
                    [type === 'profile' ? 'profilePicture' : 'clientPageBackground']: reader.result as string 
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const removeBackgroundImage = () => {
        setSettings(prev => ({ ...prev, clientPageBackground: '' }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        if (showOnly === 'general' || !showOnly) updateAdminSettings(settings);
        if (showOnly === 'hours' || !showOnly) updateBusinessHours(hours);
        setTimeout(() => {
            setIsSaving(false);
            if (onBack) onBack();
        }, 800);
    };

    return (
        <div className="space-y-6">
            {onBack && (
                <button onClick={onBack} className="text-theme-primary flex items-center text-sm font-medium">
                    <span className="mr-1">←</span> Voltar
                </button>
            )}

            <form onSubmit={handleSave} className="space-y-6 pb-24">
                {(showOnly === 'general' || !showOnly) && (
                    <div className="space-y-6">
                        <div className="bg-gray-900/40 p-6 rounded-2xl border border-gray-800 space-y-6 shadow-xl">
                            <h3 className="text-lg font-bold text-white">Meus dados</h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Upload Logo */}
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Logotipo / Foto</label>
                                    <div className="flex items-center space-x-4">
                                        <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-700 shadow-inner shrink-0">
                                            {settings.profilePicture ? (
                                            <img src={settings.profilePicture} alt="Admin" className="w-full h-full object-cover" />
                                            ) : (
                                            <UserCircleIcon className="w-8 h-8 text-gray-600" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <label htmlFor="profilePicture" className="block text-center cursor-pointer bg-gray-800 text-gray-300 text-[10px] font-black uppercase py-2.5 px-3 rounded-xl hover:bg-gray-700 transition-colors border border-gray-700">
                                                Trocar Logo
                                            </label>
                                            <input type="file" id="profilePicture" accept="image/*" onChange={(e) => handleImageUpload(e, 'profile')} className="hidden" />
                                        </div>
                                    </div>
                                </div>

                                {/* Upload Background Fosco */}
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Imagem de Fundo (Fosca)</label>
                                    <div className="flex items-center space-x-4">
                                        <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-700 shadow-inner shrink-0">
                                            {settings.clientPageBackground ? (
                                            <img src={settings.clientPageBackground} alt="Fundo" className="w-full h-full object-cover blur-[2px]" />
                                            ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 opacity-50"></div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <label htmlFor="bgImage" className="block text-center cursor-pointer bg-gray-800 text-gray-300 text-[10px] font-black uppercase py-2.5 px-3 rounded-xl hover:bg-gray-700 transition-colors border border-gray-700">
                                                Definir Fundo
                                            </label>
                                            <input type="file" id="bgImage" accept="image/*" onChange={(e) => handleImageUpload(e, 'bg')} className="hidden" />
                                            {settings.clientPageBackground && (
                                                <button type="button" onClick={removeBackgroundImage} className="w-full text-[9px] text-red-400 font-bold uppercase tracking-widest hover:text-red-300 transition-colors">
                                                    Remover Fundo
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-gray-800/50">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">Chave PIX (Sinal)</label>
                                    <input type="text" name="pixKey" value={settings.pixKey} onChange={handleSettingsChange} className="mt-1 block w-full px-4 py-3 bg-gray-800 border-gray-700 rounded-xl text-white text-sm focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)]" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">WhatsApp para Comprovantes</label>
                                    <input type="tel" name="whatsappNumber" value={settings.whatsappNumber} onChange={handleSettingsChange} className="mt-1 block w-full px-4 py-3 bg-gray-800 border-gray-700 rounded-xl text-white text-sm focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)]" />
                                </div>
                            </div>
                        </div>

                        {/* Nova Seção de Notificações */}
                        <div className="bg-gray-900/40 p-6 rounded-2xl border border-gray-800 space-y-6 shadow-xl">
                            <h3 className="text-lg font-bold text-white">Notificações</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl border border-gray-700">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Aviso Sonoro de Novo Agendamento</label>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            name="enableNotificationSound" 
                                            checked={settings.enableNotificationSound} 
                                            onChange={handleSettingsChange} 
                                            className="sr-only peer" 
                                        />
                                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary-color)]"></div>
                                    </label>
                                </div>
                                
                                {settings.enableNotificationSound && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Som de Notificação</label>
                                        <select 
                                            name="notificationSound" 
                                            value={settings.notificationSound} 
                                            onChange={handleSettingsChange}
                                            className="block w-full px-4 py-3 bg-gray-800 border-gray-700 rounded-xl text-white text-sm focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)]"
                                        >
                                            {Object.keys(SOUND_LABELS).map(key => (
                                                <option key={key} value={key}>{SOUND_LABELS[key]}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-gray-900/40 p-6 rounded-2xl border border-gray-800 space-y-6 shadow-xl">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-white">Personalização Visual</h3>
                                <button 
                                    type="button"
                                    onClick={() => setSettings(prev => ({ 
                                        ...prev, 
                                        primaryColor: '#f59e0b', 
                                        accentColor: '#fbbf24', 
                                        backgroundColor: '#ffffff', // Reset p/ Claro
                                        textColor: '#000000',
                                        mutedTextColor: '#5d4037',
                                        themeMode: 'light',
                                        fontFamily: 'Inter',
                                        listTitleColor: '#000000',
                                        listPriceColor: '#f59e0b',
                                        listMetaColor: '#6b7280'
                                    }))}
                                    className="text-[9px] font-black uppercase text-gray-500 hover:text-theme-primary transition-colors"
                                >
                                    Resetar Padrão
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block">Modo de Layout</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            type="button"
                                            onClick={() => handleSettingsChange({ target: { name: 'themeMode', value: 'light' } } as any)}
                                            className={`p-3 rounded-xl border font-bold text-xs transition-all ${settings.themeMode === 'light' ? 'bg-theme-primary text-white border-theme-primary' : 'bg-gray-800 text-gray-400 border-gray-700'}`}
                                        >
                                            Modo Claro
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => handleSettingsChange({ target: { name: 'themeMode', value: 'dark' } } as any)}
                                            className={`p-3 rounded-xl border font-bold text-xs transition-all ${settings.themeMode === 'dark' ? 'bg-theme-primary text-white border-theme-primary' : 'bg-gray-800 text-gray-400 border-gray-700'}`}
                                        >
                                            Modo Escuro
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Modelo de Fonte</label>
                                    <select 
                                        name="fontFamily" 
                                        value={settings.fontFamily} 
                                        onChange={handleSettingsChange}
                                        className="block w-full px-4 py-3 bg-gray-800 border-gray-700 rounded-xl text-white text-sm focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)]"
                                    >
                                        {Object.entries(FONT_FAMILIES).map(([key, label]) => (
                                            <option key={key} value={key}>{label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 gap-3 pt-2">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-2 border-b border-gray-800 pb-1">Cores Gerais</p>
                                    <ColorPicker label="Cor Primária" name="primaryColor" value={settings.primaryColor} onChange={handleSettingsChange} />
                                    <ColorPicker label="Cor de Destaque" name="accentColor" value={settings.accentColor} onChange={handleSettingsChange} />
                                    
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-4 border-b border-gray-800 pb-1">Cores de Texto (Geral)</p>
                                    <ColorPicker label="Cor Principal (Títulos)" name="textColor" value={settings.textColor} onChange={handleSettingsChange} />
                                    <ColorPicker label="Cor Secundária (Textos)" name="mutedTextColor" value={settings.mutedTextColor} onChange={handleSettingsChange} />

                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-4 border-b border-gray-800 pb-1">Cores da Lista (Serviços/Produtos)</p>
                                    <ColorPicker label="Cor do Nome/Título" name="listTitleColor" value={settings.listTitleColor} onChange={handleSettingsChange} />
                                    <ColorPicker label="Cor do Preço" name="listPriceColor" value={settings.listPriceColor} onChange={handleSettingsChange} />
                                    <ColorPicker label="Cor de Info/Tempo" name="listMetaColor" value={settings.listMetaColor} onChange={handleSettingsChange} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {(showOnly === 'hours' || !showOnly) && (
                    <div className="bg-gray-900/40 p-6 rounded-2xl border border-gray-800 space-y-4 shadow-xl">
                        <h3 className="text-lg font-bold text-white mb-2">Horário de Atendimento</h3>
                         {daysOfWeek.map(({ key, label }) => (
                            <div key={key} className="p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-gray-200 text-sm">{label}</span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={hours[key]?.isOpen} onChange={(e) => handleHoursChange(key, 'isOpen', e.target.checked)} className="sr-only peer" />
                                        <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--primary-color)]"></div>
                                    </label>
                                </div>
                                {hours[key]?.isOpen && (
                                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-700/30">
                                        <TimeInput label="Abre às" day={key} field="startTime" value={hours[key].startTime} onChange={handleHoursChange} disabled={false} />
                                        <TimeInput label="Fecha às" day={key} field="endTime" value={hours[key].endTime} onChange={handleHoursChange} disabled={false} />
                                        <TimeInput label="Início Almoço" day={key} field="lunchStart" value={hours[key].lunchStart} onChange={handleHoursChange} disabled={false} />
                                        <TimeInput label="Fim Almoço" day={key} field="lunchEnd" value={hours[key].lunchEnd} onChange={handleHoursChange} disabled={false} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <div className="fixed bottom-20 left-4 right-4 max-w-4xl mx-auto z-50">
                    <button type="submit" className="w-full btn-primary font-bold py-4 rounded-2xl shadow-2xl transition-all flex items-center justify-center">
                        {isSaving ? (
                            <span className="flex items-center"><svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Salvando...</span>
                        ) : 'Salvar Alterações'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SettingsView;
