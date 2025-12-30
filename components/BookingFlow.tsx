
import React, { useState, useEffect } from 'react';
import { Service, Appointment, Professional } from '../types';
import { useAppContext } from '../contexts/AppContext';
import UserCircleIcon from './icons/UserCircleIcon';

type BookingStep = 'date' | 'service' | 'professional' | 'time' | 'details' | 'payment' | 'confirmed';
type PaymentType = 'deposit' | 'full';

export default function BookingFlow() {
  const { services, professionals, appointments, addAppointment, adminSettings, isPremiumActive } = useAppContext();
  const [step, setStep] = useState<BookingStep>('date');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientDetails, setClientDetails] = useState({ clientName: '', clientLastName: '', clientPhone: '' });
  const [newAppointment, setNewAppointment] = useState<Appointment | null>(null);
  const [paymentType, setPaymentType] = useState<PaymentType>('deposit');

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
  }, []);

  if (!isPremiumActive) {
      return (
          <div className="max-w-md mx-auto p-10 bg-gray-900 border border-gray-800 rounded-[40px] text-center shadow-2xl">
              <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-4">Agenda Fechada</h2>
              <p className="text-gray-400 text-sm leading-relaxed">Este estabelecimento está temporariamente com a agenda fechada. Entre em contato diretamente.</p>
          </div>
      );
  }

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setStep('service');
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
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

  const handleDetailsSubmit = (details: { clientName: string; clientLastName: string; clientPhone: string; }) => {
    if (!selectedService || !selectedProfessional || !selectedDate || !selectedTime) return;
    setClientDetails(details);
    const appointment = addAppointment({
      serviceId: selectedService.id,
      professionalId: selectedProfessional.id,
      date: selectedDate,
      time: selectedTime,
      ...details
    });
    setNewAppointment(appointment);
    setStep('payment');
  };

  const handlePaymentConfirm = () => {
    setStep('confirmed');
  };
  
  const restartBooking = () => {
    setSelectedService(null);
    setSelectedProfessional(null);
    setSelectedTime('');
    setClientDetails({ clientName: '', clientLastName: '', clientPhone: '' });
    setNewAppointment(null);
    setPaymentType('deposit');
    setStep('date');
  };

  const renderStep = () => {
    switch (step) {
      case 'date': return <DateSelector selectedDate={selectedDate} onDateSelect={handleDateSelect} />;
      case 'service': return <ServiceSelector services={services} onSelect={handleServiceSelect} onBack={() => setStep('date')} />;
      case 'professional': return <ProfessionalSelector professionals={professionals} onSelect={handleProfessionalSelect} onBack={() => setStep('service')} />;
      case 'time': return (<TimeSlotSelector service={selectedService!} professional={selectedProfessional!} appointments={appointments} selectedDate={selectedDate} onSelectTime={handleTimeSelect} onBack={() => setStep('professional')} />);
      case 'details': return <ClientDetailsForm onSubmit={handleDetailsSubmit} onBack={() => setStep('time')} />;
      case 'payment': return (<PaymentStep service={selectedService!} appointment={newAppointment!} paymentType={paymentType} setPaymentType={setPaymentType} onConfirm={handlePaymentConfirm} onBack={() => setStep('details')} />);
      case 'confirmed': return <ConfirmationStep appointment={newAppointment!} service={selectedService!} paymentType={paymentType} onNewBooking={restartBooking} />;
      default: return null;
    }
  };

  return (
    <div className="max-w-xl mx-auto p-0 sm:p-4">
        {/* Intro Section */}
        <div className="flex flex-col items-center mb-10 text-center px-4">
            <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden border-2 border-theme-primary mb-6 shadow-2xl transition-transform hover:scale-105">
                {adminSettings.profilePicture ? (
                <img src={adminSettings.profilePicture} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                <UserCircleIcon className="w-14 h-14 text-gray-600" />
                )}
            </div>
            
            <p className="text-gray-300 text-sm sm:text-base font-medium leading-relaxed max-w-sm mb-12">
                Seja bem vindo! Que bom ter você por aqui! Logo abaixo você poderá escolher a melhor data e horário para ser atendido. Te aguardando viu!
            </p>

            <div className="flex flex-col items-center space-y-4 mb-8">
                <h2 className="text-3xl font-black text-white uppercase tracking-widest animate-pulse">
                    AGENDE AQUI
                </h2>
                <div className="animate-bounce">
                    <svg className="w-8 h-8 text-theme-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M19 14l-7 7-7-7" />
                    </svg>
                </div>
            </div>
        </div>

      <div className="bg-transparent pb-20">
        {renderStep()}
      </div>
    </div>
  );
}

