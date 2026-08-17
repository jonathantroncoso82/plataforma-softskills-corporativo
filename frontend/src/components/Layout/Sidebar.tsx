import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const navItems = [
  { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/testes', icon: '📋', label: 'Biblioteca de Testes' },
  { to: '/ciclos', icon: '🔄', label: 'Ciclos de Avaliação' },
  { to: '/aplicacoes', icon: '✏️', label: 'Minhas Avaliações' },
  { to: '/usuarios', icon: '👥', label: 'Usuários' },
  { to: '/perfis', icon: '🧠', label: 'Perfis' },
];

export function Sidebar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-indigo-900 text-white flex flex-col">
      <div className="px-6 py-5 border-b border-indigo-800">
        <h1 className="text-xl font-bold tracking-tight">🎯 SoftSkills</h1>
        <p className="text-xs text-indigo-300 mt-0.5">Gestão de Competências</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-700 text-white'
                  : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
              }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-indigo-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-bold">
            {usuario?.nome?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{usuario?.nome ?? 'Usuário'}</p>
            <p className="text-xs text-indigo-300 truncate">{usuario?.perfil ?? ''}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-sm text-indigo-200 hover:text-white hover:bg-indigo-800 rounded-lg transition-colors"
        >
          🚪 Sair
        </button>
      </div>
    </aside>
  );
}
