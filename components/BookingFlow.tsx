
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Service, Appointment, Professional } from '../types';
import { useAppContext } from '../contexts/AppContext';
import UserCircleIcon from './icons/UserCircleIcon';
import CalendarIcon from './icons/CalendarIcon';
import { QRCodeSVG } from 'qrcode.react';

type BookingStep = 'date' | 'service' | 'professional' | 'time' | 'details' | 'payment' | 'confirmed';
type PaymentType = 'deposit' | 'full';

export default function BookingFlow() {
  const { services, professionals, appointments, addAppointment, adminSettings, isPremiumActive, businessHours } = useAppContext();
  const [step, setStep] = useState<BookingStep>('date');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientDetails, setClientDetails] = useState({ clientName: '', clientLastName: '', clientPhone: '' });
  const [newAppointment, setNewAppointment] = useState<Appointment | null>(null);
  
  // Payment States
  const [paymentType, setPaymentType] = useState<PaymentType>('deposit');
  const [proofFile, setProofFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Default to current date
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (!selectedDate) setSelectedDate(today);
  }, []);

  if (!isPremiumActive) {
      return (
          <div className="max-w-md mx-auto p-10 bg-gray-900 border border-gray-800 rounded-[40px] text-center shadow-2xl mt-10">
              <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-4">Agenda Fechada</h2>
              <p className="text-gray-400 text-sm leading-relaxed">Este estabelecimento está temporariamente com a agenda fechada. Entre em contato diretamente.</p>
          </div>
      );
  }

  const handleDateSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const confirmDate = () => {
    if (selectedDate) setStep('service');
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    // Reset payment defaults based on service
    if (service.deposit <= 0) {
        setPaymentType('full');
    } else {
        setPaymentType('deposit');
    }
    setStep('professional');
  };

  const handleProfessionalSelect = (professional: Professional) => {
    setSelectedProfessional(professional);
    setStep('time');
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep('details');
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedProfessional || !selectedDate || !selectedTime) return;
    
    // Create the appointment in the system
    const appointment = addAppointment({
      serviceId: selectedService.id,
      professionalId: selectedProfessional.id,
      date: selectedDate,
      time: selectedTime,
      clientName: clientDetails.clientName,
      clientLastName: clientDetails.clientLastName,
      clientPhone: clientDetails.clientPhone
    });
    
    setNewAppointment(appointment);
    setStep('payment'); // Always go to payment step now
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setProofFile(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleFinalize = () => {
    if (proofFile) {
        setStep('confirmed');
    }
  };
  
  const restartBooking = () => {
    setSelectedService(null);
    setSelectedProfessional(null);
    setSelectedTime('');
    setClientDetails({ clientName: '', clientLastName: '', clientPhone: '' });
    setNewAppointment(null);
    setPaymentType('deposit');
    setProofFile(null);
    setStep('date');
  };

  const handleBack = () => {
      if (step === 'service') setStep('date');
      if (step === 'professional') setStep('service');
      if (step === 'time') setStep('professional');
      if (step === 'details') setStep('time');
      if (step === 'payment') setStep('details');
  };

  // Logic to generate available slots
  const availableSlots = useMemo(() => {
    if (!selectedDate || !selectedService || !selectedProfessional) return [];

    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dateObj = new Date(selectedDate + 'T00:00:00');
    const dayOfWeek = dayNames[dateObj.getDay()];
    const todayConfig = businessHours[dayOfWeek];

    if (!todayConfig || !todayConfig.isOpen) return [];

    const timeToMinutes = (t: string) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    };

    const startMinutes = timeToMinutes(todayConfig.startTime);
    const endMinutes = timeToMinutes(todayConfig.endTime);
    const lunchStartMinutes = timeToMinutes(todayConfig.lunchStart);
    const lunchEndMinutes = timeToMinutes(todayConfig.lunchEnd);
    const serviceDuration = selectedService.duration;

    // Get existing appointments for this professional on this date
    const dayAppointments = appointments.filter(
        a => a.date === selectedDate && 
             a.professionalId === selectedProfessional.id && 
             a.status !== 'canceled'
    );

    const slots: string[] = [];
    const now = new Date();
    const isToday = selectedDate === now.toISOString().split('T')[0];
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    for (let time = startMinutes; time <= endMinutes - serviceDuration; time += 15) { // 15 min intervals
        // Check Lunch
        const slotEnd = time + serviceDuration;
        if (time < lunchEndMinutes && slotEnd > lunchStartMinutes) continue;

        // Check Past Time (if today)
        if (isToday && time <= currentMinutes + 30) continue; // +30min buffer

        // Check Overlap
        const isOverlapping = dayAppointments.some(app => {
            const appStart = timeToMinutes(app.time);
            const appService = services.find(s => s.id === app.serviceId);
            const appDuration = appService?.duration || 30;
            const appEnd = appStart + appDuration;
            
            return (time < appEnd && slotEnd > appStart);
        });

        if (!isOverlapping) {
            const h = Math.floor(time / 60);
            const m = time % 60;
            slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
        }
    }

    return slots;
  }, [selectedDate, selectedService, selectedProfessional, businessHours, appointments, services]);

  const getStepTitle = () => {
      switch(step) {
          case 'date': return 'Escolha a Data';
          case 'service': return 'Escolha o Serviço';
          case 'professional': return 'Escolha o Profissional';
          case 'time': return 'Escolha o Horário';
          case 'details': return 'Seus Dados';
          case 'payment': return 'Pagamento';
          case 'confirmed': return 'Agendamento Confirmado';
          default: return '';
      }
  };

  const getStepProgress = () => {
    const steps = ['date', 'service', 'professional', 'time', 'details', 'payment', 'confirmed'];
    const idx = steps.indexOf(step);
    return ((idx + 1) / steps.length) * 100;
  };

  return (
    <div className="max-w-md mx-auto px-4 pb-20">
        {/* Header with Back Button and Progress */}
        {step !== 'confirmed' && (
            <div className="mb-6 sticky top-0 bg-[var(--app-bg)] z-10 py-4 border-b border-gray-800">
                <div className="flex items-center justify-between mb-4 min-h-[40px]">
                    {step !== 'date' ? (
                        <button onClick={handleBack} className="text-gray-400 hover:text-white flex items-center text-sm font-bold uppercase tracking-wider">
                            <span className="mr-1 text-lg">←</span> Voltar
                        </button>
                    ) : <div className="w-10"></div>}
                    
                    {/* Exibe Logo se estiver na etapa de data, senão exibe título */}
                    {step === 'date' ? (
                        <div className="flex items-center justify-center">
                            {adminSettings.profilePicture ? (
                                <div className="h-48 w-48 rounded-full overflow-hidden border-4 border-gray-700 shadow-2xl animate-in zoom-in duration-300">
                                    <img src={adminSettings.profilePicture} alt="Logo" className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <span className="text-lg font-black text-white uppercase tracking-tighter">Agendamento</span>
                            )}
                        </div>
                    ) : (
                        <h2 className="text-lg font-black text-white uppercase tracking-tighter">{getStepTitle()}</h2>
                    )}
                    
                    <div className="w-10"></div> {/* Spacer to balance center alignment */}
                </div>
                <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-amber-500 transition-all duration-500 ease-out" 
                        style={{ width: `${getStepProgress()}%` }}
                    ></div>
                </div>
            </div>
        )}

        {/* STEP 1: DATE */}
        {step === 'date' && (
            <div className="animate-in slide-in-from-right-8 duration-300">
                
                {/* Mensagem de Boas Vindas */}
                <div className="text-center mb-8 space-y-2 animate-in slide-in-from-bottom-4 duration-500 delay-100 mt-4">
                    <h1 className="text-2xl font-black text-white">Seja bem vindo!</h1>
                    <p className="text-gray-400 text-sm leading-relaxed max-w-xs mx-auto">
                        Que bom ter você por aqui! Logo abaixo você poderá escolher a melhor data e horário para ser atendido. Te aguardando viu!
                    </p>
                </div>

                <div className="bg-gray-900/50 p-6 rounded-[32px] border border-gray-800 shadow-xl text-center space-y-6">
                    
                    {/* Header personalizado com ícone e texto lado a lado */}
                    <div className="flex items-center justify-center space-x-4 mb-2">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                            <CalendarIcon className="w-8 h-8 text-amber-500" />
                        </div>
                        <h3 className="text-xl font-black text-white text-left leading-tight max-w-[180px]">
                            Qual dia vc quer agendar?
                        </h3>
                    </div>

                    {/* Agende Aqui + Seta */}
                    <div className="flex flex-col items-center justify-center space-y-1 animate-bounce py-2">
                        <p className="text-amber-500 font-bold uppercase tracking-widest text-[10px]">Agende aqui</p>
                        <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                    </div>

                    <div>
                        <input 
                            type="date" 
                            value={selectedDate}
                            min={new Date().toISOString().split('T')[0]}
                            onChange={handleDateSelect}
                            className="w-full bg-gray-800 border-2 border-gray-700 rounded-2xl px-6 py-4 text-white text-lg font-bold text-center focus:border-amber-500 focus:ring-0 outline-none transition-colors"
                        />
                    </div>
                    <button 
                        onClick={confirmDate} 
                        disabled={!selectedDate}
                        className="w-full btn-primary font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Continuar
                    </button>
                </div>
            </div>
        )}

        {/* STEP 2: SERVICE */}
        {step === 'service' && (
            <div className="space-y-4 animate-in slide-in-from-right-8 duration-300">
                {services.map(service => (
                    <button 
                        key={service.id} 
                        onClick={() => handleServiceSelect(service)}
                        className="w-full bg-gray-900/40 hover:bg-gray-800/60 p-5 rounded-[24px] border border-gray-800 flex items-center text-left transition-all hover:scale-[1.02] active:scale-[0.98] group"
                    >
                        <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mr-4 border border-gray-700 overflow-hidden shrink-0 group-hover:border-amber-500/50 transition-colors">
                            {service.image ? (
                                <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-gray-500 font-bold text-xs">IMG</span>
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-white text-lg leading-tight group-hover:text-amber-500 transition-colors list-item-title">{service.name}</h3>
                            <p className="text-sm text-gray-500 mt-1 list-item-meta">{service.duration} min • <span className="text-amber-500 font-bold list-item-price">R$ {service.price.toFixed(2)}</span></p>
                            {service.deposit > 0 && <p className="text-[10px] text-gray-600 mt-1">Sinal: R$ {service.deposit.toFixed(2)}</p>}
                        </div>
                        <div className="text-gray-600 group-hover:text-amber-500 group-hover:translate-x-1 transition-all">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                        </div>
                    </button>
                ))}
            </div>
        )}

        {/* STEP 3: PROFESSIONAL */}
        {step === 'professional' && (
            <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-right-8 duration-300">
                {professionals.map(prof => (
                    <button 
                        key={prof.id} 
                        onClick={() => handleProfessionalSelect(prof)}
                        className="bg-gray-900/40 hover:bg-gray-800/60 p-6 rounded-[24px] border border-gray-800 flex flex-col items-center text-center transition-all hover:scale-[1.02] active:scale-[0.98] group"
                    >
                        <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4 border-2 border-gray-700 overflow-hidden group-hover:border-amber-500 transition-colors">
                            {prof.photo ? (
                                <img src={prof.photo} alt={prof.name} className="w-full h-full object-cover" />
                            ) : (
                                <UserCircleIcon className="w-10 h-10 text-gray-500" />
                            )}
                        </div>
                        <h3 className="font-bold text-white text-sm group-hover:text-amber-500 transition-colors">{prof.name}</h3>
                    </button>
                ))}
            </div>
        )}

        {/* STEP 4: TIME */}
        {step === 'time' && (
            <div className="animate-in slide-in-from-right-8 duration-300">
                {availableSlots.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {availableSlots.map(time => (
                            <button 
                                key={time} 
                                onClick={() => handleTimeSelect(time)}
                                className="bg-gray-800 hover:bg-amber-500 hover:text-white text-white font-bold py-3 rounded-xl border border-gray-700 hover:border-amber-500 transition-all text-sm"
                            >
                                {time}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="text-center p-10 bg-gray-900/40 rounded-[32px] border border-gray-800">
                        <p className="text-gray-500 font-bold mb-4">Sem horários disponíveis para esta data.</p>
                        <button onClick={() => setStep('date')} className="text-amber-500 text-sm font-bold uppercase tracking-widest hover:underline">Escolher outra data</button>
                    </div>
                )}
            </div>
        )}

        {/* STEP 5: DETAILS (Simplificado: Nome, Sobrenome, Telefone) */}
        {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="space-y-4 animate-in slide-in-from-right-8 duration-300">
                <div className="bg-gray-900/40 p-6 rounded-[32px] border border-gray-800 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Nome</label>
                            <input 
                                type="text" 
                                required
                                value={clientDetails.clientName}
                                onChange={(e) => setClientDetails({...clientDetails, clientName: e.target.value})}
                                className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl text-white outline-none focus:ring-1 focus:ring-amber-500"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Sobrenome</label>
                            <input 
                                type="text" 
                                required
                                value={clientDetails.clientLastName}
                                onChange={(e) => setClientDetails({...clientDetails, clientLastName: e.target.value})}
                                className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl text-white outline-none focus:ring-1 focus:ring-amber-500"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1 mb-1 block">Celular / WhatsApp</label>
                        <input 
                            type="tel" 
                            required
                            placeholder="(11) 99999-9999"
                            value={clientDetails.clientPhone}
                            onChange={(e) => setClientDetails({...clientDetails, clientPhone: e.target.value})}
                            className="w-full bg-gray-800 border border-gray-700 p-3 rounded-xl text-white outline-none focus:ring-1 focus:ring-amber-500"
                        />
                    </div>
                </div>
                
                <div className="bg-gray-900/40 p-5 rounded-[24px] border border-gray-800">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Resumo</p>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-gray-300 text-sm">{selectedService?.name}</span>
                        <span className="text-white font-bold">R$ {selectedService?.price.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')} às {selectedTime}</span>
                        <span>{selectedProfessional?.name}</span>
                    </div>
                </div>

                <button type="submit" className="w-full btn-primary font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:brightness-110 transition-all">
                    Ir para Pagamento
                </button>
            </form>
        )}

        {/* STEP 6: PAYMENT */}
        {step === 'payment' && newAppointment && selectedService && (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
                <div className="text-center">
                    <h3 className="text-xl font-bold text-white mb-2">Pagamento Obrigatório</h3>
                    <p className="text-gray-400 text-sm">Escolha como deseja pagar para confirmar seu horário.</p>
                </div>

                {/* Opções de Pagamento */}
                <div className="grid grid-cols-2 gap-3">
                    {selectedService.deposit > 0 && (
                        <button 
                            onClick={() => setPaymentType('deposit')}
                            className={`p-4 rounded-2xl border transition-all ${paymentType === 'deposit' ? 'bg-amber-500/20 border-amber-500 text-amber-500' : 'bg-gray-900/40 border-gray-800 text-gray-400'}`}
                        >
                            <p className="text-[10px] font-black uppercase tracking-widest">Pagar Sinal</p>
                            <p className="text-xl font-black">R$ {selectedService.deposit.toFixed(2)}</p>
                        </button>
                    )}
                    <button 
                        onClick={() => setPaymentType('full')}
                        className={`p-4 rounded-2xl border transition-all ${paymentType === 'full' ? 'bg-amber-500/20 border-amber-500 text-amber-500' : 'bg-gray-900/40 border-gray-800 text-gray-400'} ${selectedService.deposit <= 0 ? 'col-span-2' : ''}`}
                    >
                        <p className="text-[10px] font-black uppercase tracking-widest">Valor Total</p>
                        <p className="text-xl font-black">R$ {selectedService.price.toFixed(2)}</p>
                    </button>
                </div>

                <div className="bg-white p-6 rounded-[32px] shadow-xl flex flex-col items-center justify-center space-y-4">
                     <div className="text-center">
                        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1">Valor a Pagar</p>
                        <p className="text-3xl font-black text-gray-900">
                            R$ {paymentType === 'deposit' ? selectedService.deposit.toFixed(2) : selectedService.price.toFixed(2)}
                        </p>
                     </div>
                     
                     {/* QR Code Simulation */}
                     <div className="p-2 bg-white border border-gray-100 rounded-xl">
                        <QRCodeSVG value={adminSettings.pixKey || "00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-4266141740005204000053039865802BR5913Barbearia Pro6008Sao Paulo62070503***63046109"} size={180} />
                     </div>

                     <div className="w-full bg-gray-100 p-3 rounded-xl flex items-center justify-between">
                        <span className="text-xs font-mono text-gray-600 truncate max-w-[200px]">{adminSettings.pixKey || "Chave PIX não configurada"}</span>
                        <button 
                            onClick={() => navigator.clipboard.writeText(adminSettings.pixKey)}
                            className="text-[10px] font-bold uppercase text-amber-600 hover:text-amber-700 bg-amber-100 px-2 py-1 rounded"
                        >
                            Copiar Chave
                        </button>
                     </div>
                </div>

                {/* Upload Comprovante */}
                <div className="bg-gray-900/40 border border-gray-800 p-4 rounded-2xl">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Envio do Comprovante</p>
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`w-full h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors ${proofFile ? 'border-green-500 bg-green-500/10' : 'border-gray-700 hover:border-gray-500 bg-gray-800/50'}`}
                    >
                        {proofFile ? (
                            <div className="flex items-center space-x-2 text-green-500">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                <span className="text-xs font-bold uppercase">Comprovante Anexado</span>
                            </div>
                        ) : (
                            <>
                                <svg className="w-6 h-6 text-gray-400 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                <span className="text-[10px] font-bold text-gray-400 uppercase">Toque para anexar comprovante</span>
                            </>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </div>
                </div>

                <div className="space-y-3">
                    <button 
                        onClick={handleFinalize} 
                        disabled={!proofFile}
                        className="w-full btn-primary font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Confirmar e Enviar
                    </button>
                    <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-xl text-center">
                        <p className="text-yellow-500 text-[10px] font-bold uppercase tracking-tight leading-tight">
                            Importante: O agendamento só será confirmado após o recebimento do comprovante de pagamento.
                        </p>
                    </div>
                </div>
            </div>
        )}

        {/* STEP 7: CONFIRMED */}
        {step === 'confirmed' && newAppointment && (
            <div className="text-center space-y-8 py-10 animate-in zoom-in duration-500">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(34,197,94,0.4)]">
                    <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                
                <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Solicitação Enviada!</h2>
                    <p className="text-gray-400 text-sm max-w-xs mx-auto">Recebemos seu comprovante. Aguarde a confirmação final no WhatsApp.</p>
                </div>

                <div className="bg-gray-900/60 p-6 rounded-[32px] border border-gray-800 text-left space-y-3 max-w-sm mx-auto">
                    <div className="flex justify-between">
                        <span className="text-gray-500 text-xs font-bold uppercase">Serviço</span>
                        <span className="text-white text-sm font-bold">{selectedService?.name}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 text-xs font-bold uppercase">Profissional</span>
                        <span className="text-white text-sm font-bold">{selectedProfessional?.name}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 text-xs font-bold uppercase">Data e Hora</span>
                        <span className="text-white text-sm font-bold">{new Date(newAppointment.date + 'T00:00:00').toLocaleDateString('pt-BR')} às {newAppointment.time}</span>
                    </div>
                     <div className="flex justify-between border-t border-gray-700 pt-2 mt-2">
                        <span className="text-amber-500 text-xs font-bold uppercase">Pagamento</span>
                        <span className="text-amber-500 text-sm font-bold">{paymentType === 'deposit' ? 'Sinal' : 'Total'}</span>
                    </div>
                </div>

                <div className="space-y-4">
                    <button 
                        onClick={() => {
                            const typeText = paymentType === 'deposit' ? 'o pagamento do sinal' : 'o pagamento total';
                            const message = `Olá! Realizei o agendamento de ${selectedService?.name} para dia ${new Date(newAppointment.date + 'T00:00:00').toLocaleDateString('pt-BR')} às ${newAppointment.time}. Já realizei ${typeText} e estou enviando o comprovante em anexo!`;
                            const cleanPhone = adminSettings.whatsappNumber.replace(/\D/g, '');
                            const phone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
                            window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
                        }}
                        className="w-full bg-green-600 text-white font-black py-4 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:bg-green-500 transition-all"
                    >
                        Abrir WhatsApp para Enviar
                    </button>
                    <button 
                        onClick={restartBooking}
                        className="text-gray-500 font-bold uppercase text-xs tracking-widest hover:text-white transition-colors"
                    >
                        Fazer outro agendamento
                    </button>
                </div>
            </div>
        )}
    </div>
  );
}
