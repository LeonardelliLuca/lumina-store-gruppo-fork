let PRODUCTS = [];

// --- DATABASE LEGACY (non usato) ---
const LEGACY_PRODUCTS = [
  {
    id: 'arco-zero',
    name: 'Arco Zero',
    category: 'Scrivania',
    price: 49.90,
    shortDesc: 'Barra LED asimmetrica per monitor: zero riflessi, zero affaticamento.',
    fullDesc: 'Barra LED asimmetrica che illumina solo la scrivania, mai lo schermo. Riduce l\'affaticamento visivo durante studio e lavoro notturno. Temperatura regolabile da 2700K a 6500K.',
    specs: ['CRI > 95, flicker-free', 'Corpo in alluminio anodizzato', 'Alimentazione USB-C con dimmer touch'],
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'snodo-pro',
    name: 'Snodo Pro',
    category: 'Scrivania',
    price: 69.00,
    shortDesc: 'Lampada snodabile a 360° in alluminio, luce dove ti serve.',
    fullDesc: 'Braccio articolato di precisione in alluminio satinato con diffusore antiriflesso. Ideale per disegno, lettura tecnica e postazioni di lavoro minimali.',
    specs: ['Snodo a 360° bilanciato', 'CRI > 95 ad alta fedeltà cromatica', '5 livelli di intensità e temperatura'],
    image: 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'tramonto-90',
    name: 'Tramonto 90°',
    category: 'Atmosfera',
    price: 39.90,
    shortDesc: 'Proietta un tramonto infinito sulla tua parete.',
    fullDesc: 'Lente ottica in cristallo ad alta rifrazione con testa orientabile a 90° per trasformare qualsiasi stanza in un tramonto caldo e avvolgente.',
    specs: ['Lente ottica HD anti-graffio', 'Rotazione libera 90° / 360°', 'Base appesantita in metallo nero'],
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'sfera-touch',
    name: 'Sfera Touch',
    category: 'Atmosfera',
    price: 59.00,
    shortDesc: 'Sfera wireless touch in vetro satinato, 12 ore di autonomia.',
    fullDesc: 'Diffusore sferico in vetro opalino soffiato. Si accende e regola con un semplice sfioramento sulla calotta superiore, senza cavi a vista.',
    specs: ['Batteria ricaricabile fino a 12 ore', 'Controllo touch capacitivo', 'Vetro opalino antiriflesso'],
    image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'flux-strip',
    name: 'Flux Strip',
    category: 'Atmosfera',
    price: 24.90,
    shortDesc: 'Striscia LED RGB 2 metri, bias lighting per il tuo setup.',
    fullDesc: 'Striscia LED ad alta densità per retroilluminazione scrivania o monitor (bias lighting): aumenta il contrasto percepito e riduce lo stress oculare al buio.',
    specs: ['16 milioni di colori + bianco caldo/freddo', 'Adesivo 3M ad alta tenuta', 'Sincronizzazione musicale e controller'],
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'hexa-panel',
    name: 'Hexa Panel',
    category: 'Parete',
    price: 89.00,
    shortDesc: '6 pannelli esagonali modulari touch-sensitive.',
    fullDesc: 'Componi la tua geometria luminosa a parete. Ogni esagono reagisce al tocco e si collega magneticamente agli altri senza cavi visibili.',
    specs: ['Kit da 6 moduli espandibili', 'Accensione touch per singolo pannello', 'Montaggio a parete senza fori'],
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'velaria',
    name: 'Velaria',
    category: 'Parete',
    price: 74.50,
    shortDesc: 'Applique a luce indiretta che dipinge la parete.',
    fullDesc: 'Profilo architettonico ultrasottile che proietta un fascio morbido radente sul muro, creando profondità senza mai abbagliare.',
    specs: ['Emissione indiretta 100% glare-free', 'Alluminio spazzolato opaco', 'Dimmerabile 2700K – 4000K'],
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'clip-mag',
    name: 'Clip Mag',
    category: 'Portatili',
    price: 19.90,
    shortDesc: 'Mini luce magnetica da lettura, ricaricabile USB-C.',
    fullDesc: 'Compatta e ultraleggera: si aggancia a libri, mensole, testiere del letto o laptop grazie alla clip rimovibile e alla base magnetica.',
    specs: ['Peso piuma: solo 65g', 'Ricarica rapida USB-C', '3 temperature colore regolabili'],
    image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80'
  }
];

