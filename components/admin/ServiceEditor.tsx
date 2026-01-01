
import React, { useState, useRef } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { Service } from '../../types';

const ServiceEditor = () => {
  const { services, addService, updateService, deleteService } = useAppContext();
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  const handleSave = (service: Omit<Service, 'id'> | Service) => {
    if ('id' in service) {
      updateService(service);
    } else {
      addService(service);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Catálogo de Serviços</h2>
        <button onClick={handleNew} className="bg-amber-500 text-white font-bold py-2 px-4 rounded-xl text-xs shadow-lg">
          + Novo
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {services.map(service => (
          <div key={service.id} className="p-5 bg-gray-900/40 rounded-3xl border border-gray-800 flex items-center justify-between shadow-xl">
            <div className="flex items-center">
                <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mr-4 border border-gray-700 overflow-hidden shrink-0">
                    {service.image ? (
                        <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
                    ) : (
                        <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    )}
                </div>
                <div>
                  <p className="font-bold text-gray-100 text-[15px] list-item-title">{service.name}</p>
                  <p className="text-[11px] text-gray-500 font-medium list-item-meta">
                    {service.duration} min • <span className="list-item-price">R$ {service.price.toFixed(2)}</span>
                  </p>
                  <p className="text-[10px] text-gray-600">Sinal: R$ {service.deposit.toFixed(2)}</p>
                </div>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleEdit(service)} className="p-2 bg-amber-500/10 text-amber-500 rounded-xl hover:bg-amber-500 hover:text-white transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </button>
              <button onClick={() => deleteService(service.id)} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
      {isModalOpen && <ServiceModal service={editingService} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
    </div>
  );
};

const ServiceModal = ({ service, onSave, onClose }: { service: Service | null, onSave: (service: Omit<Service, 'id'> | Service) => void, onClose: () => void }) => {
  const [formData, setFormData] = useState({
    name: service?.name || '',
    duration: service?.duration || 30,
    price: service?.price || 0,
    deposit: service?.deposit || 0,
    image: service?.image || ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'name' ? value : Number(value) }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (service) {
      onSave({ ...service, ...formData });
    } else {
      onSave(formData);
    }
  };

  const inputStyle = "mt-1 block w-full px-4 py-3 bg-gray-700 border-gray-600 rounded-xl text-white text-sm focus:ring-amber-500 focus:border-amber-500";

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-sm p-4">
      <div className="bg-gray-800 rounded-[32px] shadow-2xl p-8 w-full max-w-md border border-gray-700 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-6 text-white text-center">{service ? 'Editar Serviço' : 'Novo Serviço'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div className="flex flex-col items-center space-y-3 mb-6">
              <div 
                className="w-24 h-24 rounded-2xl bg-gray-700 border-2 border-dashed border-gray-600 overflow-hidden flex items-center justify-center relative group cursor-pointer" 
                onClick={() => fileInputRef.current?.click()}
              >
                {formData.image ? (
                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-white font-black uppercase">Foto</span>
                </div>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Nome do Serviço</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputStyle} />
          </div>
          <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Preço (R$)</label>
                <input type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} required className={inputStyle} />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Duração (min)</label>
                <input type="number" name="duration" value={formData.duration} onChange={handleChange} required className={inputStyle} />
              </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Valor do Sinal (R$)</label>
            <input type="number" step="0.01" name="deposit" value={formData.deposit} onChange={handleChange} required className={inputStyle} />
            <p className="text-[10px] text-gray-500 mt-1 ml-1">* Valor para reserva</p>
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

export default ServiceEditor;
