import { describe, expect, it } from 'vitest';
import { isProductRouteAllowed } from '../productTarget';

describe('product route boundary', () => {
  it('hides platform administration from the FacturaOF1 artifact', () => {
    expect(isProductRouteAllowed('/empresas', 'facturaof1')).toBe(false);
    expect(isProductRouteAllowed('/firmador-admin/precios', 'facturaof1')).toBe(false);
    expect(isProductRouteAllowed('/ventas', 'facturaof1')).toBe(true);
  });

  it('keeps platform administration available to the OF1 admin artifact', () => {
    expect(isProductRouteAllowed('/empresas', 'of1-admin')).toBe(true);
  });

  it('keeps POS web in FacturaOF1 and rejects it from the Firmador artifact', () => {
    expect(isProductRouteAllowed('/pos', 'facturaof1')).toBe(true);
    expect(isProductRouteAllowed('/pos', 'firmador')).toBe(false);
  });

  it('limits the corporate artifact to its declared routes', () => {
    expect(isProductRouteAllowed('/firmas-electronicas', 'of1-admin')).toBe(true);
    expect(isProductRouteAllowed('/firmas-electronicas/precios', 'of1-admin')).toBe(true);
    expect(isProductRouteAllowed('/facturacion', 'of1-admin')).toBe(false);
    expect(isProductRouteAllowed('/pos', 'of1-admin')).toBe(false);
  });
});
