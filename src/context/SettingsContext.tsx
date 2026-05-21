import { createContext, ReactNode, useContext, useState } from 'react';
import { safeGetJson, safeSetJson } from '@/lib/storage';

export interface CompanySettings {
  companyName: string;
  logoUrl: string;
  primaryColor: string;
  useKitchen: boolean;
  useKitchenSound: boolean;
  companyEmail: string;
  supportEmail: string;
}

interface SettingsContextType {
  companySettings: CompanySettings;
  updateSettings: (updates: Partial<CompanySettings>) => void;
}

const SETTINGS_KEY = 'chefflow_company_settings';

const defaultSettings: CompanySettings = {
  companyName: 'ChefFlow',
  logoUrl: '',
  primaryColor: '#fb923c',
  useKitchen: true,
  useKitchenSound: true,
  companyEmail: 'contato@chefflow.com',
  supportEmail: 'suporte@chefflow.com',
};

const SettingsContext = createContext<SettingsContextType | null>(null);

export function getCompanySettings(): CompanySettings {
  const stored = safeGetJson<Partial<CompanySettings> | null>(SETTINGS_KEY, null);
  return { ...defaultSettings, ...stored };
}

export function saveCompanySettings(settings: CompanySettings): void {
  safeSetJson(SETTINGS_KEY, settings);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [companySettings, setCompanySettings] = useState<CompanySettings>(getCompanySettings());

  const updateSettings = (updates: Partial<CompanySettings>) => {
    const nextSettings = { ...companySettings, ...updates };
    setCompanySettings(nextSettings);
    saveCompanySettings(nextSettings);
  };

  return (
    <SettingsContext.Provider value={{ companySettings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings deve ser usado dentro de SettingsProvider');
  return ctx;
}