// --- PERSISTENZA CARRELLO ---
const CART_STORAGE_KEY = 'lumina_cart';

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cartData) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartData));
}

// --- STATO APPLICAZIONE ---
let cart = loadCart();
let appliedPromo = null;
let currentCategory = 'Tutte';
let currentSort = 'default';
let currentSearch = '';
let activeModalProduct = null;
let modalSelectedQty = 1;
let toastTimer = null;

// --- HELPER PREZZI E QUANTITÀ ---
function formatPrice(val) {
  return '€' + val.toFixed(2);
}

function getCartQty(productId) {
  const item = cart.find(i => i.id === productId);
  return item ? item.qty : 0;
}

function setCartQty(productId, newQty) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product || product.available === false) return;

  if (newQty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  } else {
    const existing = cart.find(i => i.id === productId);
    if (existing) {
      existing.qty = newQty;
    } else {
      cart.push({ id: productId, qty: newQty });
    }
  }
  saveCart(cart);
  refreshAllUI();
}

function addToCart(productId, qtyToAdd = 1) {
  const current = getCartQty(productId);
  setCartQty(productId, current + qtyToAdd);
  const product = PRODUCTS.find(p => p.id === productId);
  if (product) {
    showToast(`${product.name} (${qtyToAdd}x) aggiunto al carrello`);
  }
}

