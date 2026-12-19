/**
 * Storage service abstraction.
 * Currently backed by localStorage; structured as a single swap point for
 * Capacitor Preferences / native storage when packaging for mobile stores.
 */
const STORAGE_KEY = 'decision_wheel_app_state_v1';

export const storageService = {
  /**
   * @returns {any | null}
   */
  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  /**
   * @param {any} data
   */
  save(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota / privacy mode errors gracefully
    }
  },

  clear() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};
