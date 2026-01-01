
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import AdminBookingModal from './AdminBookingModal';
import CalendarIcon from '../icons/CalendarIcon';

interface CalendarViewProps {
    filterStatus?: 'pending' | 'confirmed' | 'completed' | 'canceled';
    title?: string;
}

const CalendarView = ({ filterStatus, title = "Agenda" }: CalendarViewProps) => {
  const { appointments, services, professionals, confirmAppointment, cancelAppointment, markReminderSent } = useAppContext();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  
  // Reminder State
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [selectedAppointmentForReminder, setSelectedAppointmentForReminder] = useState<string | null>(null);

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter(a => {
          const dateMatch = a.date === selectedDate;
          const statusMatch = filterStatus ? a.status === filterStatus : true;
          return dateMatch && statusMatch;
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, selectedDate, filterStatus]);
  
  const getService = (serviceId: string) => services.find(s => s.id === serviceId);
  const getProfessionalName = (profId: string) => professionals.find(p => p.id === profId)?.name || 'Profissional Removido';
  
  const statusClasses = {
    pending: 'bg-yellow-400/20 text-yellow-300 border-yellow-400/30',
    confirmed: 'bg-green-400/20 text-green-300 border-green-400/30',
    completed: 'bg-blue-400/20 text-blue-300 border-blue-400/30',
    canceled: 'bg-red-400/20 text-red-300 border-red-400/30',
  };

  const statusLabels = {
    pending: 'Pendente',
    confirmed: 'Confirmado',
    completed: 'Concluído',
    canceled: 'Cancelado',
  };

  const formatWhatsAppNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
  };

  const handleConfirm = async (id: string) => {
    const app = appointments.find(a => a.id === id);
    if (!app) return;

    await confirmAppointment(id);
    
    const service = getService(app.serviceId);
    const dateFormatted = new Date(app.date + 'T00:00:00').toLocaleDateString('pt-BR');
    
    const message = `Opa, ${app.clientName} belezinha? Tudo certo com o seu agendamento: seu horário para ${service?.name || 'seu serviço'} está confirmado para o dia ${dateFormatted}, às ${app.time}. Nos vemos em breve! 👋`;
    
    const whatsappUrl = `https://wa.me/${formatWhatsAppNumber(app.clientPhone)}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCancel = async (id: string) => {
    const app = appointments.find(a => a.id === id);
    if (!app) return;

    await cancelAppointment(id);

    const service = getService(app.serviceId);
    const dateFormatted = new Date(app.date + 'T00:00:00').toLocaleDateString('pt-BR');
    
    const message = `Olá, ${app.clientName}. Seu agendamento para ${service?.name || 'seu serviço'} no dia ${dateFormatted} às ${app.time} foi cancelado. 👋`;
    
    const whatsappUrl = `https://wa.me/${formatWhatsAppNumber(app.clientPhone)}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const openReminderModal = (id: string) => {
    setSelectedAppointmentForReminder(id);
    setReminderModalOpen(true);
  };

  const sendReminder = (timeFrame: string) => {
    if (!selectedAppointmentForReminder) return;
    const app = appointments.find(a => a.id === selectedAppointmentForReminder);
    if (!app) return;

    const service = getService(app.serviceId);
    let message = '';

    if (timeFrame === '24h') {
        message = `Olá ${app.clientName}! Passando para lembrar do seu agendamento de amanhã (${new Date(app.date + 'T00:00:00').toLocaleDateString('pt-BR')}) às ${app.time} para ${service?.name}. Confirmado?`;
    } else if (timeFrame === '1h') {
        message = `Oi ${app.clientName}! Seu horário é daqui a pouco, às ${app.time}. Estamos te aguardando! 💈`;
    } else if (timeFrame === '30min') {
        message = `Opa ${app.clientName}, tudo certo? Só lembrando que seu corte é em 30 minutos!`;
    }

    const whatsappUrl = `https://wa.me/${formatWhatsAppNumber(app.clientPhone)}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    markReminderSent(selectedAppointmentForReminder);
    setReminderModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-white tracking-tighter uppercase">{title}</h2>
        <div className="flex items-center gap-2">
          {!filterStatus && (
              <button 
                onClick={() => setIsBookingModalOpen(true)}
                className="bg-amber-500 text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-widest hover:bg-amber-600 transition-colors shadow-lg"
              >
                + Novo Agendamento
              </button>
          )}
          <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="p-3 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white focus:ring-amber-500 outline-none shadow-inner"
          />
        </div>
      </div>

      <div className="bg-gray-900/40 rounded-[32px] border border-gray-800 overflow-hidden shadow-2xl backdrop-blur-sm">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/20">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Lista de Atendimentos</p>
            <p className="text-[10px] font-black text-amber-500 uppercase">{new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}</p>
        </div>
        {filteredAppointments.length > 0 ? (
          <ul className="divide-y divide-gray-800">
            {filteredAppointments.map(appointment => (
              <li key={appointment.id} className={`p-4 sm:p-5 transition-colors hover:bg-gray-800/20 ${appointment.status === 'canceled' ? 'opacity-40' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center">
                    <div className="flex flex-col items-center justify-center bg-gray-800 border border-gray-700 rounded-2xl p-3 min-w-[75px] shadow-lg">
                        <span className="text-xl font-black text-white-force leading-none tracking-tighter">{appointment.time}</span>
                    </div>
                    <div className="ml-4">
                      <p className="font-bold text-gray-100 text-sm">{appointment.clientName} {appointment.clientLastName}</p>
                      <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mt-0.5">{getService(appointment.serviceId)?.name || 'Serviço'}</p>
                      <p className="text-[10px] text-gray-500 mt-1 font-medium">{getProfessionalName(appointment.professionalId)} • {appointment.clientPhone}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-3">
                    <span className={`px-2 py-0.5 text-[8px] uppercase font-black border rounded-md tracking-widest ${statusClasses[appointment.status]}`}>
                      {statusLabels[appointment.status]}
                    </span>
                    
                    <div className="flex space-x-2">
                        {/* Lembrete Button */}
                        {appointment.status !== 'canceled' && appointment.status !== 'completed' && (
                            <button onClick={() => openReminderModal(appointment.id)} className={`p-2 rounded-xl border transition-all shadow-lg ${appointment.reminderSent ? 'bg-amber-500 text-white border-amber-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-amber-500 hover:border-amber-500/50'}`} title="Enviar Lembrete">
                                <svg className="w-4 h-4" fill={appointment.reminderSent ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                            </button>
                        )}

                        {appointment.status === 'pending' && (
                        <>
                            <button onClick={() => handleConfirm(appointment.id)} className="p-2 bg-green-500/10 text-green-400 rounded-xl border border-green-500/30 hover:bg-green-500 hover:text-white transition-all shadow-lg" title="Confirmar">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                            </button>
                            <button onClick={() => handleCancel(appointment.id)} className="p-2 bg-red-500/10 text-red-400 rounded-xl border border-red-500/30 hover:bg-red-500 hover:text-white transition-all shadow-lg" title="Cancelar">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </>
                        )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-16 text-center">
            <div className="text-gray-700 mb-4">
                <CalendarIcon className="w-16 h-16 mx-auto opacity-10" />
            </div>
            <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Sem agendamentos para hoje.</p>
          </div>
        )}
      </div>

      {isBookingModalOpen && <AdminBookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
        initialDate={selectedDate}
      />}

      {reminderModalOpen && (
          <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-gray-800 w-full max-w-sm rounded-[32px] p-8 border border-gray-700 shadow-2xl">
                <h3 className="text-lg font-black text-white uppercase tracking-tighter mb-6 text-center">Enviar Lembrete</h3>
                <div className="space-y-3">
                    <button onClick={() => sendReminder('24h')} className="w-full bg-gray-700 hover:bg-amber-500 hover:text-white text-gray-300 font-bold py-4 rounded-2xl border border-gray-600 transition-all text-sm uppercase tracking-wide">
                        24h Antes (Amanhã)
                    </button>
                    <button onClick={() => sendReminder('1h')} className="w-full bg-gray-700 hover:bg-amber-500 hover:text-white text-gray-300 font-bold py-4 rounded-2xl border border-gray-600 transition-all text-sm uppercase tracking-wide">
                        1h Antes (Hoje)
                    </button>
                    <button onClick={() => sendReminder('30min')} className="w-full bg-gray-700 hover:bg-amber-500 hover:text-white text-gray-300 font-bold py-4 rounded-2xl border border-gray-600 transition-all text-sm uppercase tracking-wide">
                        30min Antes (Urgente)
                    </button>
                </div>
                <button onClick={() => setReminderModalOpen(false)} className="w-full mt-6 text-gray-500 font-bold uppercase text-[10px] tracking-widest hover:text-white transition-colors">Cancelar</button>
            </div>
          </div>
      )}
    </div>
  );
};

export default CalendarView;
