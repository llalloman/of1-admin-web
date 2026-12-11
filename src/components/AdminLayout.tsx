import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Building2,
  CircleDollarSign,
  ClipboardList,
  FileSignature,
  FileText,
  Gauge,
  Landmark,
  LogOut,
  Menu,
  Package,
  PanelLeft,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAuthStore, isPlatformIdentity } from '../store/authStore';
import { empresasService } from '../services/empresasService';
import { empresaContextService } from '../services/empresaContextService';
import { PRODUCT_LINKS } from '../config/productLinks';
import { canManageOf1Erp, isOf1OperatingCompany, OF1_OPERATING_RUC } from '../config/of1Company';

type AdminNavItem = { label: string; path?: string; href?: string; icon: React.ElementType };
type AdminNavGroup = { label: string; items: AdminNavItem[] };

const NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Visión general',
    items: [{ label: 'Centro de control', path: '/', icon: Gauge }],
  },
  {
    label: 'Organización',
    items: [
      { label: 'Empresas', path: '/empresas', icon: Building2 },
      { label: 'Usuarios y accesos', path: '/usuarios', icon: Users },
      { label: 'Matriz de permisos', path: '/matriz-permisos', icon: ShieldCheck },
      { label: 'Catálogo de módulos', path: '/catalogo-modulos', icon: Settings2 },
    ],
  },
  {
    label: 'Servicios OF1',
    items: [
      { label: 'Administrar firmas', path: '/firmas-electronicas', icon: FileSignature },
      { label: 'Ingresar a Firmador', href: `${PRODUCT_LINKS.firmador.replace(/\/$/, '')}/login`, icon: FileSignature },
      { label: 'Administrar Firmador', path: '/firmador-admin', icon: FileSignature },
      { label: 'Automation', path: '/automation/leads', icon: Activity },
      { label: 'Suscripciones', path: '/suscripciones-admin', icon: CircleDollarSign },
    ],
  },
];

