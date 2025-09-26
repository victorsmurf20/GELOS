// Primeiro, crie o novo componente: components/admin/ConfirmationDialog.jsx
// Esse é um modal simples de confirmação, similar aos seus modals existentes (overlay fixo com Tailwind).

import React from 'react';

export default function ConfirmationDialog({ isOpen, onClose, onConfirm, message = "Tem certeza que deseja excluir este chamado?" }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.79)] flex items-center justify-center z-50 p-4">
      <div className="bg-[linear-gradient(10deg,#1e2128,#282c34)] p-6 rounded-lg shadow-lg w-full max-w-md text-white">
        <h2 className="text-xl font-bold text-red-600 mb-4">Confirmar Exclusão</h2>
        <p className="mb-4">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}