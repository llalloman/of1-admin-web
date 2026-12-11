import { describe, expect, it } from 'vitest';
import { isAdminErpRoute, isProductRouteAllowed } from './productTarget';
import { isOf1OperatingCompany } from './of1Company';

describe('rutas de la consola corporativa', () => {
  it('reconoce rutas ERP y el RUC operativo propio', () => {
    expect(isAdminErpRoute('/facturacion')).toBe(true);
    expect(isAdminErpRoute('/facturacion/123')).toBe(true);
    expect(isAdminErpRoute('/facturacion-externa')).toBe(false);
    expect(isOf1OperatingCompany({ ruc: '1793231594001' })).toBe(true);
    expect(isOf1OperatingCompany({ ruc: '1790000000001' })).toBe(false);
  });

  it('no expone el registro público desde admin', () => {
    expect(isProductRouteAllowed('/registro', 'of1-admin')).toBe(false);
    expect(isProductRouteAllowed('/solicitar-demo', 'of1-admin')).toBe(false);
    expect(isProductRouteAllowed('/facturacion', 'of1-admin')).toBe(true);
    expect(isProductRouteAllowed('/registro', 'facturaof1')).toBe(true);
  });
});