const OF1_ERP_GROUPS: AdminNavGroup[] = [
  {
    label: 'OF1 · Comercial y fiscal',
    items: [
      { label: 'Facturación', path: '/facturacion', icon: FileText },
      { label: 'Ventas', path: '/ventas', icon: ShoppingCart },
      { label: 'Pedidos', path: '/pedidos', icon: ClipboardList },
      { label: 'Clientes', path: '/clientes', icon: Users },
      { label: 'Productos', path: '/productos', icon: Package },
      { label: 'Inventario', path: '/inventarios', icon: Warehouse },
      { label: 'Proveedores', path: '/proveedores', icon: Building2 },
      { label: 'Cotizaciones', path: '/cotizaciones', icon: FileText },
      { label: 'Notas de crédito', path: '/notas-credito', icon: FileText },
      { label: 'Notas de débito', path: '/notas-debito', icon: FileText },
      { label: 'Retenciones', path: '/retenciones', icon: FileText },
      { label: 'Guías de remisión', path: '/guias-remision', icon: FileText },
    ],
  },
  {
    label: 'OF1 · Finanzas y gestión',
    items: [
      { label: 'Cartera', path: '/cartera', icon: Landmark },
      { label: 'Bancos', path: '/bancos', icon: Landmark },
      { label: 'Contabilidad', path: '/contabilidad', icon: ClipboardList },
      { label: 'Nómina', path: '/nomina', icon: Users },
      { label: 'Declaraciones', path: '/declaraciones', icon: FileText },
      { label: 'Reportes', path: '/reportes', icon: Gauge },
      { label: 'Configuración fiscal', path: '/configuracion', icon: Settings2 },
    ],
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, activeEmpresaId, setActiveEmpresa } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  );
  const [contextError, setContextError] = useState('');
  const [switchingContext, setSwitchingContext] = useState(false);
  const { data: empresas = [] } = useQuery({
    queryKey: ['admin-console-empresas'],
    queryFn: empresasService.getAll,
    enabled: isPlatformIdentity(user),
    staleTime: 5 * 60 * 1000,
  });
  const activeEmpresa = useMemo(
    () => empresas.find((empresa) => empresa.id === activeEmpresaId),
    [activeEmpresaId, empresas],
  );
  const of1Empresa = useMemo(() => empresas.find(isOf1OperatingCompany), [empresas]);
  const isOperatingOf1 = isOf1OperatingCompany(activeEmpresa);
  const canOperateOf1 = canManageOf1Erp(user);
  const canManageFirmas = Boolean(
    user?.rol === 'SUPER_ADMIN' || (isPlatformIdentity(user) && user?.accesos_plataforma?.some((access) =>
      access.rol === 'ADMIN_GLOBAL' || access.alcances?.includes('firmas'),
    )),
  );

  const selectEmpresa = async (value: string) => {
    const empresaId = value ? Number(value) : null;
    if (empresaId === activeEmpresaId) return;
    setContextError('');
    if (empresaId === null) {
      setActiveEmpresa(null);
      window.location.assign('/');
      return;
    }
    setSwitchingContext(true);
    try {
      await empresaContextService.seleccionar(empresaId);
      setActiveEmpresa(empresaId);
      window.location.assign('/');
    } catch {
      setContextError('No se pudo seleccionar la empresa. Intenta nuevamente.');
      setSwitchingContext(false);
    }
  };

  const openOf1Route = async (path: string) => {
    setContextError('');
    if (!of1Empresa?.activa) {
      setContextError(`No encuentro una empresa activa de OF1 Solutions con RUC ${OF1_OPERATING_RUC}. Revisa su registro en Empresas.`);
      return;
    }
    if (activeEmpresaId === of1Empresa.id) {
      navigate(path);
      if (window.innerWidth < 768) setSidebarOpen(false);
      return;
    }
    setSwitchingContext(true);
    try {
      await empresaContextService.seleccionar(of1Empresa.id);
      setActiveEmpresa(of1Empresa.id);
      window.location.assign(path);
    } catch {
      setContextError('No se pudo activar la operación de OF1 Solutions. Revisa tu acceso e intenta nuevamente.');
      setSwitchingContext(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
  const displayName = `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() || user?.email || 'Administrador';

  return (
    <div className="flex min-h-screen bg-[#f4f7fb] text-slate-900">
      {sidebarOpen && <button type="button" className="fixed inset-0 z-30 bg-slate-950/40 md:hidden" aria-label="Cerrar menú de navegación" onClick={() => setSidebarOpen(false)} />}
      <aside aria-label="Navegación de administración" className={`fixed inset-y-0 left-0 z-40 flex-col border-r border-slate-200 bg-white shadow-xl transition-all md:relative md:shadow-none ${sidebarOpen ? 'flex w-72' : 'hidden md:flex md:w-20'}`}>
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-4">
          {sidebarOpen ? (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-700">OF1 Solutions</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">Console empresarial</p>
            </div>
          ) : <PanelLeft className="mx-auto text-blue-700" size={22} />}
          <button type="button" onClick={() => setSidebarOpen((value) => !value)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label={sidebarOpen ? 'Cerrar menú' : 'Expandir menú'}>
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {[...NAV_GROUPS, ...(canOperateOf1 ? OF1_ERP_GROUPS : [])].map((group) => (
            <div key={group.label} className="mb-6">
              {sidebarOpen && <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{group.label}</p>}
              {group.items.map((item) => {
                if (item.path === '/firmas-electronicas' && !canManageFirmas) return null;
                const isOf1Module = OF1_ERP_GROUPS.includes(group);
                const active = item.path ? isActive(item.path) : false;
                const Icon = item.icon;
                const className = `mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? 'bg-blue-700 text-white shadow-sm shadow-blue-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'} ${!sidebarOpen ? 'justify-center' : ''}`;
                return isOf1Module ? (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => void openOf1Route(item.path!)}
                    disabled={switchingContext}
                    title={!sidebarOpen ? item.label : undefined}
                    aria-current={active && isOperatingOf1 ? 'page' : undefined}
                    className={`${className} w-full text-left disabled:opacity-60`}
                  >
                    <Icon size={18} />
                    {sidebarOpen && <span>{item.label}</span>}
                  </button>
                ) : item.href ? (
                  <a
                    key={item.href}
                    href={item.href}
                    title={!sidebarOpen ? item.label : undefined}
                    className={className}
                  >
                    <Icon size={18} />
                    {sidebarOpen && <span>{item.label}</span>}
                  </a>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path!}
                    onClick={() => { if (window.innerWidth < 768) setSidebarOpen(false); }}
                    title={!sidebarOpen ? item.label : undefined}
                    className={className}
                  >
                    <Icon size={18} />
                    {sidebarOpen && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <button type="button" onClick={handleLogout} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700 ${!sidebarOpen ? 'justify-center' : ''}`}>
            <LogOut size={18} />
            {sidebarOpen && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:flex-nowrap md:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-xl border border-slate-200 p-2 text-slate-600 md:hidden" aria-label="Abrir menú de navegación"><Menu size={20} /></button>
            <div>
            <p className="text-xs font-medium text-slate-400">Administración corporativa</p>
            <h1 className="text-base font-bold text-slate-950 sm:text-lg">OF1 Solutions Console</h1>
            </div>
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-3 sm:flex-none">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
              <Building2 size={16} className="text-blue-700" />
              <span className="sr-only">Empresa activa</span>
              <select value={activeEmpresaId ?? ''} onChange={(event) => void selectEmpresa(event.target.value)} disabled={switchingContext} className="max-w-[130px] bg-transparent font-semibold text-slate-700 outline-none disabled:opacity-50 sm:max-w-[220px]" aria-label="Empresa activa">
                <option value="">Vista global de OF1 Solutions</option>
                {empresas.map((empresa) => <option key={empresa.id} value={empresa.id} disabled={!empresa.activa}>{empresa.razon_social}{empresa.activa ? '' : ' · Inactiva'}</option>)}
              </select>
            </label>
            <div className="hidden border-l border-slate-200 pl-3 text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{displayName}</p>
              <p className="text-xs text-slate-400">{user?.rol === 'SUPER_ADMIN' ? 'Administrador global' : 'Administración de plataforma'}</p>
            </div>
          </div>
        </header>

        {contextError && <div role="alert" className="border-b border-rose-200 bg-rose-50 px-5 py-2 text-sm text-rose-700 md:px-8">{contextError}</div>}

        {canOperateOf1 && !isOperatingOf1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#10243a] px-5 py-3 text-sm text-white md:px-8">
            <span><strong>Operación de OF1 Solutions</strong> · Facturación, inventario y finanzas de tu empresa.</span>
            <button type="button" onClick={() => void openOf1Route('/facturacion')} disabled={switchingContext} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 font-semibold text-[#10243a] hover:bg-sky-100 disabled:opacity-60">Abrir facturación <ArrowRight size={15} /></button>
          </div>
        )}

        {activeEmpresa && (
          <div className="flex items-center justify-between border-b border-blue-100 bg-blue-50 px-5 py-2.5 text-xs text-blue-900 md:px-8">
            <span><strong>Contexto activo:</strong> {activeEmpresa.razon_social} · RUC {activeEmpresa.ruc}</span>
            <Link to={isOperatingOf1 ? '/configuracion' : `/empresas?search=${encodeURIComponent(activeEmpresa.ruc)}`} className="hidden items-center gap-1 font-semibold hover:underline sm:flex">{isOperatingOf1 ? 'Abrir configuración fiscal' : 'Abrir ficha del suscriptor'} <ArrowRight size={14} /></Link>
          </div>
        )}

        <main className="flex-1 overflow-auto px-5 py-6 md:px-8 md:py-8"><Outlet /></main>
        <footer className="border-t border-slate-200 bg-white px-5 py-4 text-xs text-slate-400 md:px-8">
          <div className="flex flex-col justify-between gap-2 md:flex-row"><span>OF1 Solutions S.A.S. · Consola empresarial</span><a href={PRODUCT_LINKS.facturaof1} className="font-semibold text-blue-700 hover:underline">Abrir FacturaOF1 ERP</a></div>
        </footer>
      </div>
    </div>
  );
}
