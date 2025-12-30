
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../contexts/AppContext';

interface AdminBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate: string;
}

const AdminBookingModal = ({ isOpen, onClose, initialDate }: AdminBookingModalProps) => {
  const { 
    services, 
    professionals, 
    addAppointment, 
    confirmAppointment,
    appointments,
    businessHours 
  } = useAppContext();

  const [formData, setFormData] = useState({
    clientName: '',
    clientLastName: '',
    clientPhone: '',
    serviceId: services[0]?.id || '',
    professionalId: professionals[0]?.id || '',
    date: initialDate,
    time: ''
  });
  
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [error, setError] = useState('');

  // Effect to update available time slots
  useEffect(() => {
    if (!formData.serviceId || !formData.professionalId || !formData.date) {
      setAvailableSlots([]);
      return;
    }

    const service = services.find(s => s.id === formData.serviceId);
    if (!service) {
        setAvailableSlots([]);
        return;
    }

    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const selectedDayOfWeek = dayNames[new Date(formData.date + 'T00:00:00').getDay()];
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
            .filter(a => a.date === formData.date && a.professionalId === formData.professionalId && a.status !== 'canceled')
            .map(a => {
                const bookedService = services.find(s => s.id === a.serviceId);
                const duration = bookedService?.duration || 0;
                const start = timeToMinutes(a.time);
                return { start, end: start + duration };
            });

        for (let time = startTime; time <= endTime - serviceDuration; time += interval) {
            const slotEnd = time + serviceDuration;
            if ((time < lunchEnd && slotEnd > lunchStart)) continue;
            const isOverlapping = bookedIntervals.some(i => (time < i.end && slotEnd > i.start));
            if (!isOverlapping) {
                const hour = Math.floor(time / 60);
                const minute = time % 60;
                slots.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
            }
        }
        return slots;
    };

    const slots = generateTimeSlots();
    setAvailableSlots(slots);
    
    if (!slots.includes(formData.time)) {
        setFormData(prev => ({ ...prev, time: '' }));
    }

  }, [formData.date, formData.serviceId, formData.professionalId, appointments, services, businessHours]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.clientName || !formData.clientLastName || !formData.clientPhone || !formData.serviceId || !formData.professionalId || !formData.date || !formData.time) {
        setError('Por favor, preencha todos os campos.');
        return;
    }

    const newAppointment = addAppointment({
        clientName: formData.clientName,
        clientLastName: formData.clientLastName,
        clientPhone: formData.clientPhone,
        serviceId: formData.serviceId,
        professionalId: formData.professionalId,
        date: formData.date,
        time: formData.time
    });

    await confirmAppointment(newAppointment.id, false);

    onClose();
  };

  if (!isOpen) return null;

  const inputStyle = "mt-1 block w-full px-3 py-2 bg-gray-700 border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500 text-white";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg m-4 border border-gray-700">
        <h3 className="text-lg font-bold mb-4 text-white">Novo Agendamento (Admin)</h3>
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
            <h4 className="text-md font-semibold text-amber-400 border-b border-gray-600 pb-2">Dados do Cliente</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="clientName" className="block text-sm font-medium text-gray-300">Nome</label>
                    <input type="text" name="clientName" id="clientName" value={formData.clientName} onChange={handleChange} required className={inputStyle} />
                </div>
                <div>
                    <label htmlFor="clientLastName" className="block text-sm font-medium text-gray-300">Sobrenome</label>
                    <input type="text" name="clientLastName" id="clientLastName" value={formData.clientLastName} onChange={handleChange} required className={inputStyle} />
                </div>
            </div>
             <div>
                <label htmlFor="clientPhone" className="block text-sm font-medium text-gray-300">Telefone (com DDD)</label>
                <input type="tel" name="clientPhone" id="clientPhone" value={formData.clientPhone} onChange={handleChange} required className={inputStyle} placeholder="11987654321" />
            </div>

            <h4 className="text-md font-semibold text-amber-400 border-b border-gray-600 pb-2 pt-4">Dados do Agendamento</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="serviceId" className="block text-sm font-medium text-gray-300">Serviço</label>
                    <select name="serviceId" id="serviceId" value={formData.serviceId} onChange={handleChange} required className={inputStyle}>
                        <option value="">Selecione...</option>
                        {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="professionalId" className="block text-sm font-medium text-gray-300">Profissional</label>
                    <select name="professionalId" id="professionalId" value={formData.professionalId} onChange={handleChange} required className={inputStyle}>
                        <option value="">Selecione...</option>
                        {professionals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-300">Data</label>
                    <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} min={new Date().toISOString().split('T')[0]} required className={inputStyle} />
                </div>
                 <div>
                    <label htmlFor="time" className="block text-sm font-medium text-gray-300">Horário</label>
                    <select name="time" id="time" value={formData.time} onChange={handleChange} required className={inputStyle} disabled={availableSlots.length === 0}>
                        <option value="">{availableSlots.length > 0 ? "Selecione..." : "Sem horários"}</option>
                        {availableSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                    </select>
                </div>
            </div>

          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="bg-gray-600 py-2 px-4 border border-gray-500 rounded-md shadow-sm text-sm font-medium text-gray-200 hover:bg-gray-500">Cancelar</button>
            <button type="submit" className="bg-amber-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-amber-600">Agendar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminBookingModal;
