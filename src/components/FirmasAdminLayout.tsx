import { BadgeDollarSign, ExternalLink, FileSignature } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { isPlatformIdentity, useAuthStore } from '../store/authStore';
import { PRODUCT_LINKS } from '../config/productLinks';

export default function FirmasAdminLayout() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const canManageFirmas = Boolean(
    user?.rol === 'SUPER_ADMIN' || (isPlatformIdentity(user) && user?.accesos_plataforma?.some((access) =>
      access.rol === 'ADMIN_GLOBAL' || access.alcances?.includes('firmas'),
    )),
  );

  if (!canManageFirmas) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-xl font-bold text-slate-900">Acceso restringido</h1>
        <p className="mt-2 text-sm text-slate-600">Tu usuario no tiene permiso para administrar firmas electrónicas.</p>
      </section>
    );
  }

  const links = [
    { path: '/firmas-electronicas', label: 'Solicitudes', icon: FileSignature },
    { path: '/firmas-electronicas/precios', label: 'Precios y campañas', icon: BadgeDollarSign },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Servicios OF1</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-950">Firmas electrónicas</h2>
          <p className="mt-1 text-sm text-slate-600">Gestión interna de solicitudes y condiciones comerciales.</p>
        </div>
        <a href={`${PRODUCT_LINKS.firmas.replace(/\/$/, '')}/solicitar-firma-electronica`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Ver formulario público <ExternalLink size={15} />
        </a>
      </div>
      <nav aria-label="Administración de firmas" className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {links.map(({ path, label, icon: Icon }) => {
          const active = path === '/firmas-electronicas' ? location.pathname === path : location.pathname.startsWith(path) || location.pathname.endsWith('/promociones') || location.pathname.endsWith('/cupones');
          return <Link key={path} to={path} aria-current={active ? 'page' : undefined} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${active ? 'bg-blue-700 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}><Icon size={16} />{label}</Link>;
        })}
      </nav>
      <Outlet />
    </div>
  );
}
