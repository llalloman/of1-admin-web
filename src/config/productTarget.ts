export type ProductTarget = 'facturaof1' | 'of1-admin' | 'firmador' | 'legacy';

export function getProductTarget(): ProductTarget {
  const rawTarget = (import.meta.env.VITE_APP_TARGET as string | undefined)?.trim().toLowerCase();
  return rawTarget === 'facturaof1' || rawTarget === 'of1-admin' || rawTarget === 'firmador'
    ? rawTarget
    : 'legacy';
}

export const PRODUCT_TARGET: ProductTarget = getProductTarget();

const PUBLIC_ROUTE_PREFIXES = [
  '/login', '/registro', '/firmador/registro', '/recuperar-password',
  '/cambiar-password', '/verificar-email', '/terminos', '/privacidad',
  '/terminos-y-condiciones', '/politica-privacidad', '/solicitar-demo',
  '/firmador/validar',
];

/** Routes that belong to platform ownership, not tenant FacturaOF1 operation. */
export const PLATFORM_ONLY_ROUTES = new Set([
  '/empresas',
  '/suscripciones-admin',
  '/matriz-permisos',
  '/catalogo-modulos',
  '/firmas-electronicas',
  '/firmas-electronicas/precios',
  '/firmas-electronicas/promociones',
  '/firmas-electronicas/cupones',
  '/firmador-admin',
  '/firmador',
  '/automation/leads',
]);

/** Routes available in the corporate console, including OF1's own ERP tenant. */
export const ADMIN_ALLOWED_PREFIXES = [
  '/', '/empresas', '/usuarios', '/matriz-permisos', '/catalogo-modulos',
  '/suscripciones-admin', '/automation/leads', '/pagos-online', '/firmador-admin', '/firmas-electronicas',
];

export const ADMIN_ERP_PREFIXES = [
  '/facturacion', '/documentos-recibidos', '/inventarios', '/proveedores', '/productos',
  '/clientes', '/ventas', '/reportes', '/configuracion', '/retenciones', '/guias-remision',
  '/notas-debito', '/notas-credito', '/cartera', '/declaraciones', '/cotizaciones',
  '/contabilidad', '/bancos', '/nomina', '/pedidos', '/pos', '/suscripcion',
];

export function isAdminErpRoute(pathname: string): boolean {
  return ADMIN_ERP_PREFIXES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export const FIRMADOR_ALLOWED_PREFIXES = [
  '/',
  '/firmador',
  '/login',
  '/recuperar-password',
  '/cambiar-password',
  '/verificar-email',
  '/terminos',
  '/privacidad',
];

export function isProductRouteAllowed(pathname: string, target = PRODUCT_TARGET): boolean {
  if (target === 'of1-admin' && ['/registro', '/firmador/registro', '/solicitar-demo'].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  )) return false;
  if (PUBLIC_ROUTE_PREFIXES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return true;
  }
  if (target === 'firmador') {
    return FIRMADOR_ALLOWED_PREFIXES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  }
  if (target === 'of1-admin') {
    return ADMIN_ALLOWED_PREFIXES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
      || isAdminErpRoute(pathname);
  }
  if (target !== 'facturaof1') return false;
  return !Array.from(PLATFORM_ONLY_ROUTES).some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}
