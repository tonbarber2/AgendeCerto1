
import React, { useState, useRef } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { Professional } from '../../types';
import UserCircleIcon from '../icons/UserCircleIcon';

const ProfessionalEditor = () => {
  const { professionals, addProfessional, updateProfessional, deleteProfessional } = useAppContext();
  const [editing, setEditing] = useState<Professional | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEdit = (prof: Professional) => {
    setEditing(prof);
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setEditing(null);
    setIsModalOpen(true);
  };

  const handleSave = (prof: Omit<Professional, 'id'> | Professional) => {
    if ('id' in prof) {
      updateProfessional(prof);
    } else {
      addProfessional(prof);
    }
    setIsModalOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Gerenciar Profissionais</h2>
        <button onClick={handleNew} className="bg-amber-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-amber-600 transition-colors">
          + Novo Profissional
        </button>
      </div>
      <div className="bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-700">
        <ul className="divide-y divide-gray-700">
          {professionals.map(prof => (
            <li key={prof.id} className="p-4 sm:p-6 hover:bg-gray-700/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gray-700 overflow-hidden border border-gray-600 flex items-center justify-center">
                    {prof.photo ? (
                      <img src={prof.photo} alt={prof.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserCircleIcon className="w-8 h-8 text-gray-500" />
                    )}
                  </div>
                  <p className="font-semibold text-gray-200">{prof.name}</p>
                </div>
                <div className="space-x-4">
                  <button onClick={() => handleEdit(prof)} className="text-amber-400 hover:text-amber-300 font-medium">Editar</button>
                  <button onClick={() => deleteProfessional(prof.id)} className="text-red-500 hover:text-red-400 font-medium">Excluir</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {isModalOpen && <ProfessionalModal professional={editing} onSave={handleSave} onClose={() => setIsModalOpen(false)} />}
    </div>
  );
};

const ProfessionalModal = ({ professional, onSave, onClose }: { professional: Professional | null, onSave: (prof: Omit<Professional, 'id'> | Professional) => void, onClose: () => void }) => {
  const [name, setName] = useState(professional?.name || '');
  const [photo, setPhoto] = useState(professional?.photo || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (professional) {
      onSave({ ...professional, name, photo });
    } else {
      onSave({ name, photo });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 border border-gray-700">
        <h3 className="text-lg font-bold mb-4 text-white text-center">{professional ? 'Editar Profissional' : 'Novo Profissional'}</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col items-center space-y-3">
              <div className="w-24 h-24 rounded-full bg-gray-700 border-2 border-dashed border-gray-600 overflow-hidden flex items-center justify-center relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                {photo ? (
                    <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <UserCircleIcon className="w-12 h-12 text-gray-500" />
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-white font-black uppercase">Trocar Foto</span>
                </div>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
          </div>

          <div>
            <label htmlFor="name" className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Nome Completo</label>
            <input type="text" name="name" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-4 py-3 bg-gray-700 border-gray-600 rounded-xl text-white outline-none" />
          </div>

          <div className="flex flex-col space-y-3 pt-4">
            <button type="submit" className="w-full bg-amber-500 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-xl">Salvar Profissional</button>
            <button type="button" onClick={onClose} className="w-full text-gray-500 font-bold py-2 hover:text-white transition-colors">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfessionalEditor;