function showToast(message) {
  const toast = document.getElementById('lumina-toast');
  document.getElementById('lumina-toast-msg').textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// --- NAVBAR UTENTE LOGGATO / OSPITE ---
function renderNavbarAuth() {
  const container = document.getElementById('nav-auth-area');
  if (!container) return;

  const user = LuminaAuth.getCurrentUser();
  if (!user) {
    container.innerHTML = `
      <a href="login.html" class="nav-login-btn" title="Registrati o accedi per il 10% di sconto">
        <span class="nav-promo-hint">-10%</span>
        <span>Accedi</span>
      </a>
    `;
    return;
  }

  const eligible = LuminaAuth.canUseWelcomeDiscount(user);
  const statusPill = eligible
    ? `<span class="nav-discount-pill" title="Inserisci BENVENUTO10 al tuo primo ordine">✦ BENVENUTO10 (-10%)</span>`
    : `<span class="nav-discount-pill used">1° Ordine completato</span>`;

  container.innerHTML = `
    <div class="nav-user-box">
      <span class="nav-user-greeting">Ciao, <strong>${user.name.split(' ')[0]}</strong></span>
      ${statusPill}
      <button type="button" id="nav-logout-btn" class="nav-logout-btn">Esci</button>
    </div>
  `;

  document.getElementById('nav-logout-btn').addEventListener('click', () => {
    LuminaAuth.logout();
    appliedPromo = null;
    const promoInput = document.getElementById('promo-code-input');
    const promoFeedback = document.getElementById('promo-feedback');
    if (promoInput) promoInput.value = '';
    if (promoFeedback) promoFeedback.classList.add('hidden');
    refreshAllUI();
    showToast('Disconnessione effettuata');
  });
}

// --- GESTIONE CODICE SCONTO BENVENUTO10 ---
function applyPromoCode(rawCode, openDrawerAfter = false) {
  const promoInput = document.getElementById('promo-code-input');
  const promoFeedback = document.getElementById('promo-feedback');
  const result = LuminaAuth.validatePromoCode(rawCode);

  promoFeedback.classList.remove('hidden', 'error', 'success');

  if (!result.ok) {
    appliedPromo = null;
    promoFeedback.classList.add('error');

    if (result.reason === 'unauthenticated') {
      LuminaAuth.setPendingPromo('BENVENUTO10');
      promoFeedback.innerHTML = `${result.message} <a href="login.html" class="promo-inline-link">Vai a Registrati / Accedi →</a>`;
    } else {
      promoFeedback.textContent = result.message;
    }
    renderCart();
    return false;
  }

  appliedPromo = { code: result.code, discountRate: result.discountRate };
  if (promoInput) promoInput.value = result.code;
  promoFeedback.classList.add('success');
  promoFeedback.textContent = result.message;

  renderCart();
  if (openDrawerAfter) openCart();
  return true;
}

// --- RENDER CARD PRODOTTO ---
function createProductCardHTML(product, badgeHTML = '') {
  const qty = getCartQty(product.id);
  const actionControl = !product.available
    ? `<button type="button" class="btn-add-circle" disabled aria-label="${product.name} non disponibile">−</button>`
    : qty > 0
      ? `<div class="qty-stepper" data-id="${product.id}">
           <button type="button" class="qty-btn" data-action="dec" data-id="${product.id}" aria-label="Riduci quantità">−</button>
           <span class="qty-val">${qty}</span>
           <button type="button" class="qty-btn" data-action="inc" data-id="${product.id}" aria-label="Aumenta quantità">+</button>
         </div>`
      : `<button type="button" class="btn-add-circle" data-add-id="${product.id}" aria-label="Aggiungi ${product.name} al carrello">+</button>`;

  const stockHTML = product.available
    ? '<span class="stock"><span class="dot-green"></span> Disponibile</span>'
    : '<span class="stock unavailable"><span class="dot-red"></span> Non disponibile</span>';

  return `
    <article class="product-card" data-modal-open="${product.id}">
      <div class="card-media">
        ${badgeHTML}
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="card-body">
        <span class="category-tag">${product.category.toUpperCase()}</span>
        <h3>${product.name}</h3>
        <p class="card-desc">${product.shortDesc}</p>
        <div class="card-footer">
          <div class="price-stock">
            <span class="price">${formatPrice(product.price)}</span>
            ${stockHTML}
          </div>
          ${actionControl}
        </div>
      </div>
    </article>
  `;
}

// --- RENDER CATALOGO CON FILTRI + RICERCA + ORDINAMENTO ---
function renderCatalog() {
  const grid = document.getElementById('product-grid');
  const query = currentSearch.trim().toLowerCase();

  let filtered = PRODUCTS.filter(p => {
    const matchesCat = currentCategory === 'Tutte' || p.category.toLowerCase() === currentCategory.toLowerCase();
    const matchesSearch = !query ||
      p.name.toLowerCase().includes(query) ||
      p.shortDesc.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (currentSort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty">
        <h3>Nessuna lampada trovata</h3>
        <p>Prova a cercare un altro nome oppure reimposta i filtri attivi.</p>
        <button type="button" class="btn-amber" id="reset-filters-btn">Mostra tutte le lampade</button>
      </div>
    `;
    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      currentCategory = 'Tutte';
      currentSearch = '';
      currentSort = 'default';
      document.getElementById('search-input').value = '';
      document.getElementById('sort-select').value = 'default';
      document.querySelectorAll('#category-filters .pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === 'Tutte');
      });
      renderCatalog();
    });
    return;
  }

  grid.innerHTML = filtered.map(p => createProductCardHTML(p)).join('');
}

// --- RENDER RISULTATI CONSULENTE AI ---
let currentAiRecommendations = [
  { id: 'lum-01', match: 'Scelta Migliore • 98%', best: true },
  { id: 'lum-12', match: '89% Affinità', best: false },
  { id: 'lum-04', match: '81% Affinità', best: false }
];

function renderAiRecommendations() {
  const grid = document.getElementById('ai-results-grid');
  grid.innerHTML = currentAiRecommendations.map(rec => {
    const product = PRODUCTS.find(p => p.id === rec.id);
    if (!product) return '';
    const badge = rec.best
      ? `<span class="best-choice-badge">${rec.match}</span>`
      : `<span class="match-pill">${rec.match}</span>`;
    const reason = rec.reason
      ? `<p class="card-desc ai-card-reason"><strong>Perché è adatta:</strong> ${escapeHtml(rec.reason)}</p>`
      : '';
    return createProductCardHTML(product, badge).replace(
      '<div class="card-footer">',
      `${reason}<div class="card-footer">`
    );
  }).join('');
}

// --- RENDER CARRELLO LATERALE, CODICE SCONTO & TOTALI ---
function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-badge').textContent = totalItems;

  const container = document.getElementById('cart-items-container');
  const footer = document.getElementById('cart-footer');

  if (cart.length === 0) {
    footer.classList.add('hidden');
    container.innerHTML = `
      <div class="cart-empty-state">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <p>Il tuo carrello è ancora vuoto.<br>Clicca <strong>+</strong> su una lampada per aggiungerla.</p>
      </div>
    `;
    return;
  }

  footer.classList.remove('hidden');
  let subtotal = 0;

  container.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return '';
    const lineTotal = product.price * item.qty;
    subtotal += lineTotal;

    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}">
        <div class="cart-item-info">
          <h4>${product.name}</h4>
          <span class="cart-item-price">${formatPrice(lineTotal)}</span>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-action="dec" data-id="${product.id}">−</button>
            <span class="qty-val">${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${product.id}">+</button>
          </div>
        </div>
        <button type="button" class="cart-remove-btn" data-remove-id="${product.id}" title="Rimuovi articolo">✕</button>
      </div>
    `;
  }).join('');

  const user = LuminaAuth.getCurrentUser();
  if (appliedPromo && (!user || !LuminaAuth.canUseWelcomeDiscount(user))) {
    appliedPromo = null;
  }

  const banner = document.getElementById('promo-eligibility-banner');
  if (!user) {
    banner.innerHTML = `
      <span>✦ Nuovo cliente? <a href="login.html" class="promo-inline-link">Registrati o accedi</a> per attivare il codice <strong>BENVENUTO10</strong> (-10% sulla prima spesa).</span>
    `;
  } else if (LuminaAuth.canUseWelcomeDiscount(user)) {
    if (!appliedPromo) {
      banner.innerHTML = `
        <span>✦ Hai diritto al <strong>10% di sconto</strong> sul primo ordine!</span>
        <button type="button" id="quick-apply-benvenuto" class="quick-promo-btn">Usa BENVENUTO10</button>
      `;
      document.getElementById('quick-apply-benvenuto').addEventListener('click', () => {
        applyPromoCode('BENVENUTO10');
      });
    } else {
      banner.innerHTML = `
        <span>✓ Sconto primo ordine <strong>BENVENUTO10</strong> attivo per ${user.name.split(' ')[0]}.</span>
        <button type="button" id="remove-promo-btn" class="quick-promo-btn remove">Rimuovi</button>
      `;
      document.getElementById('remove-promo-btn').addEventListener('click', () => {
        appliedPromo = null;
        document.getElementById('promo-code-input').value = '';
        document.getElementById('promo-feedback').classList.add('hidden');
        renderCart();
      });
    }
  } else {
    banner.innerHTML = `
      <span>✓ Codice <strong>BENVENUTO10</strong> già riscattato sulla tua prima spesa.</span>
    `;
  }

  const discountRow = document.getElementById('cart-discount-row');
  let discountAmount = 0;

  if (appliedPromo) {
    discountAmount = +(subtotal * appliedPromo.discountRate).toFixed(2);
    discountRow.classList.remove('hidden');
    document.getElementById('cart-discount-amount').textContent = '-' + formatPrice(discountAmount);
  } else {
    discountRow.classList.add('hidden');
  }

  const netSubtotal = +(subtotal - discountAmount).toFixed(2);
  const shippingCost = netSubtotal >= 50 ? 0 : 4.90;
  const finalTotal = +(netSubtotal + shippingCost).toFixed(2);

  document.getElementById('cart-subtotal').textContent = formatPrice(subtotal);
  document.getElementById('cart-shipping').textContent = shippingCost === 0 ? 'Gratuita' : '€4.90 (Gratis da €50)';
  document.getElementById('cart-total').textContent = formatPrice(finalTotal);
}

async function loadCatalog() {
  const response = await fetch('dataSet/catalogoLumina.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Catalogo non disponibile (HTTP ${response.status})`);

  const catalogo = await response.json();
  if (!Array.isArray(catalogo)) throw new Error('Formato catalogo non valido');

  if (window.LuminaAI?.impostaCatalogo) {
    window.LuminaAI.impostaCatalogo(catalogo);
  }

  PRODUCTS = catalogo.map((p, index) => ({
    id: p.id,
    name: p.nome,
    category: p.categoria === 'Scrivania & Monitor' ? 'Scrivania' : p.categoria,
    price: p.prezzo,
    available: p.disponibile,
    shortDesc: p.descrizione.length > 115 ? p.descrizione.slice(0, 112).trim() + '...' : p.descrizione,
    fullDesc: p.descrizione,
    specs: [
      `Temperature disponibili: ${p.varianti?.temperaturaLuce?.join(', ') || 'Standard'}`,
      `Finiture: ${p.varianti?.finituraScocca?.join(', ') || 'Standard'}`
    ],
    image: resolveCatalogImage(p, index)
  }));
}

function resolveCatalogImage(p, index) {
  if (typeof p.immagine === 'string' && p.immagine.startsWith('http')) return p.immagine;
  const number = String(index + 1).padStart(2, '0');
  return `dataSet/img/Prodotto${number}.jpeg`;
}

function refreshAllUI() {
  renderNavbarAuth();
  renderCatalog();
  renderAiRecommendations();
  renderCart();
}

// --- DELEGA CLICK GLOBALI SU CARD, QUANTITÀ E CARRELLO ---
document.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add-id]');
  if (addBtn) {
    e.stopPropagation();
    addToCart(addBtn.dataset.addId, 1);
    return;
  }

  const qtyBtn = e.target.closest('.qty-btn[data-id]');
  if (qtyBtn) {
    e.stopPropagation();
    const id = qtyBtn.dataset.id;
    const current = getCartQty(id);
    if (qtyBtn.dataset.action === 'inc') {
      setCartQty(id, current + 1);
    } else {
      setCartQty(id, current - 1);
    }
    return;
  }

  const removeBtn = e.target.closest('[data-remove-id]');
  if (removeBtn) {
    setCartQty(removeBtn.dataset.removeId, 0);
    return;
  }

  const card = e.target.closest('[data-modal-open]');
  if (card && !e.target.closest('.qty-stepper')) {
    openProductModal(card.dataset.modalOpen);
  }
});

