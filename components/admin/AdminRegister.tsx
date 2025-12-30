
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';

type RegisterStep = 'form' | 'verification';

const AdminRegister = () => {
    const { register, verifyActivationCode } = useAppContext();
    const [step, setStep] = useState<RegisterStep>('form');
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [verificationCode, setVerificationCode] = useState('');
    const [error, setError] = useState('');

    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }

        const cleanPhone = formData.phone.replace(/\D/g, '');
        if (cleanPhone.length < 10) {
            setError('Por favor, insira um WhatsApp válido com DDD.');
            return;
        }

        const result = register({
            username: formData.username,
            email: formData.email,
            phone: cleanPhone,
            password: formData.password
        });

        if (result.success && result.code) {
            // Envia para o WhatsApp
            const message = `Seu código de ativação para o Sistema de Agendamento Pro é: ${result.code}`;
            const formatPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
            const whatsappUrl = `https://wa.me/${formatPhone}?text=${encodeURIComponent(message)}`;
            
            setStep('verification');
            window.open(whatsappUrl, '_blank');
        } else {
            setError(result.message);
        }
    };

    const handleVerifySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const result = verifyActivationCode(verificationCode);
        if (result.success) {
            window.location.hash = '/admin';
        } else {
            setError(result.message);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (step === 'verification') {
        return (
            <div className="flex items-center justify-center py-12 px-4">
                <div className="max-w-md w-full space-y-8 bg-gray-900/50 backdrop-blur-md p-10 rounded-[32px] border border-gray-800 shadow-2xl">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/20">
                            <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">
                            Verifique seu <span className="text-amber-500">WhatsApp</span>
                        </h2>
                        <p className="text-gray-500 text-xs mt-2 font-medium">Insira o código de 6 dígitos enviado para você.</p>
                    </div>

                    <form className="mt-8 space-y-6" onSubmit={handleVerifySubmit}>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Código de Ativação</label>
                            <input 
                                type="text" 
                                maxLength={6}
                                required 
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                className="w-full bg-gray-800/50 border border-gray-700 p-5 rounded-2xl text-white text-center text-3xl font-black tracking-[0.5em] outline-none focus:ring-1 focus:ring-amber-500" 
                                placeholder="000000"
                            />
                        </div>

                        {error && <p className="text-red-400 text-xs text-center font-bold uppercase">{error}</p>}

                        <button type="submit" className="w-full btn-primary font-black py-4 rounded-2xl shadow-xl hover:brightness-110 transition-all uppercase tracking-widest text-sm">
                            Confirmar Ativação
                        </button>

                        <button 
                            type="button"
                            onClick={() => setStep('form')}
                            className="w-full text-gray-500 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
                        >
                            &larr; Voltar e Corrigir Dados
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full space-y-8 bg-gray-900/50 backdrop-blur-md p-10 rounded-[32px] border border-gray-800 shadow-2xl">
                <div className="text-center">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter">
                        Configuração <span className="text-amber-500">Inicial</span>
                    </h2>
                    <p className="text-gray-500 text-xs mt-2 font-medium">Crie sua conta de administrador para começar</p>
                </div>
                
                <form className="mt-8 space-y-4" onSubmit={handleRegisterSubmit}>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Nome de Usuário</label>
                        <input name="username" type="text" required onChange={handleChange} className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500" />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">E-mail</label>
                        <input name="email" type="email" required onChange={handleChange} className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500" />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">WhatsApp (para receber código)</label>
                        <input name="phone" type="tel" required onChange={handleChange} className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500" placeholder="11988887777" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Senha</label>
                            <input name="password" type="password" required onChange={handleChange} className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500" />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Confirmar</label>
                            <input name="confirmPassword" type="password" required onChange={handleChange} className="w-full bg-gray-800/50 border border-gray-700 p-4 rounded-2xl text-white outline-none focus:ring-1 focus:ring-amber-500" />
                        </div>
                    </div>

                    {error && <p className="text-red-400 text-xs text-center font-bold uppercase">{error}</p>}

                    <button type="submit" className="w-full btn-primary font-black py-4 rounded-2xl shadow-xl hover:brightness-110 transition-all uppercase tracking-widest text-sm">
                        Cadastrar e Enviar Código
                    </button>
                    
                    <div className="pt-2 text-center">
                        <button 
                            type="button"
                            onClick={() => window.location.hash = '/admin/login'}
                            className="text-gray-500 hover:text-amber-500 text-[10px] font-bold uppercase tracking-widest transition-colors"
                        >
                            Já tem conta? Entrar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminRegister;
