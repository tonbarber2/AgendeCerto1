
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import HelpCircleIcon from '../icons/HelpCircleIcon';
import { useAppContext } from '../../contexts/AppContext';

const SupportView = () => {
    const [chatInput, setChatInput] = useState('');
    const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
        { role: 'ai', text: 'Olá! Sou seu assistente de suporte especializado no AgendeCerto. Como posso ajudar você hoje?' }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim() || isLoading) return;

        const userText = chatInput;
        setChatInput('');
        setMessages(prev => [...prev, { role: 'user', text: userText }]);
        setIsLoading(true);

        try {
            if (!process.env.API_KEY) {
                setMessages(prev => [...prev, { role: 'ai', text: 'Atenção: A chave da API Gemini não foi detectada. Por favor, entre em contato via WhatsApp para suporte manual.' }]);
                setIsLoading(false);
                return;
            }

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `Você é o suporte técnico do app "AgendeCerto". Responda de forma rápida, objetiva e amigável às dúvidas do administrador sobre o sistema. Pergunta: ${userText}`;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
            });

            setMessages(prev => [...prev, { role: 'ai', text: response.text || 'Não consegui entender, pode repetir?' }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'ai', text: 'Erro ao processar sua dúvida. Tente o WhatsApp.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col space-y-1">
                <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <h2 className="text-2xl font-bold text-white">Suporte Técnico</h2>
                </div>
                <p className="text-gray-400 text-sm font-medium">Tire dúvidas sobre o sistema.</p>
            </header>

            <div className="bg-gray-900/60 rounded-[32px] border border-gray-800 overflow-hidden flex flex-col h-[450px] shadow-2xl relative">
                <div className="p-4 border-b border-gray-800 bg-gray-900/40 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/20">
                            <HelpCircleIcon className="w-4 h-4 text-amber-500" />
                        </div>
                        <h3 className="text-sm font-bold text-white">Assistente AI</h3>
                    </div>
                </div>

                <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4 hide-scrollbar">
                    {messages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-xs ${m.role === 'user' ? 'bg-amber-500 text-white font-bold' : 'bg-gray-800 text-gray-200'}`}>
                                {m.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && <div className="text-[10px] text-gray-500 font-bold animate-pulse">Pensando...</div>}
                </div>

                <form onSubmit={handleSendMessage} className="p-3 bg-gray-900/80 border-t border-gray-800 flex space-x-2">
                    <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Como posso ajudar?" className="flex-grow bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-xs text-white outline-none" />
                    <button type="submit" disabled={isLoading} className="bg-amber-500 text-white p-3 rounded-xl shadow-lg disabled:opacity-50">Enviar</button>
                </form>
            </div>
        </div>
    );
};

export default SupportView;