// --- MODALE DETTAGLIO PRODOTTO ---
const modal = document.getElementById('product-modal');

function openProductModal(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  activeModalProduct = product;
  modalSelectedQty = 1;

  document.getElementById('modal-img').src = product.image;
  document.getElementById('modal-img').alt = product.name;
  document.getElementById('modal-cat').textContent = product.category.toUpperCase();
  document.getElementById('modal-title').textContent = product.name;
  document.getElementById('modal-desc').textContent = product.fullDesc;
  document.getElementById('modal-price').textContent = formatPrice(product.price);
  document.getElementById('modal-qty-val').textContent = modalSelectedQty;
  document.getElementById('modal-specs').innerHTML = product.specs.map(s => `<li>${s}</li>`).join('');

  modal.classList.remove('hidden');
}

document.getElementById('modal-qty-dec').addEventListener('click', () => {
  if (modalSelectedQty > 1) {
    modalSelectedQty--;
    document.getElementById('modal-qty-val').textContent = modalSelectedQty;
  }
});

document.getElementById('modal-qty-inc').addEventListener('click', () => {
  modalSelectedQty++;
  document.getElementById('modal-qty-val').textContent = modalSelectedQty;
});

document.getElementById('modal-add-btn').addEventListener('click', () => {
  if (activeModalProduct) {
    addToCart(activeModalProduct.id, modalSelectedQty);
    modal.classList.add('hidden');
  }
});

