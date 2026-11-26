import apiClient from './apiClient';

export type PlanInteresDemo = 'BASICO' | 'PROFESIONAL' | 'EMPRESARIAL' | 'NO_SEGURO';

export interface SolicitudDemoERP {
  id?: number;
  business_name: string;
  contact_name: string;
  email: string;
  phone: string;
  city?: string;
  business_type?: string;
  interested_plan: PlanInteresDemo;
  needs_signature: boolean;
  already_has_signature: boolean;
  message?: string;
}

export const demoService = {
  createPublic: async (payload: SolicitudDemoERP): Promise<{ id: number; mensaje: string }> => {
    const { data } = await apiClient.post('/firmas/demos-publicas/', payload);
    return data;
  },
};
