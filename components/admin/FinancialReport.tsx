
import React, { useMemo } from 'react';
import { useAppContext } from '../../contexts/AppContext';

const FinancialReport = () => {
  const { appointments, services } = useAppContext();

  const reportData = useMemo(() => {
    const confirmedAppointments = appointments.filter(a => a.status === 'confirmed' || a.status === 'completed');
    const totalRevenue = confirmedAppointments.reduce((sum, app) => {
      const service = services.find(s => s.id === app.serviceId);
      return sum + (service?.price || 0);
    }, 0);
    
    const totalDeposits = confirmedAppointments.reduce((sum, app) => {
      const service = services.find(s => s.id === app.serviceId);
      return sum + (service?.deposit || 0);
    }, 0);

    const appointmentsByService = services.map(service => {
        const count = confirmedAppointments.filter(a => a.serviceId === service.id).length;
        return {
            name: service.name,
            count,
            revenue: count * service.price
        };
    }).filter(item => item.count > 0);

    return {
      totalAppointments: confirmedAppointments.length,
      totalRevenue,
      totalDeposits,
      appointmentsByService,
    };
  }, [appointments, services]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Relatório Financeiro</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-700">
          <h3 className="text-sm font-medium text-gray-400">Agendamentos Válidos</h3>
          <p className="mt-1 text-3xl font-semibold text-white">{reportData.totalAppointments}</p>
        </div>
        <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-700">
          <h3 className="text-sm font-medium text-gray-400">Total em Sinais</h3>
          <p className="mt-1 text-3xl font-semibold text-white">R$ {reportData.totalDeposits.toFixed(2)}</p>
        </div>
        <div className="bg-gray-700/50 p-6 rounded-lg border border-gray-700">
          <h3 className="text-sm font-medium text-gray-400">Receita Total (Potencial)</h3>
          <p className="mt-1 text-3xl font-semibold text-white">R$ {reportData.totalRevenue.toFixed(2)}</p>
        </div>
      </div>
      
      <div>
        <h3 className="text-xl font-bold text-white mb-4">Receita por Serviço</h3>
        <div className="bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-700">
            {reportData.appointmentsByService.length > 0 ? (
                <ul className="divide-y divide-gray-700">
                    {reportData.appointmentsByService.map(service => (
                    <li key={service.name} className="p-4 sm:p-6 flex justify-between items-center">
                        <div>
                        <p className="font-semibold text-gray-200">{service.name}</p>
                        <p className="text-sm text-gray-400">{service.count} agendamento(s)</p>
                        </div>
                        <p className="font-semibold text-amber-400">R$ {service.revenue.toFixed(2)}</p>
                    </li>
                    ))}
                </ul>
            ) : (
                <p className="p-6 text-gray-400">Nenhum dado de serviço para exibir.</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default FinancialReport;
