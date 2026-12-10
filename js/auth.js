// --- MODULO AUTENTICAZIONE & SCONTO PRIMO ORDINE (LUMINA) ---
const LuminaAuth = (() => {
  const USERS_KEY = 'lumina_users';
  const SESSION_KEY = 'lumina_current_user';
  const PENDING_PROMO_KEY = 'lumina_pending_promo';
  const VALID_PROMO_CODE = 'BENVENUTO10';

  async function hashPassword(password) {
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      hash = ((hash << 5) - hash) + password.charCodeAt(i);
      hash |= 0;
    }
    return 'fallback_' + Math.abs(hash).toString(16);
  }