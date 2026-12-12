'use client';
import { createContext, useContext } from 'react';
import { site } from '@/lib/site';

/** Contact details fetched on the server (IMS company profile, falling back to site.js). */
const Ctx = createContext({ name: site.name, address: site.address, phone: site.phone, email: site.email, gstin: site.gstin, whatsapp: site.whatsapp, hours: site.hours });

export function CompanyProvider({ company, children }) {
  return <Ctx.Provider value={company}>{children}</Ctx.Provider>;
}
export const useCompany = () => useContext(Ctx);
