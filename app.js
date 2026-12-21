/* ==========================================================================
   BORINIER 宝来纳尔 — 交互脚本
   纯原生 JS，不需要任何构建工具，双击 index.html 就能运行。
   ========================================================================== */

(() => {
  'use strict';

  /* ----------------------------------------------------------------------
     1. 站点数据
     商品、价格和联系方式都在 data.js 里，改那个文件就行。
     ---------------------------------------------------------------------- */

  const CONFIG = {
    wechat: 'whqnzdngdg',
    email: '1057763017@qq.com',
    ...(window.BORINIER_CONFIG || {}),
  };

  const PRODUCTS = Array.isArray(window.BORINIER_PRODUCTS) ? window.BORINIER_PRODUCTS : [];

  /* ----------------------------------------------------------------------
     2. 小工具
     ---------------------------------------------------------------------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const productMap = new Map(PRODUCTS.map((product) => [product.id, product]));
  const motionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const prefersReducedMotion = () => motionQuery.matches;
  const formatPrice = (value) => `¥${value}`;

  function categoryLabel(product) {
    if (product.categoryName) return product.categoryName;
    if (product.category === 'blindbox') return '盲盒';
    if (product.category === 'limited') return '限定';
    return '作品';
  }

  function categoryLabelLong(product) {
    const label = categoryLabel(product);
    if (label === '盲盒') return '盲盒系列';
    if (label === '限定') return '限定手办';
    if (label === '首发') return '首发作品';
    return label;
  }

  // 读取 / 保存购物车。某些浏览器在 file:// 下会禁用 localStorage，所以全部包了 try。
  const STORAGE_KEY = 'borinier-cart-v1';

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

      const clean = {};
      Object.entries(parsed).forEach(([id, quantity]) => {
        const number = Number(quantity);
        if (productMap.has(id) && Number.isFinite(number) && number > 0) {
          clean[id] = Math.min(Math.floor(number), 99);
        }
      });
      return clean;
    } catch (error) {
      return {};
    }
  }

  let cart = loadCart();

  function saveCart() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      /* 存不了就只在当前页面里保留，不影响使用 */
    }
  }

  function cartEntries() {
    return Object.entries(cart)
      .map(([id, quantity]) => ({ product: productMap.get(id), qty: quantity }))
      .filter((item) => item.product);
  }

  const cartCount = () => Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const cartSubtotal = () =>
    cartEntries().reduce((total, item) => total + item.product.price * item.qty, 0);

  /* ----------------------------------------------------------------------
     3. 渲染商品与购物车
     ---------------------------------------------------------------------- */

  const productGrid = $('#productGrid');
  const cartItemsEl = $('#cartItems');
  const cartFootEl = $('#cartFoot');
  const cartCountEl = $('#cartCount');
  const cartTitleCountEl = $('#cartTitleCount');
  const cartTotalEl = $('#cartTotal');

  function renderProducts() {
    productGrid.classList.toggle('product-grid--single', PRODUCTS.length === 1);
    productGrid.innerHTML = PRODUCTS.map((product, index) => {
      const label = categoryLabel(product);
      return `
        <article class="product-card reveal" data-category="${product.category}" style="--delay:${index * 70}ms">
          <button class="product-media" type="button" data-open-product="${product.id}" style="--tint:${product.tint}" aria-label="查看 ${product.name} 详情">
            <img src="${product.image}" alt="${product.name} 潮玩作品" width="1280" height="1707" loading="lazy" decoding="async">
            <span class="product-tag product-tag--${product.tagStyle}">${product.tag}</span>
            <span class="product-quick" aria-hidden="true">查看详情</span>
          </button>
          <div class="product-info">
            <p class="product-series">${product.series} · ${label}</p>
            <div class="product-top">
              <h3 class="product-name">${product.name}</h3>
              <span class="product-price">${formatPrice(product.price)}</span>
            </div>
            <p class="product-desc">${product.desc}</p>
            <button class="button button--soft" type="button" data-add="${product.id}">加入购物车</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderCart() {
    const count = cartCount();
    const items = cartEntries();

    cartCountEl.textContent = String(count);
    cartCountEl.hidden = count === 0;
    cartTitleCountEl.textContent = count ? `(${count})` : '';

    if (!items.length) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <img src="assets/works/li-tang-luo-yue-hua-v2.webp" alt="" width="1280" height="1707" loading="lazy" decoding="async">
          <p>购物车还是空的</p>
          <span>去挑一件喜欢的作品吧。</span>
          <button class="button button--ghost" type="button" data-close data-go="#new">去逛逛</button>
        </div>
      `;
      cartFootEl.hidden = true;
      return;
    }

    cartItemsEl.innerHTML = items
      .map(
        ({ product, qty }) => `
          <div class="cart-item" style="--tint:${product.tint}">
            <div class="cart-thumb">
              <img src="${product.image}" alt="${product.name}" width="420" height="420" loading="lazy" decoding="async">
            </div>
            <div class="cart-info">
              <div class="cart-name-row">
                <h3 class="cart-name">${product.name}</h3>
                <span class="cart-price">${formatPrice(product.price * qty)}</span>
              </div>
              <p class="cart-series">${product.series} · ${categoryLabel(product)} · 单价 ${formatPrice(product.price)}</p>
              <div class="cart-controls">
                <div class="qty">
                  <button type="button" data-qty="${product.id}" data-step="-1" aria-label="减少 ${product.name} 的数量">−</button>
                  <span>${qty}</span>
                  <button type="button" data-qty="${product.id}" data-step="1" aria-label="增加 ${product.name} 的数量">+</button>
                </div>
                <button class="cart-remove" type="button" data-remove="${product.id}">删除</button>
              </div>
            </div>
          </div>
        `
      )
      .join('');

    cartFootEl.hidden = false;
    cartTotalEl.textContent = formatPrice(cartSubtotal());
  }

  function addToCart(id) {
    const product = productMap.get(id);
    if (!product) return;
    cart[id] = Math.min((cart[id] || 0) + 1, 99);
    saveCart();
    renderCart();
    showToast(`${product.name} 已加入购物车`);
  }

  function changeQty(id, step) {
    if (!cart[id]) return;
    const next = cart[id] + step;
    if (next <= 0) {
      delete cart[id];
    } else {
      cart[id] = Math.min(next, 99);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    if (!cart[id]) return;
    delete cart[id];
    saveCart();
    renderCart();
  }

  function renderCheckoutSummary() {
    const items = cartEntries();
    const lines = items
      .map(
        ({ product, qty }) => `
          <div class="checkout-line">
            <span>${product.name} × ${qty}</span>
            <span>${formatPrice(product.price * qty)}</span>
          </div>
        `
      )
      .join('');

    $('#checkoutSummary').innerHTML =
      lines +
      `
        <div class="checkout-line checkout-line--total">
          <span>合计（${cartCount()} 件）</span>
          <strong>${formatPrice(cartSubtotal())}</strong>
        </div>
      `;
  }

  /* ----------------------------------------------------------------------
     4. 弹层 / 商品详情 / 焦点管理
     ---------------------------------------------------------------------- */

  const productOverlay = $('#productOverlay');
  const cartOverlay = $('#cartOverlay');
  const checkoutOverlay = $('#checkoutOverlay');
  const installOverlay = $('#installOverlay');
  const installNative = $('#installNative');
  const installNativeButton = $('#installNativeButton');
  const overlays = [productOverlay, cartOverlay, checkoutOverlay, installOverlay].filter(Boolean);
  const openOverlays = [];
  let activeProduct = null;
  let deferredInstallPrompt = null;
  let closeMobileMenu = () => {};

  function isFocusable(element) {
    return (
      element &&
      element.isConnected &&
      element.offsetParent !== null &&
      !element.disabled &&
      element.getAttribute('aria-hidden') !== 'true'
    );
  }

  function openOverlay(overlay) {
    if (!overlay || !overlay.hidden) return;
    hideToast();
    overlay._opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    overlay.hidden = false;
    openOverlays.push(overlay);
    document.body.classList.add('no-scroll');

    const focusTarget =
      overlay.querySelector('.modal-close') ||
      overlay.querySelector('button, a, input, textarea');
    if (focusTarget) {
      window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 30);
    }
  }

  function closeOverlay(overlay) {
    if (!overlay || overlay.hidden) return;

    overlay.hidden = true;
    const index = openOverlays.indexOf(overlay);
    if (index > -1) openOverlays.splice(index, 1);

    if (!openOverlays.length) {
      document.body.classList.remove('no-scroll');
    }

    const opener = overlay._opener;
    overlay._opener = null;

    if (isFocusable(opener)) {
      opener.focus({ preventScroll: true });
    } else if (!openOverlays.length) {
      const fallback = $('#cartOpen');
      if (fallback) fallback.focus({ preventScroll: true });
    }
  }

  function openProduct(id) {
    const product = productMap.get(id);
    if (!product) return;

    activeProduct = product;
    $('#modalImage').src = product.image;
    $('#modalImage').alt = `${product.name} 潮玩作品`;
    $('#modalSeries').textContent = `${product.series} · ${categoryLabelLong(product)}`;
    $('#modalTitle').textContent = product.name;
    $('#modalPrice').textContent = formatPrice(product.price);
    $('#modalDesc').textContent = product.story;
    $('#modalNote').textContent = product.note || '';
    $('#modalSpecs').innerHTML = product.specs
      .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
      .join('');
    $('#modalMedia').style.setProperty('--tint', product.tint);

    openOverlay(productOverlay);
  }

  /* ----------------------------------------------------------------------
     5. 分类筛选
     ---------------------------------------------------------------------- */

  let activeFilter = 'all';

  function applyFilter(filter) {
    activeFilter = ['all', 'blindbox', 'limited'].includes(filter) ? filter : 'all';

    $$('.filter').forEach((button) => {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    $$('.product-card').forEach((card) => {
      const show = activeFilter === 'all' || card.dataset.category === activeFilter;
      card.hidden = !show;
      if (show) card.classList.add('is-visible');
    });
  }

  /* ----------------------------------------------------------------------
     6. toast / 复制
     ---------------------------------------------------------------------- */

  let toastTimer = null;

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function hideToast() {
    const toast = $('#toast');
    if (!toast) return;
    toast.classList.remove('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      /* 继续尝试下面的兼容写法 */
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '0';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      const ok = document.execCommand('copy');
      textarea.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  async function copyWechat() {
    const ok = await copyText(`微信：${CONFIG.wechat}`);
    showToast(ok ? `微信号已复制：${CONFIG.wechat}` : `微信号：${CONFIG.wechat}`);
  }

  /* ----------------------------------------------------------------------
     7. 滚动出现动画
     ---------------------------------------------------------------------- */

  const supportsObserver = 'IntersectionObserver' in window;
  const revealObserver = supportsObserver
    ? new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
      )
    : null;

  function setupReveals() {
    if (!supportsObserver) {
      $$('.reveal').forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const staticTargets = $$(
      '.section-head, .poster-promo-inner, .series-card, .story-head, .story-grid, .story-quote, .about-card, .how-head, .faq-head, .faq-list, .faq-foot, .cta-card, .footer-inner'
    );
    staticTargets.forEach((element) => element.classList.add('reveal'));

    $$('.step').forEach((element, index) => {
      element.classList.add('reveal');
      element.style.setProperty('--delay', `${index * 80}ms`);
    });

    $$('.reveal:not(.is-visible)').forEach((element) => revealObserver.observe(element));
  }

  function setupIntro() {
    const intro = $('#intro');
    if (!intro) return;

    // 系统要求减少动态效果时，直接进入网站，不强行播放开场。
    if (prefersReducedMotion()) {
      intro.remove();
      return;
    }

    const film = $('#introFilm', intro);
    const toggle = $('[data-film-toggle]', intro);
    const skip = $('[data-film-skip]', intro);
    const progress = $('[data-film-progress]', intro);
    const background = Array.from(document.body.children).filter(
      (element) => element !== intro && element.tagName !== 'SCRIPT'
    );
    let finished = false;
    let errorTimer = 0;
    let loadTimer = 0;
    let userPaused = false;

    const cleanup = () => {
      document.documentElement.classList.remove('intro-active');
      background.forEach((element) => {
        element.inert = false;
      });
      document.removeEventListener('keydown', onKeydown);

      const main = $('#main');
      if (main && intro.contains(document.activeElement)) {
        main.focus({ preventScroll: true });
      }

      intro.remove();
    };

    const finish = (immediate = false) => {
      if (finished) return;
      finished = true;

      if (film && !film.paused) film.pause();
      window.clearTimeout(errorTimer);
      window.clearTimeout(loadTimer);
      intro.classList.add('is-leaving');

      const delay = immediate || prefersReducedMotion() ? 0 : 620;
      window.setTimeout(cleanup, delay);
    };

    const onKeydown = (event) => {
      if (event.key === 'Escape') finish();
    };

    const updateProgress = () => {
      if (!progress || !film) return;
      const duration = Number.isFinite(film.duration) && film.duration > 0 ? film.duration : 0;
      const ratio = duration ? Math.min(1, Math.max(0, film.currentTime / duration)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    };

    const sync = () => {
      if (!toggle || !film) return;
      const paused = film.paused || film.ended || film.readyState === 0;
      toggle.classList.toggle('is-paused', paused);
      const label = paused ? '播放开场动画' : '暂停开场动画';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    };

    document.documentElement.classList.add('intro-active');
    background.forEach((element) => {
      element.inert = true;
    });
    document.addEventListener('keydown', onKeydown);

    if (film) {
      film.muted = true;
      film.loop = false;

      film.addEventListener('playing', () => {
        window.clearTimeout(errorTimer);
        window.clearTimeout(loadTimer);
        intro.classList.add('is-playing');
        sync();
      });
      film.addEventListener('play', sync);
      film.addEventListener('pause', sync);
      film.addEventListener('ended', () => finish());
      film.addEventListener('timeupdate', updateProgress);
      film.addEventListener('loadedmetadata', updateProgress);

      const handleFilmError = () => {
        if (film.readyState >= 2) return;
        window.clearTimeout(errorTimer);
        errorTimer = window.setTimeout(() => finish(), 1200);
      };
      film.addEventListener('error', handleFilmError);
      $$('source', film).forEach((source) => source.addEventListener('error', handleFilmError));
      if (film.error || intro.dataset.mediaError === '1') handleFilmError();

      // 有些浏览器会在脚本执行前就开始自动播放。
      if (!film.paused && film.readyState >= 2) {
        intro.classList.add('is-playing');
      }

      const tryPlay = (force = false) => {
        if (finished || (userPaused && !force)) return;
        film.muted = true;
        const playing = film.play();
        if (playing && typeof playing.then === 'function') {
          playing.catch(() => sync());
        }
      };

      if (toggle) {
        toggle.addEventListener('click', () => {
          if (finished) return;
          if (film.ended) {
            finish();
            return;
          }
          if (film.paused) {
            userPaused = false;
            tryPlay(true);
          } else {
            userPaused = true;
            film.pause();
          }
        });
      }

      // 自动播放被拦截时，等浏览器允许播放就绪，或用户第一次触碰开场后立即尝试。
      film.addEventListener('canplay', () => {
        if (!userPaused) tryPlay();
      });
      intro.addEventListener(
        'pointerdown',
        (event) => {
          if (event.target.closest('[data-film-toggle], [data-film-skip]')) return;
          if (!userPaused) tryPlay(true);
        },
        { once: true }
      );

      // 如果视频在 6 秒内始终没有可播放数据（网络卡住或请求被浏览器挂起），
      // 自动收起开场，避免页面一直卡在加载字标上。
      loadTimer = window.setTimeout(() => {
        if (!finished && film.readyState < 2) finish();
      }, 6000);

      tryPlay();
      sync();
    }

    if (skip) {
      skip.addEventListener('click', () => finish());
    }

    updateProgress();
    intro.focus({ preventScroll: true });

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', (event) => {
        if (event.matches) finish(true);
      });
    }
  }

  /* ----------------------------------------------------------------------
     7.5 图片失败时自动重试一次
     ---------------------------------------------------------------------- */

  function setupImageRetries() {
    const retry = (image) => {
      if (!(image instanceof HTMLImageElement)) return;
      if (image.dataset.retried === '1') return;

      const source = image.getAttribute('src');
      if (!source || source.startsWith('data:')) return;

      image.dataset.retried = '1';
      window.setTimeout(() => {
        const separator = source.includes('?') ? '&' : '?';
        image.src = `${source}${separator}retry=${Date.now()}`;
      }, 700);
    };

    window.addEventListener(
      'error',
      (event) => {
        if (event.target instanceof HTMLImageElement) retry(event.target);
      },
      true
    );

    $$('img').forEach((image) => {
      if (image.complete && image.naturalWidth === 0) retry(image);
    });
  }

  /* ----------------------------------------------------------------------
     8. 事件绑定
     ---------------------------------------------------------------------- */

  function setupMenu() {
    const menuButton = $('#menuButton');
    const mobileMenu = $('#mobileMenu');

    function setMenu(open) {
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      mobileMenu.hidden = !open;
    }

    closeMobileMenu = () => setMenu(false);

    menuButton.addEventListener('click', () => setMenu(mobileMenu.hidden));

    $$('#mobileMenu a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('click', (event) => {
      if (mobileMenu.hidden) return;
      const target = event.target;
      if (mobileMenu.contains(target) || menuButton.contains(target)) return;
      setMenu(false);
    });
  }

  function setupOverlayBehavior() {
    overlays.forEach((overlay) => {
      overlay.addEventListener('click', (event) => {
        if (event.target === overlay) closeOverlay(overlay);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        const topOverlay = openOverlays[openOverlays.length - 1];
        if (topOverlay) {
          closeOverlay(topOverlay);
          return;
        }
        const menuButton = $('#menuButton');
        if (menuButton && menuButton.getAttribute('aria-expanded') === 'true') {
          menuButton.click();
        }
      }

      if (event.key !== 'Tab') return;
      const topOverlay = openOverlays[openOverlays.length - 1];
      if (!topOverlay) return;

      const focusables = $$(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        topOverlay
      ).filter((element) => element.offsetParent !== null);

      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!topOverlay.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function setupClicks() {
    document.addEventListener('click', (event) => {
      const target = event.target;

      const copyTrigger = target.closest('[data-copy-wechat]');
      if (copyTrigger) {
        copyWechat();
        return;
      }

      const installTrigger = target.closest('[data-install]');
      if (installTrigger) {
        handleInstallRequest();
        return;
      }

      const addTrigger = target.closest('[data-add]');
      if (addTrigger) {
        addToCart(addTrigger.dataset.add);
        return;
      }

      const productTrigger = target.closest('[data-open-product]');
      if (productTrigger) {
        openProduct(productTrigger.dataset.openProduct);
        return;
      }

      const qtyTrigger = target.closest('[data-qty]');
      if (qtyTrigger) {
        changeQty(qtyTrigger.dataset.qty, Number(qtyTrigger.dataset.step));
        return;
      }

      const removeTrigger = target.closest('[data-remove]');
      if (removeTrigger) {
        removeFromCart(removeTrigger.dataset.remove);
        return;
      }

      const filterTrigger = target.closest('[data-filter]');
      if (filterTrigger) {
        applyFilter(filterTrigger.dataset.filter);
        return;
      }

      const jumpTrigger = target.closest('[data-jump-filter]');
      if (jumpTrigger) {
        applyFilter(jumpTrigger.dataset.jumpFilter);
        const products = $('#new');
        if (products) {
          products.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        return;
      }

      const closeTrigger = target.closest('[data-close]');
      if (closeTrigger) {
        const overlay = closeTrigger.closest('.overlay');
        if (overlay) {
          closeOverlay(overlay);
          if (closeTrigger.dataset.go) {
            const destination = $(closeTrigger.dataset.go);
            if (destination) {
              window.setTimeout(() => {
                destination.scrollIntoView({
                  behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                  block: 'start',
                });
              }, 60);
            }
          }
        }
      }
    });
  }

  function setupCart() {
    $('#cartOpen').addEventListener('click', () => {
      renderCart();
      openOverlay(cartOverlay);
    });

    $('#modalAdd').addEventListener('click', () => {
      if (!activeProduct) return;
      addToCart(activeProduct.id);
      closeOverlay(productOverlay);
      openOverlay(cartOverlay);
    });

    $('#checkoutOpen').addEventListener('click', () => {
      if (!cartEntries().length) return;

      renderCheckoutSummary();
      const form = $('#checkoutForm');
      form.reset();
      $('#formError').hidden = true;
      $('#checkoutFormView').hidden = false;
      $('#checkoutSuccess').hidden = true;

      closeOverlay(cartOverlay);
      openOverlay(checkoutOverlay);

      window.setTimeout(() => {
        const firstInput = form.querySelector('input[name="name"]');
        if (firstInput) firstInput.focus({ preventScroll: true });
      }, 80);
    });

    $('#checkoutForm').addEventListener('input', () => {
      $('#formError').hidden = true;
    });

    $('#checkoutForm').addEventListener('submit', (event) => {
      event.preventDefault();

      const form = event.currentTarget;
      const nameInput = form.querySelector('[name="name"]');
      const phoneInput = form.querySelector('[name="phone"]');
      const addressInput = form.querySelector('[name="address"]');
      const noteInput = form.querySelector('[name="note"]');
      const errorEl = $('#formError');

      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const address = addressInput.value.trim();
      const note = noteInput.value.trim();

      if (!name || !phone || !address) {
        errorEl.hidden = false;
        const missing = !name ? nameInput : !phone ? phoneInput : addressInput;
        missing.focus();
        return;
      }

      errorEl.hidden = true;

      const now = new Date();
      const pad = (number) => String(number).padStart(2, '0');
      const orderNo = `BR${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
        now.getDate()
      )}-${Math.floor(1000 + Math.random() * 9000)}`;
      const items = cartEntries();
      const separator = '------------------------------';

      const lines = [
        `订单号：${orderNo}`,
        `日期：${now.toLocaleString('zh-CN', { hour12: false })}`,
        separator,
        ...items.map(
          ({ product, qty }) =>
            `${product.name} × ${qty}　${formatPrice(product.price * qty)}`
        ),
        separator,
        `合计：${formatPrice(cartSubtotal())}`,
        `收货人：${name}`,
        `手机号：${phone}`,
        `地址：${address}`,
      ];

      if (note) lines.push(`备注：${note}`);
      lines.push('', `微信：${CONFIG.wechat}`);

      $('#orderText').textContent = lines.join('\n');
      $('#checkoutFormView').hidden = true;
      $('#checkoutSuccess').hidden = false;

      window.setTimeout(() => {
        const copyButton = $('#copyOrder');
        if (copyButton) copyButton.focus({ preventScroll: true });
      }, 30);
    });

    $('#copyOrder').addEventListener('click', async () => {
      const ok = await copyText($('#orderText').textContent);
      showToast(ok ? '订单信息已复制' : '复制失败，请长按选择文字手动复制');
    });

    $('#finishOrder').addEventListener('click', () => {
      cart = {};
      saveCart();
      renderCart();
      closeOverlay(checkoutOverlay);

      const products = $('#new');
      if (products) {
        window.setTimeout(() => {
          products.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
        }, 60);
      }
    });
  }

  function setupHeader() {
    const header = $('.site-header');
    const darkSection = $('.hero--cinema');
    const themeColor = $('meta[name="theme-color"]');
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      let darkActive = false;
      if (darkSection) {
        const rect = darkSection.getBoundingClientRect();
        const edge = header.offsetHeight;
        darkActive = rect.top < edge && rect.bottom > edge;
      }
      header.classList.toggle('is-hero-dark', darkActive);
      if (themeColor) {
        themeColor.setAttribute('content', darkActive ? '#05070a' : '#ffffff');
      }
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ----------------------------------------------------------------------
     8.5 按钮光环：悬停 / 聚焦时光环渐显，按下时向外扩散
     ---------------------------------------------------------------------- */

  function setupButtonHalos() {
    const selector = [
      '.button',
      '.install-button',
      '.cart-button',
      '.menu-button',
      '.brand-film-toggle',
      '.modal-close',
      '.product-quick',
      '.text-button',
      '.contact-copy',
      '.cart-remove',
      '.qty button',
    ].join(',');
    const timers = new WeakMap();

    const trigger = (target) => {
      if (!target || target.disabled) return;
      target.classList.remove('is-haloing');
      // 连续点击时重新触发动画。
      void target.offsetWidth;
      target.classList.add('is-haloing');
      window.clearTimeout(timers.get(target));
      timers.set(
        target,
        window.setTimeout(() => target.classList.remove('is-haloing'), 780)
      );
    };

    const findTarget = (event) => {
      if (!(event.target instanceof Element)) return null;
      return event.target.closest(selector);
    };

    document.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      trigger(findTarget(event));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      trigger(findTarget(event));
    });

    // 兜底：屏幕阅读器或脚本触发的 click 没有 pointerdown。
    document.addEventListener('click', (event) => {
      const target = findTarget(event);
      if (target && !target.classList.contains('is-haloing')) trigger(target);
    });
  }

  /* ----------------------------------------------------------------------
     9. 安装 App / 离线缓存
     ---------------------------------------------------------------------- */

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      window.navigator.standalone === true
    );
  }

  function hideInstallButtons() {
    $$('[data-install]').forEach((button) => {
      button.hidden = true;
    });
  }

  function handleInstallRequest() {
    closeMobileMenu();

    if (isStandalone()) {
      showToast('你已经在 App 里了');
      return;
    }

    openOverlay(installOverlay);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(window.location.protocol)) return;

    const register = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        /* 浏览器不支持、没有 HTTPS 或缓存失败时，网站仍然可以正常浏览 */
      });
    };

    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  function setupInstall() {
    if (isStandalone()) hideInstallButtons();

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      if (installNative) installNative.hidden = false;
    });

    if (installNativeButton) {
      installNativeButton.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;

        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;

        try {
          promptEvent.prompt();
          const choice = await promptEvent.userChoice;
          if (choice && choice.outcome === 'accepted') {
            hideInstallButtons();
            closeOverlay(installOverlay);
          } else if (installNative) {
            installNative.hidden = true;
          }
        } catch (error) {
          if (installNative) installNative.hidden = true;
        }
      });
    }

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (installNative) installNative.hidden = true;
      hideInstallButtons();
      if (installOverlay && !installOverlay.hidden) closeOverlay(installOverlay);
      showToast('安装完成，可以从桌面或主屏幕打开 BORINIER 了');
    });

    registerServiceWorker();
  }

  /* ----------------------------------------------------------------------
     10. 初始化
     ---------------------------------------------------------------------- */

  function init() {
    // 同步微信号 / 邮箱 / 年份
    $$('[data-wechat]').forEach((element) => {
      element.textContent = CONFIG.wechat;
    });
    $$('[data-email]').forEach((element) => {
      element.textContent = CONFIG.email;
    });
    $$('a[href^="mailto:"]').forEach((link) => {
      link.href = `mailto:${CONFIG.email}`;
    });

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // 初始 aria 状态
    $$('.filter').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
    });

    renderProducts();
    renderCart();
    setupReveals();
    setupIntro();
    setupImageRetries();
    setupMenu();
    setupOverlayBehavior();
    setupClicks();
    setupCart();
    setupHeader();
    setupButtonHalos();
    setupInstall();
  }

  init();
})();
