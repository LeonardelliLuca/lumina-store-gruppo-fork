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

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY));
      if (!session || !session.email) return null;
      const users = getUsers();
      return users.find(u => u.email === session.email) || null;
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      hasUsedDiscount: Boolean(user.hasUsedDiscount),
      ordersCount: Number(user.ordersCount || 0)
    }));
  }