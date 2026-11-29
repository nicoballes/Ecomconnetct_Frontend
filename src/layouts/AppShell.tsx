import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, LayoutDashboard, UsersRound, Headset, ShieldCheck, Settings, LogOut, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { to: '/clients', label: 'Clientes', icon: UsersRound, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { to: '/support', label: 'Soporte', icon: Headset, roles: ['ADMIN', 'AGENT', 'VIEWER'] },
  { to: '/users', label: 'Usuarios y seguridad', icon: ShieldCheck, roles: ['ADMIN'] },
  { to: '/settings', label: 'Configuración', icon: Settings, roles: ['ADMIN'] },
];
const pageNames: Record<string, string> = { '/': 'Dashboard', '/clients': 'Clientes', '/support': 'Soporte', '/users': 'Usuarios y seguridad', '/settings': 'Configuración' };

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentPage = location.pathname.startsWith('/clients/') ? 'Detalle del cliente' : pageNames[location.pathname] || 'EcomConnect';
  const initials = user?.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'EC';

  return (
    <div className="app-frame">
      {mobileOpen && <button className="mobile-overlay" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><span className="brand-mark">e</span><span>EcomConnect</span><button className="sidebar-close" onClick={() => setMobileOpen(false)}><X size={18} /></button></div>
        <div className="sidebar-caption">GESTIÓN DE CLIENTES</div>
        <nav className="side-nav">
          {navItems.filter((item) => item.roles.includes(user?.role || '')).map((item) => {
            const Icon = item.icon;
            return <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.9} /><span>{item.label}</span></NavLink>;
          })}
        </nav>
        <div className="workspace-card"><div className="workspace-label">WORKSPACE</div><strong>Acme Commerce</strong><span>Plan Business <ChevronDown size={12} /></span></div>
        <button className="logout-link" onClick={logout}><LogOut size={16} /> Cerrar sesión</button>
        <div className="sidebar-footnote">EcomConnect · Gestión segura</div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menú"><Menu size={21} /></button>
          <div className="global-search"><Search size={16} /><input placeholder="Buscar clientes, tickets o usuarios..." aria-label="Búsqueda global" /></div>
          <div className="topbar-actions"><button className="icon-button notification-button" aria-label="Notificaciones"><Bell size={18} /><i /></button><div className="top-user"><div className="user-avatar">{initials}</div><div className="top-user-text"><strong>{user?.name}</strong><span>{user?.role === 'ADMIN' ? 'Administrador' : user?.role === 'AGENT' ? 'Agente' : 'Viewer'}</span></div><ChevronDown size={14} className="muted-icon" /></div><div className="security-indicator"><ShieldCheck size={18} /></div></div>
        </header>
        <div className="page-wrap">
          <div className="page-context"><span>GESTIÓN DE CLIENTES</span><b>/</b><strong>{currentPage}</strong></div>
          <Outlet />
        </div>
        <footer className="app-footer">© {new Date().getFullYear()} EcomConnect · Sistema de Gestión de Clientes</footer>
      </main>
    </div>
  );
}
