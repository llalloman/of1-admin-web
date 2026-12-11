import type { Empresa } from '../types';
import type { User } from '../store/authStore';

/** Empresa operativa propia; las demás son suscriptores de la plataforma. */
export const OF1_OPERATING_RUC = '1793231594001';

export function isOf1OperatingCompany(company: Pick<Empresa, 'ruc'> | null | undefined): boolean {
  return company?.ruc === OF1_OPERATING_RUC;
}

export function canManageOf1Erp(user: Pick<User, 'rol' | 'accesos_plataforma'> | null | undefined): boolean {
  if (user?.rol === 'SUPER_ADMIN') return true;
  const accesses = user?.accesos_plataforma ?? [];
  if (accesses.some((access) => access.rol === 'ADMIN_GLOBAL')) return true;
  const scopes = new Set(accesses.flatMap((access) => access.alcances ?? []));
  return scopes.has('empresas') && scopes.has('modules');
}
