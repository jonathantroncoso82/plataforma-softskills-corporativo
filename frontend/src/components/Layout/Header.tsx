import React from 'react';
import { useAuth } from '../../hooks/useAuth';

export function Header() {
  const { usuario, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-xl font-bold text-indigo-700">SoftSkills</span>
        <span className="text-gray-400 text-sm">| Plataforma de Avaliações</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-gray-800">{usuario?.nome}</p>
          <p className="text-xs text-gray-500 capitalize">{usuario?.perfil}</p>
        </div>
        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
          {usuario?.nome?.charAt(0).toUpperCase()}
        </div>
        <button
          onClick={logout}
          className="text-sm text-gray-500 hover:text-red-600 transition px-2 py-1 rounded"
        >
          Sair
        </button>
      </div>
    </header>
  );
}
