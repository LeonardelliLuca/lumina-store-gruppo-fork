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


  async function register({ name, email, password }) {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Inserisci un nome valido (almeno 2 caratteri).' };
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, error: 'Inserisci un indirizzo email valido.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'La password deve contenere almeno 6 caratteri.' };
    }

    const users = getUsers();
    if (users.some(u => u.email === cleanEmail)) {
      return { ok: false, error: 'Questa email è già registrata. Vai su Accedi.' };
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: 'usr_' + Date.now(),
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      hasUsedDiscount: false,
      ordersCount: 0,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    return { ok: true, user: newUser };
  }
  

  async function login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Compila sia email che password.' };
    }

    const users = getUsers();
    const passwordHash = await hashPassword(password);
    const matchedUser = users.find(
      u => u.email === cleanEmail && u.passwordHash === passwordHash
    );

    if (!matchedUser) {
      return { ok: false, error: 'Email o password non corretti.' };
    }

    setCurrentUser(matchedUser);
    return { ok: true, user: matchedUser };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(PENDING_PROMO_KEY);
  }


  async function login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Compila sia email che password.' };
    }

    const users = getUsers();
    const passwordHash = await hashPassword(password);
    const matchedUser = users.find(
      u => u.email === cleanEmail && u.passwordHash === passwordHash
    );

    if (!matchedUser) {
      return { ok: false, error: 'Email o password non corretti.' };
    }

    setCurrentUser(matchedUser);
    return { ok: true, user: matchedUser };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(PENDING_PROMO_KEY);
  }


  function canUseWelcomeDiscount(user = getCurrentUser()) {
    if (!user) return false;
    return !user.hasUsedDiscount && (user.ordersCount || 0) === 0;
  }

  function validatePromoCode(rawCode) {
    const code = (rawCode || '').trim().toUpperCase();
    const user = getCurrentUser();

    if (!code) {
      return { ok: false, reason: 'empty', message: 'Inserisci il codice sconto BENVENUTO10.' };
    }
    if (code !== VALID_PROMO_CODE) {
      return { ok: false, reason: 'invalid', message: `Il codice "${code}" non è valido.` };
    }
    if (!user) {
      return {
        ok: false,
        reason: 'unauthenticated',
        message: 'Devi registrarti o accedere per usare BENVENUTO10 sul tuo primo ordine.'
      };
    }
    if (!canUseWelcomeDiscount(user)) {
      return {
        ok: false,
        reason: 'already_used',
        message: 'Hai già effettuato la tua prima spesa: BENVENUTO10 è valido solo sul primo ordine.'
      };
    }

    return {
      ok: true,
      code: VALID_PROMO_CODE,
      discountRate: 0.10,
      message: 'Codice BENVENUTO10 applicato: -10% sul tuo primo ordine!'
    };
  }

  function markFirstOrderCompleted() {
    const current = getCurrentUser();
    if (!current) return null;

    const users = getUsers();
    const idx = users.findIndex(u => u.email === current.email);
    if (idx !== -1) {
      users[idx].ordersCount = (users[idx].ordersCount || 0) + 1;
      users[idx].hasUsedDiscount = true;
      saveUsers(users);
      setCurrentUser(users[idx]);
      return users[idx];
    }
    return null;
  }

  function setPendingPromo(code) {
    if (code) {
      localStorage.setItem(PENDING_PROMO_KEY, code.trim().toUpperCase());
    } else {
      localStorage.removeItem(PENDING_PROMO_KEY);
    }
  }

  function consumePendingPromo() {
    const val = localStorage.getItem(PENDING_PROMO_KEY);
    localStorage.removeItem(PENDING_PROMO_KEY);
    return val;
  }

  return {
    VALID_PROMO_CODE,
    getCurrentUser,
    register,
    login,
    logout,
    canUseWelcomeDiscount,
    validatePromoCode,
    markFirstOrderCompleted,
    setPendingPromo,
    consumePendingPromo
  };
})();