document.getElementById('modal-close-btn').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });

// Simulazione temperatura luce nella modale (5000K vs 2700K)
const overlay = document.getElementById('modal-light-overlay');
document.querySelectorAll('.sim-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sim-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    overlay.style.background = `radial-gradient(circle at 60% 35%, ${btn.dataset.glow}, transparent 70%)`;
  });
});

// --- APERTURA / CHIUSURA CARRELLO & CHECKOUT ---
const cartBackdrop = document.getElementById('cart-backdrop');
function openCart() { cartBackdrop.classList.remove('hidden'); }
function closeCart() { cartBackdrop.classList.add('hidden'); }

document.getElementById('cart-toggle').addEventListener('click', openCart);
document.getElementById('toast-open-cart').addEventListener('click', openCart);
document.getElementById('cart-close-btn').addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', (e) => { if (e.target === cartBackdrop) closeCart(); });

const promoInput = document.getElementById('promo-code-input');
document.getElementById('promo-apply-btn').addEventListener('click', () => {
  applyPromoCode(promoInput.value);
});
promoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    applyPromoCode(promoInput.value);
  }
});

document.getElementById('cart-clear-btn').addEventListener('click', () => {
  cart = [];
  saveCart(cart);
  refreshAllUI();
});

document.getElementById('cart-checkout-btn').addEventListener('click', () => {
  const container = document.getElementById('cart-items-container');
  const usedDiscountNow = Boolean(appliedPromo);
  const currentUser = LuminaAuth.getCurrentUser();

  if (currentUser) {
    LuminaAuth.markFirstOrderCompleted();
  }

  cart = [];
  saveCart(cart);
  appliedPromo = null;
  promoInput.value = '';
  document.getElementById('promo-feedback').classList.add('hidden');
  document.getElementById('cart-footer').classList.add('hidden');

  refreshAllUI();

  const extraNote = usedDiscountNow
    ? 'Hai risparmiato il 10% con il codice BENVENUTO10 sulla tua prima spesa!'
    : 'Grazie per aver scelto Lumina. Riceverai a breve i dettagli della spedizione.';

  container.innerHTML = `
    <div class="cart-empty-state">
      <div class="order-success-icon">✓</div>
      <h3 class="order-success-title">Ordine confermato!</h3>
      <p>${extraNote}</p>
    </div>
  `;
});

