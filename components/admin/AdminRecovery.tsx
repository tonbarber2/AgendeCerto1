
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';

type RecoveryStep = 'request' | 'verify' | 'success';

const AdminRecovery = () => {
    const { requestPasswordReset, resetPassword } = useAppContext();
    const [step, setStep] = useState<RecoveryStep>('request');
    const [identifier, setIdentifier] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');

    const handleRequestSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        const result = requestPasswordReset(identifier);
        if (result.success && result.code && result.phone) {
            const message = `Seu código de recuperação de senha AgendeCerto é: ${result.code}`;
            const formatPhone = result.phone.startsWith('55') ? result.phone : `55${result.phone}`;
            const whatsappUrl = `https://wa.me/${formatPhone}?text=${encodeURIComponent(message)}`;
            
            window.open(whatsappUrl, '_blank');
            setStep('verify');
        } else {
            setError(result.message);
        }
    };

    const handleResetSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (newPassword.length < 6) {
            setError('A nova senha deve ter pelo menos 6 caracteres.');
            return;
        }

        const result = resetPassword(verificationCode, newPassword);
        if (result.success) {
            setStep('success');
        } else {
            setError(result.message);
        }
    };

    const handleBackToLogin = () => {
        window.location.hash = '/admin/login';
    };

    if (step === 'success') {
        return (
            <div className="flex items-center justify-center py-12 px-4 text-center animate-in fade-in duration-500">
                <div className="max-w-md w-full space-y-8 bg-gray-900/50 backdrop-blur-md p-10 rounded-[32px] border border-gray-800 shadow-2xl">
                    <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto text-green-500 mb-4 border border-green-500/20">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Sucesso!</h2>
                    <p className="text-gray-400 text-sm">Sua senha foi redefinida com segurança. Agora você já pode acessar o painel.</p>
                    <button 
                        onClick={() => window.location.hash = '/admin/login'}
                        className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-amber-600 transition-all uppercase tracking-widest text-sm"
                    >
                        Fazer Login
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'verify') {
        return (
            <div className="flex items-center justify-center py-12 px-4 animate-in slide-in-from-right-4 duration-300">
                <div className="max-w-md w-full space-y-8 bg-gray-900/50 backdrop-blur-md p-10 rounded-[32px] border border-gray-800 shadow-2xl">
                    <div className="text-center">
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Redefinir <span className="text-amber-500">Senha</span></h2>
                        <p className="text-gray-500 text-xs mt-2">Insira o código enviado no seu WhatsApp e sua nova senha.</p>
                    </div>

                    <form className="mt-8 space-y-4" onSubmit={handleResetSubmit}>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Código de 6 dígitos</label>
                            <input 
                                type="text" 
                                required 
                                maxLength={6}
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white text-center text-2xl font-black tracking-widest outline-none focus:ring-1 focus:ring-amber-500 placeholder-gray-700" 
                                placeholder="000000"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Nova Senha</label>
                            <input 
                                type="password" 
                                required 
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500 placeholder-gray-600" 
                                placeholder="Pelo menos 6 caracteres"
                            />
                        </div>

                        {error && <p className="text-red-400 text-xs text-center font-bold uppercase">{error}</p>}

                        <button type="submit" className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-amber-600 transition-all uppercase tracking-widest text-sm">
                            Redefinir Senha
                        </button>

                        <button 
                            type="button"
                            onClick={() => setStep('request')}
                            className="w-full text-gray-500 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
                        >
                            &larr; Voltar para o Passo Anterior
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center py-12 px-4 animate-in fade-in duration-300">
            <div className="max-w-md w-full space-y-8 bg-gray-900/50 backdrop-blur-md p-10 rounded-[32px] border border-gray-800 shadow-2xl">
                <div className="text-center">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Esqueceu a <span className="text-amber-500">Senha?</span></h2>
                    <p className="text-gray-500 text-xs mt-2">Enviaremos um código de recuperação para seu WhatsApp cadastrado.</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleRequestSubmit}>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Usuário, E-mail ou Telefone</label>
                        <input 
                            type="text" 
                            required 
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500 placeholder-gray-600" 
                            placeholder="Ex: joaosilva ou 11988887777"
                        />
                    </div>

                    {error && <p className="text-red-400 text-xs text-center font-bold uppercase">{error}</p>}

                    <button type="submit" className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-amber-600 transition-all uppercase tracking-widest text-sm">
                        Enviar Código de Recuperação
                    </button>

                    <button 
                        type="button"
                        onClick={handleBackToLogin}
                        className="w-full text-gray-500 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center justify-center space-x-2"
                    >
                        <span>&larr;</span>
                        <span>Lembrei a senha! Voltar para Login</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminRecovery;
