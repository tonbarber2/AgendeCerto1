
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import UsersIcon from '../icons/UsersIcon';

const ClientsView = () => {
    const { clients } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredClients = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        client.phone.includes(searchTerm)
    ).sort((a, b) => new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime());

    const formatPhone = (phone: string) => {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
    };

    const handleWhatsApp = (phone: string) => {
        const link = `https://wa.me/${formatPhone(phone)}`;
        window.open(link, '_blank');
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white uppercase tracking-tighter">Meus Clientes</h2>
            </div>
            
            <div className="relative">
                <input 
                    type="text" 
                    placeholder="Buscar por nome ou telefone..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-2xl py-3 px-5 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
                <div className="absolute right-4 top-3.5 text-gray-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            <div className="bg-gray-900/40 rounded-[32px] border border-gray-800 overflow-hidden shadow-2xl backdrop-blur-sm">
                <div className="p-4 border-b border-gray-800 bg-gray-900/20">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Lista Completa • {filteredClients.length} Clientes</p>
                </div>
                
                {filteredClients.length > 0 ? (
                    <ul className="divide-y divide-gray-800">
                        {filteredClients.map(client => (
                            <li key={client.id} className="p-5 hover:bg-gray-800/20 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700">
                                            <span className="text-lg font-bold text-gray-300">{client.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white text-sm">{client.name}</h3>
                                            <p className="text-xs text-gray-500">{client.phone}</p>
                                            <div className="flex items-center mt-1 space-x-2">
                                                <span className="bg-amber-500/10 text-amber-500 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                                                    {client.totalVisits} Visitas
                                                </span>
                                                <span className="text-[9px] text-gray-600">
                                                    Última: {new Date(client.lastVisit + 'T00:00:00').toLocaleDateString('pt-BR')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleWhatsApp(client.phone)}
                                        className="p-3 bg-green-500/10 text-green-500 rounded-xl hover:bg-green-500 hover:text-white transition-all border border-green-500/20"
                                    >
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.411.001 12.045a11.871 11.871 0 001.592 5.952L0 24l6.135-1.61a11.82 11.82 0 005.91 1.586h.005c6.637 0 12.048-5.411 12.051-12.047a11.816 11.816 0 00-3.476-8.503z"/>
                                        </svg>
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="p-10 text-center">
                        <div className="text-gray-700 mb-4">
                            <UsersIcon className="w-16 h-16 mx-auto opacity-20" />
                        </div>
                        <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Nenhum cliente encontrado.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientsView;
