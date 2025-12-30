
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';

const AdminLogin = () => {
    const { login } = useAppContext();

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (login(identifier, password)) {
            window.location.hash = '/admin';
        } else {
            setError('Credenciais incorretas ou acesso não autorizado.');
        }
    };

    return (
        <div className="flex items-center justify-center py-12 px-4 animate-in fade-in zoom-in duration-300">
            <div className="max-w-md w-full space-y-8 bg-gray-900/50 backdrop-blur-md p-10 rounded-[32px] border border-gray-800 shadow-2xl relative overflow-hidden">
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl"></div>
                
                <div className="text-center relative z-10">
                    <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
                        <svg className="w-10 h-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter">
                        Área <span className="text-amber-500">Restrita</span>
                    </h2>
                    <p className="text-gray-500 text-xs mt-2 font-medium">Acesse o painel administrativo para gerenciar sua barbearia</p>
                </div>
                
                <form className="mt-8 space-y-5 relative z-10" onSubmit={handleLoginSubmit}>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">Usuário, E-mail ou Celular</label>
                        <input 
                            type="text" 
                            required 
                            value={identifier} 
                            onChange={(e) => setIdentifier(e.target.value)} 
                            className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all outline-none placeholder-gray-600" 
                            placeholder="Seu identificador"
                        />
                    </div>
                    
                    <div>
                        <div className="flex justify-between items-center mb-1.5 ml-1">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">Sua Senha</label>
                            <button 
                                type="button"
                                onClick={() => window.location.hash = '/admin/recovery'}
                                className="text-[9px] text-amber-500/70 hover:text-amber-500 font-bold uppercase tracking-widest transition-colors"
                            >
                                Esqueceu a senha?
                            </button>
                        </div>
                        <input 
                            type="password" 
                            required 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all outline-none placeholder-gray-600" 
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-center">
                            <p className="text-red-400 text-[11px] font-bold uppercase tracking-tight">{error}</p>
                        </div>
                    )}

                    <button type="submit" className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-amber-600 hover:shadow-amber-500/20 transition-all uppercase tracking-widest text-sm active:scale-[0.98]">
                        Entrar no Painel
                    </button>

                    <div className="pt-4 text-center space-y-4">
                        <button 
                            type="button"
                            onClick={() => window.location.hash = '/admin/register'}
                            className="text-amber-500 hover:text-amber-400 text-[11px] font-bold uppercase tracking-widest transition-colors block w-full border border-amber-500/20 py-3 rounded-2xl hover:bg-amber-500/5"
                        >
                            Não tem uma conta? Cadastre-se
                        </button>

                        <button 
                            type="button"
                            onClick={() => window.location.hash = '/'}
                            className="text-gray-500 hover:text-white text-[11px] font-bold uppercase tracking-widest transition-colors flex items-center justify-center w-full group pt-2"
                        >
                            <span className="mr-2 group-hover:-translate-x-1 transition-transform">&larr;</span> Voltar para Agendamento
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