// Sub-components
const DateSelector = ({ selectedDate, onDateSelect }: { selectedDate: string; onDateSelect: (date: string) => void }) => {
  const [date, setDate] = useState(selectedDate);
  return (
    <div className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gray-900/60 p-8 rounded-[40px] border border-gray-800 shadow-2xl">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] mb-4">Passo 1: Escolha o Dia</p>
          <input 
            type="date" 
            value={date} 
            min={new Date().toISOString().split('T')[0]} 
            onChange={(e) => setDate(e.target.value)} 
            className="w-full p-5 bg-gray-800/50 border border-gray-700 rounded-2xl text-white text-xl font-black text-center outline-none focus:ring-2 focus:ring-theme-primary transition-all mb-6" 
          />
          <button onClick={() => onDateSelect(date)} className="w-full btn-primary font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:brightness-110 active:scale-95 transition-all">Ver Serviços Disponíveis</button>
      </div>
    </div>
  );
};

const ServiceSelector = ({ services, onSelect, onBack }: { services: Service[], onSelect: (service: Service) => void, onBack: () => void }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
    <div className="flex items-center justify-between px-2">
        <button onClick={onBack} className="text-[10px] font-black text-theme-primary uppercase bg-theme-primary/10 px-4 py-2.5 rounded-xl border border-theme-primary/20 hover:bg-theme-primary/20 transition-all">← Voltar</button>
        <h2 className="text-xl font-black text-white uppercase tracking-tighter">Serviços</h2><div className="w-16"></div>
    </div>
    <div className="space-y-4">
      {services.map(service => (
        <button key={service.id} onClick={() => onSelect(service)} className="w-full group relative overflow-hidden flex items-center p-5 bg-gray-900/80 border border-gray-800 rounded-[32px] hover:border-theme-primary/50 transition-all shadow-lg active:scale-[0.98]">
            <div className="w-14 h-14 bg-gray-800 rounded-2xl mr-5 flex items-center justify-center shrink-0 border border-gray-700 group-hover:bg-gray-700 transition-colors">
                <svg className="w-7 h-7 text-gray-600 group-hover:text-theme-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>
            <div className="flex-grow text-left">
                <h3 className="text-lg font-black text-white mb-1 group-hover:text-theme-primary transition-colors">{service.name}</h3>
                <p className="text-sm font-bold text-gray-400">
                    R$ {service.price.toFixed(2).replace('.', ',')} • {service.duration < 60 ? `${service.duration} min` : `${Math.floor(service.duration/60)}h ${service.duration%60 > 0 ? `${service.duration%60}min` : ''}`}
                </p>
            </div>
            <div className="text-gray-700 group-hover:text-theme-primary transition-all translate-x-0 group-hover:translate-x-1">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" />
                </svg>
            </div>
        </button>
      ))}
    </div>
  </div>
);

