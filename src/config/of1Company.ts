import type { Empresa } from '../types';

/** Empresa operativa propia; las demás son suscriptores de la plataforma. */
export const OF1_OPERATING_RUC = '1793231594001';

export function isOf1OperatingCompany(company: Pick<Empresa, 'ruc'> | null | undefined): boolean {
  return company?.ruc === OF1_OPERATING_RUC;
}
