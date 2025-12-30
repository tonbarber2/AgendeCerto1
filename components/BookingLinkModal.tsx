
import React, { useState } from 'react';

interface BookingLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  link: string;
}

const BookingLinkModal = ({ isOpen, onClose, link }: BookingLinkModalProps) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 border border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white">Seu Link de Agendamento</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>
        <p className="text-sm text-gray-400 mb-4">Compartilhe este link com seus clientes para que eles possam agendar online.</p>
        <div className="flex items-center space-x-2 bg-gray-900 p-3 rounded-lg">
          <input
            type="text"
            readOnly
            value={link}
            className="flex-grow bg-transparent text-gray-300 focus:outline-none"
          />
          <button
            onClick={copyToClipboard}
            className="px-4 py-2 text-sm font-semibold text-white bg-amber-500 rounded-md hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-amber-500"
          >
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingLinkModal;
