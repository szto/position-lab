export type RiskMode = 'percent' | 'fixed'

export interface AppSettings {
  riskMode: RiskMode
}

export const SETTINGS_KEY = 'entry_calc_settings'

export const DEFAULT_SETTINGS: AppSettings = {
  riskMode: 'percent',
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}