const ProfessionalSelector = ({ professionals, onSelect, onBack }: { professionals: Professional[], onSelect: (p: Professional) => void, onBack: () => void }) => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between px-2">
          <button onClick={onBack} className="text-[10px] font-black text-theme-primary uppercase bg-theme-primary/10 px-4 py-2.5 rounded-xl border border-theme-primary/20">← Voltar</button>
          <h2 className="text-xl font-black text-white uppercase tracking-tighter">Profissional</h2><div className="w-16"></div>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {professionals.map(prof => (
          <button key={prof.id} onClick={() => onSelect(prof)} className="w-full flex items-center p-5 bg-gray-900/80 border border-gray-800 rounded-[32px] transition-all group hover:border-theme-primary/50">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-800 mr-5 border-2 border-gray-700 flex items-center justify-center shrink-0 group-hover:border-theme-primary/30 transition-all">
                {prof.photo ? (
                    <img src={prof.photo} alt={prof.name} className="w-full h-full object-cover" />
                ) : (
                    <UserCircleIcon className="w-8 h-8 text-gray-600" />
                )}
            </div>
            <span className="text-lg font-black text-gray-100 uppercase tracking-tighter">{prof.name}</span>
          </button>
        ))}
      </div>
    </div>
);

const TimeSlotSelector = ({ service, professional, appointments, selectedDate, onSelectTime, onBack }: { service: Service, professional: Professional, appointments: Appointment[], selectedDate: string, onSelectTime: (time: string) => void, onBack: () => void }) => {
    const { businessHours } = useAppContext();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const selectedDayOfWeek = dayNames[new Date(selectedDate + 'T00:00:00').getDay()];
    const todayHours = businessHours[selectedDayOfWeek];
    const isClosed = !todayHours || !todayHours.isOpen;

    const timeToMinutes = (timeStr: string) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
    };

    const generateTimeSlots = () => {
        if (isClosed) return [];
        const slots = [];
        const startTime = timeToMinutes(todayHours.startTime);
        const endTime = timeToMinutes(todayHours.endTime);
        const lunchStart = timeToMinutes(todayHours.lunchStart);
        const lunchEnd = timeToMinutes(todayHours.lunchEnd);
        const interval = 15;
        const serviceDuration = service.duration;

        const bookedIntervals = appointments
            .filter(a => a.date === selectedDate && a.professionalId === professional.id && a.status !== 'canceled')
            .map(a => {
                const start = timeToMinutes(a.time);
                return { start, end: start + 30 }; 
            });

        for (let time = startTime; time <= endTime - serviceDuration; time += interval) {
            const slotEnd = time + serviceDuration;
            const isLunchTime = (time < lunchEnd && slotEnd > lunchStart);
            const isBooked = bookedIntervals.some(i => (time < i.end && slotEnd > i.start));
            
            const hour = Math.floor(time / 60);
            const minute = time % 60;
            const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
            
            slots.push({
                time: timeString,
                isAvailable: !isLunchTime && !isBooked
            });
        }
        return slots;
    };

    const allSlots = generateTimeSlots();

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between px-2">
                <button onClick={onBack} className="text-[10px] font-black text-theme-primary uppercase bg-theme-primary/10 px-4 py-2.5 rounded-xl border border-theme-primary/20">← Voltar</button>
                <div className="text-center">
                    <h2 className="text-lg font-black text-white uppercase tracking-tighter">Horário</h2>
                    <p className="text-[10px] text-theme-primary font-black uppercase tracking-widest">{new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}</p>
                </div>
                <div className="w-16"></div>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-4">
                 {isClosed ? (
                    <div className="col-span-full py-20 text-center space-y-4">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500 border border-red-500/20">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <p className="uppercase text-xs font-black text-gray-500 tracking-[0.2em]">Estabelecimento Fechado</p>
                    </div>
                 ) : allSlots.length > 0 ? allSlots.map(slot => (
                    <button 
                        key={slot.time} 
                        onClick={() => slot.isAvailable && onSelectTime(slot.time)} 
                        disabled={!slot.isAvailable}
                        className={`py-5 border rounded-2xl transition-all font-black text-base shadow-lg ${
                            slot.isAvailable 
                            ? 'bg-gray-900/80 border-gray-800 text-white hover:bg-theme-primary hover:border-theme-primary' 
                            : 'bg-gray-950/40 border-gray-900 text-gray-700 cursor-not-allowed line-through opacity-30'
                        }`}
                    >
                        {slot.time}
                    </button>
                )) : (
                    <div className="col-span-full py-20 text-center">
                        <p className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Nenhum horário disponível para este serviço</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const ClientDetailsForm = ({ onSubmit, onBack }: { onSubmit: (details: { clientName: string; clientLastName: string; clientPhone: string; }) => void, onBack: () => void }) => {
  const [formData, setFormData] = useState({ clientName: '', clientLastName: '', clientPhone: '' });
  return (
    <div className="space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="flex items-center justify-between px-2"><button onClick={onBack} className="text-[10px] font-black text-theme-primary uppercase bg-theme-primary/10 px-4 py-2.5 rounded-xl border border-theme-primary/20">← Voltar</button><h2 className="text-xl font-black text-white uppercase tracking-tighter">Seus Dados</h2><div className="w-16"></div></div>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-6 bg-gray-900/60 p-8 rounded-[40px] border border-gray-800 shadow-2xl">
        <div className="space-y-4">
            <div><label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2 mb-2 block">Nome</label><input type="text" required value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} className="w-full px-6 py-5 bg-gray-800/50 border border-gray-700 rounded-2xl text-white outline-none focus:ring-2 focus:ring-theme-primary transition-all font-bold" /></div>
            <div><label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2 mb-2 block">Sobrenome</label><input type="text" required value={formData.clientLastName} onChange={e => setFormData({...formData, clientLastName: e.target.value})} className="w-full px-6 py-5 bg-gray-800/50 border border-gray-700 rounded-2xl text-white outline-none focus:ring-2 focus:ring-theme-primary transition-all font-bold" /></div>
            <div><label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2 mb-2 block">Telefone / WhatsApp</label><input type="tel" required value={formData.clientPhone} onChange={e => setFormData({...formData, clientPhone: e.target.value})} className="w-full px-6 py-5 bg-gray-800/50 border border-gray-700 rounded-2xl text-white outline-none focus:ring-2 focus:ring-theme-primary transition-all font-bold" placeholder="(00) 00000-0000" /></div>
        </div>
        <button type="submit" className="w-full btn-primary font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:brightness-110 active:scale-95 transition-all">Continuar</button>
      </form>
    </div>
  );
};

const PaymentStep = ({ service, appointment, paymentType, setPaymentType, onConfirm, onBack }: { service: Service, appointment: Appointment, paymentType: PaymentType, setPaymentType: (type: PaymentType) => void, onConfirm: () => void, onBack: () => void }) => {
    const { adminSettings } = useAppContext();
    const [copied, setCopied] = useState(false);
    const amount = paymentType === 'deposit' ? service.deposit : service.price;
    const whatsappLink = `https://wa.me/${adminSettings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Agendei ${service.name} dia ${appointment.date} às ${appointment.time}. Segue comprovante de R$ ${amount.toFixed(2).replace('.', ',')}.`)}`;
    
    const copyPix = () => {
        navigator.clipboard.writeText(adminSettings.pixKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="flex items-center justify-between px-2"><button onClick={onBack} className="text-[10px] font-black text-theme-primary uppercase bg-theme-primary/10 px-4 py-2.5 rounded-xl border border-theme-primary/20">← Voltar</button><h2 className="text-xl font-black text-white uppercase tracking-tighter">Pagamento</h2><div className="w-16"></div></div>
            <div className="bg-gray-900/80 p-8 rounded-[40px] border border-gray-800 space-y-8 shadow-2xl">
                <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setPaymentType('deposit')} className={`p-6 rounded-[24px] border transition-all text-left group ${paymentType === 'deposit' ? 'bg-theme-primary border-theme-primary shadow-[0_0_30px_rgba(var(--primary-rgb),0.2)]' : 'bg-gray-800 border-gray-700 hover:border-theme-primary/40'}`}>
                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${paymentType === 'deposit' ? 'text-white' : 'text-gray-500'}`}>Pagar Sinal (Reserva)</p>
                        <p className={`text-2xl font-black ${paymentType === 'deposit' ? 'text-white' : 'text-theme-primary'}`}>R$ {service.deposit.toFixed(2).replace('.', ',')}</p>
                    </button>
                    <button onClick={() => setPaymentType('full')} className={`p-6 rounded-[24px] border transition-all text-left group ${paymentType === 'full' ? 'bg-theme-primary border-theme-primary shadow-[0_0_30px_rgba(var(--primary-rgb),0.2)]' : 'bg-gray-800 border-gray-700 hover:border-theme-primary/40'}`}>
                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${paymentType === 'full' ? 'text-white' : 'text-gray-500'}`}>Pagar Valor Total</p>
                        <p className={`text-2xl font-black ${paymentType === 'full' ? 'text-white' : 'text-theme-primary'}`}>R$ {service.price.toFixed(2).replace('.', ',')}</p>
                    </button>
                </div>
                
                <div 
                    onClick={copyPix}
                    className="bg-gray-800/80 p-6 rounded-3xl border border-gray-700 text-center relative overflow-hidden group cursor-pointer hover:border-theme-primary transition-all active:scale-95 shadow-lg"
                    title="Toque para copiar a chave Pix"
                >
                    <div className="absolute inset-0 bg-theme-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em] mb-3">Chave PIX de Recebimento</p>
                    <p className="text-2xl font-black text-white break-all tracking-tighter mb-4">{adminSettings.pixKey}</p>
                    <div className={`w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center space-x-2 ${copied ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-300 border border-gray-600 group-hover:bg-gray-600'}`}>
                        {copied ? (
                            <><span>Copiado com Sucesso!</span><span>✅</span></>
                        ) : (
                            <><span>Toque para Copiar</span><span>📋</span></>
                        )}
                    </div>
                </div>

                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-3 w-full bg-green-600 text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:bg-green-700 transition-all active:scale-95">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.411.001 12.045a11.871 11.871 0 001.592 5.952L0 24l6.135-1.61a11.82 11.82 0 005.91 1.586h.005c6.637 0 12.048-5.411 12.051-12.047a11.816 11.816 0 00-3.476-8.503z"/></svg>
                    <span>Enviar Comprovante</span>
                </a>
            </div>
            <button onClick={onConfirm} className="w-full bg-theme-primary text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-sm hover:brightness-110 active:scale-95 transition-all">Confirmar Pagamento ✅</button>
        </div>
    );
};