// --- FILTRI CATEGORIA, ORDINAMENTO E RICERCA ---
document.querySelectorAll('#category-filters .pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#category-filters .pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    currentCategory = pill.dataset.category;
    renderCatalog();
  });
});

document.getElementById('sort-select').addEventListener('change', (e) => {
  currentSort = e.target.value;
  renderCatalog();
});

const searchInput = document.getElementById('search-input');
searchInput.addEventListener('input', (e) => {
  currentSearch = e.target.value;
  renderCatalog();
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// --- CONSULENTE LUMINA AI ---
const promptInput = document.getElementById('ai-prompt-input');
const aiSubmitBtn = document.getElementById('ai-submit-btn');
const aiResultsSection = document.getElementById('ai-results-section');
const aiAdviceText = document.getElementById('ai-advice-text');

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    promptInput.value = chip.dataset.prompt;
    promptInput.focus();
  });
});

async function showAiAdvice() {
  const query = promptInput.value.trim();
  if (!query) {
    promptInput.focus();
    return;
  }

  aiSubmitBtn.disabled = true;
  aiSubmitBtn.innerHTML = '<span>✦</span> Analizzo...';
  aiAdviceText.textContent = 'Lumina AI sta confrontando la tua richiesta con il catalogo disponibile...';
  aiResultsSection.classList.remove('hidden');

  try {
    if (!window.LuminaAI) throw new Error('Modulo Lumina AI non caricato.');

    const risultato = await window.LuminaAI.chiediClassifica(query);
    aiAdviceText.textContent = risultato.consiglioGenerale;
    currentAiRecommendations = risultato.top3.map((item, indice) => ({
      id: item.lampada.id,
      match: indice === 0 ? `Scelta Migliore • ${item.affinita}%` : `${item.affinita}% Affinità`,
      best: indice === 0,
      reason: item.motivo
    }));

    renderAiRecommendations();
    aiResultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    aiAdviceText.textContent = `Non è stato possibile ottenere la consulenza: ${error.message}`;
    document.getElementById('ai-results-grid').innerHTML = '';
  } finally {
    aiSubmitBtn.disabled = false;
    aiSubmitBtn.innerHTML = '<span>✦</span> Chiedi a Lumina';
  }
}

