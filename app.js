/**
 * KYOKO PURE CITRUS 1000MG: E-COMMERCE & INTERACTIVE LOGIC
 * Mengelola keranjang belanja interaktif, kalkulator dahaga, dan mikro-interaksi 60fps.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ---------------------------------------------------------------------------
  // 1. STATE MANAGEMENT KERANJANG BELANJA
  // ---------------------------------------------------------------------------
  const state = {
    cart: [
      // Default dimulai kosong untuk memberikan user visual empty state
    ],
    heroPack: {
      type: 'single',
      price: 28000,
      title: 'Kyoko Solar Citrus 1000mg',
      qty: 1
    }
  };

  // Katalog Produk Kyoko
  const PRODUCT_CATALOG = {
    'kyoko-solar': {
      id: 'kyoko-solar',
      name: 'Kyoko Solar Citrus 1000mg',
      price: 28000,
      tag: '1000mg C Murni'
    },
    'kyoko-solar-6': {
      id: 'kyoko-solar-6',
      name: 'Peti Dingin 6 Botol Kyoko Solar',
      price: 158000,
      tag: 'Bundle Dingin Hemat'
    },
    'kyoko-yuzu': {
      id: 'kyoko-yuzu',
      name: 'Kyoko Sparkling Yuzu Chill',
      price: 32000,
      tag: 'Soda Dingin Yuzu'
    },
    'kyoko-blood': {
      id: 'kyoko-blood',
      name: 'Kyoko Blood Orange Glacier',
      price: 34000,
      tag: 'Antosianin Dingin'
    }
  };

  // Format Mata Uang IDR (Rupiah)
  const formatIDR = (num) => {
    return 'Rp ' + Number(num).toLocaleString('id-ID');
  };

  // Elements
  const cartOpenBtn = document.getElementById('cartOpenBtn');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartBadgeCount = document.getElementById('cartBadgeCount');
  const drawerCountLabel = document.getElementById('drawerCountLabel');
  const cartItemsContainer = document.getElementById('cartItemsList');
  const cartEmptyState = document.getElementById('cartEmptyState');
  const cartSubtotalVal = document.getElementById('cartSubtotalVal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const cartEmptyBrowseBtn = document.getElementById('cartEmptyBrowseBtn');
  const toastNotice = document.getElementById('toastNotice');

  // Hero Elements
  const heroPackOptions = document.querySelectorAll('.pack-option');
  const heroQtyVal = document.getElementById('heroQtyVal');
  const heroQtyMinus = document.getElementById('heroQtyMinus');
  const heroQtyPlus = document.getElementById('heroQtyPlus');
  const heroBtnPrice = document.getElementById('heroBtnPrice');
  const heroAddToCartBtn = document.getElementById('heroAddToCartBtn');

  // Simulator Elements
  const thirstSlider = document.getElementById('thirstSlider');
  const sliderSteps = document.querySelectorAll('.slider-step');
  const simStatus = document.getElementById('simStatus');
  const simHeadline = document.getElementById('simHeadline');
  const simBody = document.getElementById('simBody');
  const simRecName = document.getElementById('simRecName');
  const simRecDose = document.getElementById('simRecDose');
  const simQuickAddBtn = document.getElementById('simQuickAddBtn');

  let activeSimItem = {
    id: 'kyoko-solar',
    name: 'Kyoko Solar Citrus 1000mg',
    price: 28000
  };

  // ---------------------------------------------------------------------------
  // 2. HELPER TOAST FEEDBACK
  // ---------------------------------------------------------------------------
  let toastTimer = null;
  const showToast = (message) => {
    if (toastNotice) {
      toastNotice.textContent = message;
      toastNotice.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastNotice.classList.remove('is-visible');
      }, 2600);
    }
  };

  // ---------------------------------------------------------------------------
  // 3. FUNGSI KERANJANG BELANJA
  // ---------------------------------------------------------------------------
  const mainContent = document.getElementById('main-content');
  const openCart = () => {
    cartDrawer.setAttribute('data-state', 'open');
    cartBackdrop.classList.add('is-active');
    if (mainContent) mainContent.inert = true;
    document.body.style.overflow = 'hidden';
    cartCloseBtn.focus();
  };

  const closeCart = () => {
    cartDrawer.setAttribute('data-state', 'closed');
    cartBackdrop.classList.remove('is-active');
    if (mainContent) mainContent.inert = false;
    document.body.style.overflow = '';
    cartOpenBtn.focus();
  };

  const renderCart = () => {
    const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    // Update Header Badge & Labels
    cartBadgeCount.textContent = totalItems;
    drawerCountLabel.textContent = `(${totalItems} item)`;
    cartSubtotalVal.textContent = formatIDR(subtotal);

    // Update Checkout Button State
    if (totalItems === 0) {
      cartEmptyState.classList.remove('is-hidden');
      cartItemsContainer.innerHTML = '';
      checkoutBtn.disabled = true;
    } else {
      cartEmptyState.classList.add('is-hidden');
      checkoutBtn.disabled = false;

      // Render Item List
      cartItemsContainer.innerHTML = state.cart.map(item => `
        <div class="cart-item-row" data-id="${item.id}">
          <div class="item-thumb-box" aria-hidden="true">🍊</div>
          <div class="item-details">
            <span class="item-title">${item.name}</span>
            <span class="item-unit-price poly-metric">${formatIDR(item.price)}</span>
            <div class="item-controls">
              <button type="button" class="item-qty-btn poly-btn" data-action="decrease" data-id="${item.id}" aria-label="Kurangi jumlah">−</button>
              <span class="item-qty-num poly-metric">${item.qty}</span>
              <button type="button" class="item-qty-btn poly-btn" data-action="increase" data-id="${item.id}" aria-label="Tambah jumlah">+</button>
              <button type="button" class="item-remove-btn" data-action="remove" data-id="${item.id}">Hapus</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  };

  const addToCart = (id, name, price, qty = 1) => {
    const existingIndex = state.cart.findIndex(i => i.id === id);
    if (existingIndex > -1) {
      state.cart[existingIndex].qty += qty;
    } else {
      state.cart.push({ id, name, price, qty });
    }
    renderCart();
    showToast(`✓ Ditambahkan ke keranjang: ${name}`);
  };

  const updateItemQty = (id, delta) => {
    const itemIndex = state.cart.findIndex(i => i.id === id);
    if (itemIndex > -1) {
      state.cart[itemIndex].qty += delta;
      if (state.cart[itemIndex].qty <= 0) {
        state.cart.splice(itemIndex, 1);
      }
      renderCart();
    }
  };

  const removeItem = (id) => {
    state.cart = state.cart.filter(i => i.id !== id);
    renderCart();
    showToast('Item dihapus dari keranjang.');
  };

  // Cart Event Listeners
  if (cartOpenBtn) cartOpenBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);
  if (cartEmptyBrowseBtn) {
    cartEmptyBrowseBtn.addEventListener('click', () => {
      closeCart();
      const target = document.getElementById('koleksi');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Keyboard Accessibility: Esc Key
  window.addEventListener('keydown', (e) => {
    if (cartDrawer.getAttribute('data-state') !== 'open') return;
    if (e.key === 'Escape') {
      closeCart();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = Array.from(cartDrawer.querySelectorAll('button:not([disabled]), a[href], input, [tabindex="0"]'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Delegasi Event di dalam List Keranjang
  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      if (action === 'increase') updateItemQty(id, 1);
      else if (action === 'decrease') updateItemQty(id, -1);
      else if (action === 'remove') removeItem(id);
    });
  }

  // Tombol Checkout / Pesan Dingin
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      const totalAmount = state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
      const itemsListText = state.cart.map(i => `- ${i.name} (${i.qty}x) = ${formatIDR(i.price * i.qty)}`).join('\n');
      const waMessage = `Halo Kyoko Pure Citrus,\n\nSaya ingin memesan minuman jeruk dingin:\n${itemsListText}\n\nTotal Pesanan: ${formatIDR(totalAmount)}\nMohon dikirim dalam pendingin suhu di bawah 4°C. Terima kasih!`;
      const waUrl = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Membuka pesanan via WhatsApp...');
    });
  }

  // ---------------------------------------------------------------------------
  // 4. KONTROL HERO PACK SELECTOR & QUANTITY
  // ---------------------------------------------------------------------------
  const updateHeroPriceDisplay = () => {
    const singlePrice = state.heroPack.price;
    const totalPrice = singlePrice * state.heroPack.qty;
    heroBtnPrice.textContent = formatIDR(totalPrice);
    heroQtyVal.textContent = state.heroPack.qty;
  };

  heroPackOptions.forEach(option => {
    option.addEventListener('click', () => {
      heroPackOptions.forEach(o => o.classList.remove('is-active'));
      option.classList.add('is-active');
      const radio = option.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      const packType = option.getAttribute('data-pack');
      const packPrice = Number(option.getAttribute('data-price'));
      state.heroPack.type = packType;
      state.heroPack.price = packPrice;
      state.heroPack.title = packType === 'bundle6' 
        ? 'Peti Dingin 6 Botol Kyoko Solar'
        : 'Kyoko Solar Citrus 1000mg';
      updateHeroPriceDisplay();
    });
  });

  if (heroQtyMinus) {
    heroQtyMinus.addEventListener('click', () => {
      if (state.heroPack.qty > 1) {
        state.heroPack.qty -= 1;
        updateHeroPriceDisplay();
      }
    });
  }

  if (heroQtyPlus) {
    heroQtyPlus.addEventListener('click', () => {
      state.heroPack.qty += 1;
      updateHeroPriceDisplay();
    });
  }

  if (heroAddToCartBtn) {
    heroAddToCartBtn.addEventListener('click', () => {
      const prodId = state.heroPack.type === 'bundle6' ? 'kyoko-solar-6' : 'kyoko-solar';
      addToCart(prodId, state.heroPack.title, state.heroPack.price, state.heroPack.qty);
      // Buka keranjang otomatis agar user langsung melihat item masuk
      openCart();
    });
  }

  // ---------------------------------------------------------------------------
  // 5. TOMBOL BELI PADA GRID KOLEKSI PRODUK
  // ---------------------------------------------------------------------------
  const collectionAddButtons = document.querySelectorAll('.add-to-cart-btn[data-action="add-cart"]');
  collectionAddButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      if (!card) return;
      const id = card.getAttribute('data-id');
      const name = card.getAttribute('data-name');
      const price = Number(card.getAttribute('data-price'));
      addToCart(id, name, price, 1);
      openCart();
    });
  });

  // ---------------------------------------------------------------------------
  // 6. SIMULATOR KALIBRASI DAHAGA INTERAKTIF
  // ---------------------------------------------------------------------------
  const SIMULATOR_DATA = {
    1: {
      status: 'KONDISI: LELAH SORE & FOKUS MELEMAH',
      headline: 'Penurunan Konsentrasi & Haus Ringan',
      body: 'Aktivitas seharian menguras energi mental. Kamu memerlukan stimulasi jeruk yuzu berkilau dengan gelembung mikro dingin untuk menyegarkan saraf kepala.',
      recId: 'kyoko-yuzu',
      recName: 'Kyoko Sparkling Yuzu Chill',
      dose: '1 Botol Soda Dingin Yuzu (Rp 32.000)',
      price: 32000
    },
    2: {
      status: 'KONDISI: TERIK SIANG & TENAGA TERKURAS',
      headline: 'Sensasi Terbakar & Tenggorokan Kering',
      body: 'Tubuh kehilangan hidrasi aktif dan elektrolit akibat suhu tinggi. Kamu membutuhkan pendinginan instan dengan sensasi dingin es 4°C untuk membilas keletihan.',
      recId: 'kyoko-solar',
      recName: 'Kyoko Solar Citrus 1000mg',
      dose: '1 Botol Dingin Langsung Habis (Rp 28.000)',
      price: 28000
    },
    3: {
      status: 'KONDISI: DAHAGA EKSTREM & KELELAHAN TOTAL',
      headline: 'Dehidrasi Akut & Kehilangan Cairan Tubuh',
      body: 'Setelah olahraga berat atau bekerja di bawah matahari terik, tubuh butuh suplemen vitamin C murni dosis tinggi dan rehidrasi dingin berkelanjutan.',
      recId: 'kyoko-solar-6',
      recName: 'Peti Dingin 6 Botol Kyoko Solar',
      dose: 'Stok Pendingin 6 Botol (Rp 158.000)',
      price: 158000
    }
  };

  const updateSimulator = (stepVal) => {
    const data = SIMULATOR_DATA[stepVal];
    if (!data) return;

    sliderSteps.forEach(s => {
      s.classList.toggle('is-active', s.getAttribute('data-step') === String(stepVal));
    });

    simStatus.textContent = data.status;
    simHeadline.textContent = data.headline;
    simBody.textContent = data.body;
    simRecName.textContent = data.recName;
    simRecDose.textContent = data.dose;
    simQuickAddBtn.textContent = `Tambah Pilihan Ini (${formatIDR(data.price)})`;

    activeSimItem = {
      id: data.recId,
      name: data.recName,
      price: data.price
    };
  };

  if (thirstSlider) {
    thirstSlider.addEventListener('input', (e) => {
      updateSimulator(Number(e.target.value));
    });
  }

  if (simQuickAddBtn) {
    simQuickAddBtn.addEventListener('click', () => {
      addToCart(activeSimItem.id, activeSimItem.name, activeSimItem.price, 1);
      openCart();
    });
  }

  // ---------------------------------------------------------------------------
  // 7. MIKRO-INTERAKSI TILT PADA HERO BOTTLE
  // ---------------------------------------------------------------------------
  const heroPlate = document.getElementById('heroVisualPlate');
  const bottleWrap = document.querySelector('.cinematic-bottle-wrap');

  if (heroPlate && bottleWrap && window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroPlate.addEventListener('mousemove', (e) => {
      const rect = heroPlate.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotateX = -(y / rect.height) * 12;
      const rotateY = (x / rect.width) * 12;

      bottleWrap.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    heroPlate.addEventListener('mouseleave', () => {
      bottleWrap.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  }

  // Inisialisasi awal render keranjang kosong
  renderCart();
});