const ConfirmationStep = ({ appointment, service, onNewBooking }: { appointment: Appointment, service: Service, paymentType: any, onNewBooking: () => void }) => {
    return (
        <div className="text-center space-y-8 py-6 animate-in zoom-in fade-in duration-700">
            <div className="w-24 h-24 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto text-amber-500 border-2 border-amber-500/20 shadow-[0_0_50px_rgba(245,158,11,0.2)]">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div className="space-y-2">
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Solicitação Realizada!</h2>
                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl">
                    <p className="text-amber-500 text-sm font-black uppercase tracking-widest leading-relaxed">
                        Atenção: Seu agendamento ainda NÃO está confirmado.
                    </p>
                </div>
                <p className="text-gray-400 text-sm font-medium leading-relaxed px-4">
                    Seu horário só será garantido e confirmado no sistema após o recebimento e conferência do comprovante de pagamento via WhatsApp.
                </p>
            </div>
            <div className="bg-gray-900/80 p-6 rounded-[32px] border border-gray-800 text-left shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-theme-primary/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                <p className="text-theme-primary text-[10px] uppercase font-black tracking-[0.3em] mb-2">Detalhes da Solicitação</p>
                <p className="text-white font-black text-xl mb-1">{service.name}</p>
                <div className="flex items-center space-x-2 text-gray-400 font-bold text-sm">
                    <span>{new Date(appointment.date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</span>
                    <span className="text-theme-primary">•</span>
                    <span>{appointment.time}</span>
                </div>
            </div>
            <button onClick={onNewBooking} className="w-full bg-gray-800/50 text-gray-400 font-black py-5 rounded-2xl border border-gray-800 shadow-xl uppercase tracking-widest text-xs hover:text-white transition-all">Novo Agendamento</button>
        </div>
    );
};
