
import React, { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { MonthlyPlan } from '../../types';

const PlanEditor = () => {
  const { monthlyPlans, addMonthlyPlan, updateMonthlyPlan, deleteMonthlyPlan } = useAppContext();
  const [editingPlan, setEditingPlan] = useState<MonthlyPlan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEdit = (plan: MonthlyPlan) => {
    setEditingPlan(plan);
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setEditingPlan(null);
    setIsModalOpen(true);
  };

  const handleSave = (plan: Omit<MonthlyPlan, 'id'> | MonthlyPlan) => {
    if ('id' in plan) {
      updateMonthlyPlan(plan);
    } else {
      addMonthlyPlan(plan);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Planos Mensais</h2>
        <button onClick={handleNew} className="bg-amber-500 text-white font-bold py-2 px-4 rounded-xl text-xs shadow-lg">
          + Novo Plano
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {monthlyPlans.length > 0 ? monthlyPlans.map(plan => (
          <div key={plan.id} className="p-5 bg-gray-900/40 rounded-3xl border border-gray-800 flex items-center justify-between shadow-xl">
            <div className="flex items-center">
                <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mr-4 border border-amber-500/20">
                    <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                  <p className="font-bold text-gray-100 text-[15px]">{plan.name}</p>
                  <p className="text-[11px] text-gray-500 font-medium">
                    Mensalidade: R$ {plan.price.toFixed(2)}
                  </p>
                </div>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleEdit(plan)} className="p-2 bg-amber-500/10 text-amber-500 rounded-xl hover:bg-amber-500 hover:text-white transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </button>
              <button onClick={() => deleteMonthlyPlan(plan.id)} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        )) : (
            <div className="text-center py-10 bg-gray-900/20 rounded-3xl border border-dashed border-gray-800">
                <p className="text-gray-600 text-sm">Nenhum plano mensal cadastrado.</p>
            </div>
        )}
      </div>
      {isModalOpen && <PlanModal plan={editingPlan} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
    </div>
  );
};

const PlanModal = ({ plan, onSave, onClose }: { plan: MonthlyPlan | null, onSave: (plan: Omit<MonthlyPlan, 'id'> | MonthlyPlan) => void, onClose: () => void }) => {
  const [formData, setFormData] = useState({
    name: plan?.name || '',
    price: plan?.price || 0,
    description: plan?.description || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'price' ? Number(value) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (plan) {
      onSave({ ...plan, ...formData });
    } else {
      onSave(formData);
    }
  };

  const inputStyle = "mt-1 block w-full px-4 py-3 bg-gray-700 border-gray-600 rounded-xl text-white text-sm focus:ring-amber-500 focus:border-amber-500";

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-sm p-4">
      <div className="bg-gray-800 rounded-[32px] shadow-2xl p-8 w-full max-w-md border border-gray-700">
        <h3 className="text-xl font-bold mb-6 text-white text-center">{plan ? 'Editar Plano' : 'Novo Plano Mensal'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Nome do Plano</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputStyle} />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Valor Mensal (R$)</label>
            <input type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} required className={inputStyle} />
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Descrição/Benefícios</label>
            <textarea name="description" value={formData.description} onChange={handleChange} className={`${inputStyle} h-24 resize-none`} placeholder="Ex: 4 cortes de cabelo por mês + 1 barba grátis"></textarea>
          </div>
          <div className="flex flex-col space-y-3 pt-6">
            <button type="submit" className="w-full bg-amber-500 text-white font-bold py-4 rounded-2xl shadow-xl hover:bg-amber-600">Salvar Alterações</button>
            <button type="button" onClick={onClose} className="w-full bg-transparent text-gray-400 font-bold py-2 hover:text-white transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlanEditor;