aiSubmitBtn.addEventListener('click', showAiAdvice);
promptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') showAiAdvice();
});

// --- INPUT VOCALE LUMINA AI (WEB SPEECH API) ---
function setupVoiceInput() {
  const voiceBtn = document.getElementById('ai-voice-btn');
  if (!voiceBtn) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceBtn.classList.add('hidden');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'it-IT';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let isListening = false;

  voiceBtn.addEventListener('click', () => {
    if (isListening) {
      recognition.stop();
      return;
    }
    try {
      recognition.start();
    } catch {
      isListening = false;
      voiceBtn.classList.remove('is-listening');
    }
  });

  recognition.onstart = () => {
    isListening = true;
    voiceBtn.classList.add('is-listening');
    promptInput.placeholder = 'In ascolto... parla ora';
  };

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map(result => result[0].transcript)
      .join('');
    promptInput.value = transcript;
  };

  recognition.onerror = (event) => {
    if (event.error === 'aborted') return;
    const messages = {
      'not-allowed': 'Permesso microfono negato dal browser',
      'service-not-allowed': 'Servizio vocale non consentito',
      'no-speech': 'Nessuna voce rilevata, riprova',
      'network': 'Connessione assente per il riconoscimento vocale'
    };
    showToast(messages[event.error] || 'Microfono non disponibile');
  };

  recognition.onend = () => {
    isListening = false;
    voiceBtn.classList.remove('is-listening');
    promptInput.placeholder = 'Descrivi di che luce hai bisogno...';
    if (promptInput.value.trim().length > 1) {
      showAiAdvice();
    }
  };
}

setupVoiceInput();

// --- SLIDER CONFRONTO LUCE HERO ---
const slider = document.getElementById('light-comparison');
const luminaLayer = document.getElementById('comp-lumina-layer');
const divider = document.getElementById('comp-divider');
let isDragging = false;

function updateSliderPosition(clientX) {
  const rect = slider.getBoundingClientRect();
  let percent = ((clientX - rect.left) / rect.width) * 100;
  percent = Math.max(4, Math.min(96, percent));
  const clipValue = `inset(0 ${100 - percent}% 0 0)`;
  luminaLayer.style.clipPath = clipValue;
  luminaLayer.style.webkitClipPath = clipValue;
  divider.style.left = `${percent}%`;
}

slider.addEventListener('mousedown', (e) => {
  isDragging = true;
  updateSliderPosition(e.clientX);
});
window.addEventListener('mousemove', (e) => {
  if (isDragging) updateSliderPosition(e.clientX);
});
window.addEventListener('mouseup', () => { isDragging = false; });

slider.addEventListener('touchstart', (e) => {
  isDragging = true;
  updateSliderPosition(e.touches[0].clientX);
}, { passive: true });
window.addEventListener('touchmove', (e) => {
  if (isDragging) updateSliderPosition(e.touches[0].clientX);
}, { passive: true });
window.addEventListener('touchend', () => { isDragging = false; });

// --- INIZIALIZZAZIONE PAGINA + RIPRISTINO EVENTUALE CODICE BENVENUTO10 ---
loadCatalog().then(() => {
  refreshAllUI();
  const pendingPromo = LuminaAuth.consumePendingPromo();
  if (pendingPromo && LuminaAuth.canUseWelcomeDiscount() && cart.length > 0) {
    applyPromoCode(pendingPromo, true);
  }
}).catch(err => {
  document.getElementById('catalogo').innerHTML = `
    <div class="catalog-empty">
      <h3>Errore caricamento catalogo</h3>
      <p>${err.message}</p>
    </div>
  `;
});

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

// --- CHIUSURA RAPIDA MODALE E CARRELLO CON TASTO ESC ---
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    modal.classList.add('hidden');
    closeCart();
  }
});