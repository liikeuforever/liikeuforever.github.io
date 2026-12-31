(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'denji_site_theme';

  function initTheme() {
    const toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) return;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');

    function currentTheme() {
      return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    }

    function updateLabel() {
      const dark = currentTheme() === 'dark';
      const isEn = document.documentElement.lang === 'en';
      const label = isEn
        ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
        : (dark ? '切换浅色模式' : '切换深色模式');
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
      toggle.setAttribute('aria-pressed', String(dark));
    }

    function applyTheme(theme, persist) {
      const dark = theme === 'dark';
      if (dark) document.documentElement.dataset.theme = 'dark';
      else delete document.documentElement.dataset.theme;
      metaTheme?.setAttribute('content', dark ? '#0E1011' : '#FBFBFA');
      if (persist) {
        try { window.localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light'); } catch {}
      }
      updateLabel();
    }

    toggle.addEventListener('click', () => {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });

    media?.addEventListener?.('change', event => {
      try {
        if (window.localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {}
      applyTheme(event.matches ? 'dark' : 'light', false);
    });

    window.addEventListener('denji:langchange', updateLabel);
    updateLabel();
  }

  function initNavigation() {
    const header = document.querySelector('[data-header]');
    const brand = header?.querySelector('[data-nav-brand]');
    const heroTitle = document.querySelector('.hero-title-row');
    const nav = header?.querySelector('.page-nav');
    const indicator = nav?.querySelector('[data-nav-indicator]');
    const links = [...document.querySelectorAll('[data-nav-link]')];
    const ids = new Set(links.map(link => link.dataset.navLink));
    const sections = [...document.querySelectorAll('[data-spy-section]')]
      .filter(section => ids.has(section.id) && section.dataset.spySection === section.id);

    let activeId;
    let pending = false;
    let lockTimer;

    function updateBrandLabel() {
      if (!brand) return;
      brand.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Back to top' : '回到顶部');
    }

    function moveIndicator(link) {
      if (!indicator || !link || !link.offsetWidth) return;
      indicator.style.width = link.offsetWidth + 'px';
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
      indicator.style.opacity = '1';
    }

    function syncIndicator() {
      const active = links.find(link => link.dataset.navLink === activeId) || links[0];
      moveIndicator(active);
    }

    function activate(id) {
      if (id === activeId) return;
      activeId = id;
      let activeLink = null;
      links.forEach(link => {
        const active = link.dataset.navLink === id;
        link.classList.toggle('is-active', active);
        if (active) {
          activeLink = link;
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
      moveIndicator(activeLink);
    }

    function headerOffset() {
      const offset = (header?.offsetHeight || 0) + 20;
      document.documentElement.style.setProperty('--nav-offset', offset + 'px');
      return offset;
    }

    function unlockScrollSpy() {
      if (lockTimer == null) return;
      clearTimeout(lockTimer);
      lockTimer = null;
      scheduleSync();
    }

    function syncScroll() {
      pending = false;
      header?.classList.toggle('is-scrolled', window.scrollY > 12);
      if (header && heroTitle) {
        const passedHero = heroTitle.getBoundingClientRect().bottom < (header.offsetHeight || 56);
        header.classList.toggle('is-past-hero', passedHero);
      }
      if (lockTimer != null || !sections.length) return;

      const offset = headerOffset();
      const atBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        const target = sections.find(section => '#' + section.id === window.location.hash);
        const visible = target && target.getBoundingClientRect().top >= offset - 1;
        activate(visible ? target.id : sections[sections.length - 1].id);
        return;
      }

      const threshold = offset + 24;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > threshold) break;
        current = section;
      }
      activate(current.id);
    }

    function scheduleSync() {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(syncScroll);
    }

    function selectAnchor(id) {
      activate(id);
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlockScrollSpy, 650);
    }

    links.forEach(link => {
      const target = sections.find(section => section.id === link.dataset.navLink);
      if (!target) return;
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button > 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        selectAnchor(target.id);

        const hash = '#' + target.id;
        if (window.location.hash !== hash) {
          try {
            window.history.pushState(window.history.state, '', hash);
          } catch {
            window.location.hash = hash;
          }
        }
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const top = window.scrollY + target.getBoundingClientRect().top - headerOffset();
        window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });

    brand?.addEventListener('click', event => {
      if (event.defaultPrevented || event.button > 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectAnchor(sections[0]?.id || 'about');
      try {
        window.history.pushState(window.history.state, '', '#about');
      } catch {
        window.location.hash = '#about';
      }
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    function syncHash() {
      const id = window.location.hash.slice(1);
      if (sections.some(section => section.id === id)) selectAnchor(id);
    }

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('scrollend', unlockScrollSpy, { passive: true });
    window.addEventListener('resize', () => {
      scheduleSync();
      syncIndicator();
    });
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('denji:langchange', () => {
      updateBrandLabel();
      window.requestAnimationFrame(syncIndicator);
    });
    document.fonts?.ready.then(() => {
      syncIndicator();
      window.requestAnimationFrame(() => nav?.classList.add('is-ready'));
    });

    updateBrandLabel();
    syncHash();
    syncScroll();
    syncIndicator();
    window.requestAnimationFrame(() => nav?.classList.add('is-ready'));
  }

  function initDrawers() {
    const toggles = Array.from(document.querySelectorAll('[data-bibtex-toggle]'));
    const drawers = document.querySelectorAll('[data-bibtex-drawer]');

    function setDrawer(drawer, open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      drawer.inert = !open;
      toggles.forEach(toggle => {
        if (toggle.dataset.bibtexToggle !== drawer.id) return;
        toggle.setAttribute('aria-expanded', String(open));
      });
    }

    drawers.forEach(drawer => setDrawer(drawer, drawer.classList.contains('is-open')));
    toggles.forEach(toggle => {
      const drawer = document.getElementById(toggle.dataset.bibtexToggle);
      if (drawer?.hasAttribute('data-bibtex-drawer')) {
        toggle.setAttribute('aria-controls', drawer.id);
        toggle.addEventListener('click', () => setDrawer(drawer, !drawer.classList.contains('is-open')));
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      drawers.forEach(drawer => {
        if (!drawer.classList.contains('is-open')) return;
        if (drawer.contains(document.activeElement)) {
          const toggle = toggles.find(button => button.dataset.bibtexToggle === drawer.id);
          toggle?.focus({ preventScroll: true });
        }
        setDrawer(drawer, false);
      });
    });
  }

  function initDialogs() {
    const lastTrigger = new WeakMap();

    document.querySelectorAll('[data-dialog]').forEach(dialog => {
      function restoreFocus() {
        if (dialog.hasAttribute('open')) return;
        const trigger = lastTrigger.get(dialog);
        lastTrigger.delete(dialog);
        trigger?.focus({ preventScroll: true });
      }

      function close() {
        if (typeof dialog.close === 'function') dialog.close();
        else {
          dialog.removeAttribute('open');
          restoreFocus();
        }
      }

      dialog.addEventListener('close', restoreFocus);
      dialog.querySelectorAll('[data-dialog-close]').forEach(btn => btn.addEventListener('click', close));
      dialog.addEventListener('click', event => {
        if (event.target === dialog) close();
      });
      if (typeof dialog.showModal !== 'function') {
        dialog.setAttribute('role', 'dialog');
        document.addEventListener('keydown', event => {
          if (event.key === 'Escape' && dialog.hasAttribute('open')) close();
        });
      }
    });

    document.querySelectorAll('[data-dialog-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dialog = document.getElementById(btn.dataset.dialogOpen);
        if (!dialog?.hasAttribute('data-dialog') || dialog.hasAttribute('open')) return;
        dialog.querySelectorAll('img[data-lazy-src]').forEach(img => {
          if (!img.getAttribute('src')) img.src = img.dataset.lazySrc;
        });
        lastTrigger.set(dialog, btn);
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else {
          dialog.setAttribute('open', '');
          dialog.querySelector('[data-dialog-close]')?.focus({ preventScroll: true });
        }
      });
    });
  }

  async function copyText(text) {
    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback for browsers denying async clipboard access.
    }
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(field);
    try {
      field.select();
      return document.execCommand('copy');
    } finally {
      field.remove();
      previous?.focus({ preventScroll: true });
    }
  }

  function createNotifier() {
    const toast = document.querySelector('[data-toast]');
    let toastTimer;
    let toastFrame;
    let hideTimer;
    toast?.setAttribute('role', 'status');
    toast?.setAttribute('aria-live', 'polite');

    function finishHide() {
      clearTimeout(hideTimer);
      if (toast && !toast.classList.contains('is-visible')) {
        toast.hidden = true;
      }
    }

    toast?.addEventListener('transitionend', event => {
      if (event.propertyName === 'opacity') finishHide();
    });

    return function notify(message) {
      if (!toast) return;
      clearTimeout(toastTimer);
      clearTimeout(hideTimer);
      window.cancelAnimationFrame(toastFrame);
      toast.textContent = message;
      if (toast.hidden) {
        toast.hidden = false;
        toastFrame = window.requestAnimationFrame(() => {
          toastFrame = window.requestAnimationFrame(() => toast.classList.add('is-visible'));
        });
      } else {
        toast.classList.add('is-visible');
      }
      toastTimer = setTimeout(() => {
        window.cancelAnimationFrame(toastFrame);
        toast.classList.remove('is-visible');
        hideTimer = setTimeout(finishHide, 280);
      }, 2400);
    };
  }

  function initCopy(notify) {
    const feedback = new WeakMap();

    function showCopied(button) {
      const label = button.querySelector('[data-copy-label]') || button;
      const state = feedback.get(button) || { original: label.textContent };
      clearTimeout(state.timer);
      button.classList.add('is-copied');
      label.textContent = button.dataset.copiedText || 'Copied';
      state.timer = setTimeout(() => {
        label.textContent = state.original;
        button.classList.remove('is-copied');
        feedback.delete(button);
      }, 1800);
      feedback.set(button, state);
      notify(button.dataset.toastMessage || '已复制到剪贴板');
    }

    document.querySelectorAll('[data-copy-text], [data-copy-target]').forEach(button => {
      button.addEventListener('click', async () => {
        const text = button.dataset.copyText ??
          document.getElementById(button.dataset.copyTarget)?.textContent.trim();
        const copied = text != null && await copyText(text).catch(() => false);
        if (copied) showCopied(button);
        else notify(button.dataset.copyText ? `请手动复制：${button.dataset.copyText}` : '复制失败，请手动复制');
      });
    });
  }

  function initMottoEasterEgg(notify) {
    const trigger = document.querySelector('[data-motto-trigger]');
    if (!trigger) return;

    const MEALS_ZH = [
      '隆江猪脚饭（加个卤蛋）',
      '深井烧鹅双拼饭',
      '潮汕牛肉火锅',
      '干炒牛河配冻柠茶',
      '重庆小面（加煎蛋）',
      '成都冒菜，微辣多加藕片',
      '乐山钵钵鸡',
      '皮蛋瘦肉粥 + 鸡蛋肠粉',
      '腊味双拼煲仔饭',
      '顺德桑拿鸡',
      '鲜虾云吞面 + 白灼菜心',
      '海南鸡饭配鸡油饭',
      '番茄鸡蛋面加个荷包蛋',
      '油泼扯面配冰峰',
      '酸菜鱼配两碗大米饭',
      '贵州酸汤牛肉火锅',
      '碳火烤肉，肉配碳水最解压',
      '铁板黑椒牛柳盖饭',
    ];

    const MEALS_EN = [
      'Cantonese Roast Goose Rice',
      'Crispy Pork Knuckle Rice',
      'Chaoshan Beef Hotpot',
      'Beef Chow Fun & Iced Lemon Tea',
      'Chongqing Spicy Noodles',
      'Chengdu Maocai',
      'Leshan Bobo Chicken',
      'Congee & Steamed Rice Noodle Roll',
      'Claypot Rice with Cured Sausage',
      'Shunde Steamed Chicken',
      'Shrimp Wonton Noodle Soup',
      'Hainanese Chicken Rice',
      'Tomato & Egg Noodles',
      'Biangbiang Chili Oil Noodles',
      'Sichuan Pickled Fish with Rice',
      'Guizhou Sour Soup Beef Hotpot',
    ];

    const bags = { zh: [], en: [] };
    let lastPicked = '';

    function nextMeal(lang) {
      const source = lang === 'en' ? MEALS_EN : MEALS_ZH;
      let bag = bags[lang];
      if (!bag.length) {
        bag = [...source];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        if (bag[bag.length - 1] === lastPicked && bag.length > 1) {
          [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
        }
        bags[lang] = bag;
      }
      const dish = bag.pop();
      lastPicked = dish;
      return dish;
    }

    function mealPrefix(lang) {
      const hour = new Date().getHours();
      if (lang === 'en') {
        if (hour >= 22 || hour < 5) return 'Late-night pick: ';
        if (hour < 10) return 'Breakfast pick: ';
        if (hour < 14) return 'Lunch pick: ';
        if (hour < 17) return 'Afternoon pick: ';
        return 'Dinner pick: ';
      }
      if (hour >= 22 || hour < 5) return '宵夜吃：';
      if (hour < 10) return '早饭吃：';
      if (hour < 14) return '午饭吃：';
      if (hour < 17) return '加餐吃：';
      return '晚饭吃：';
    }

    function syncMottoTitle() {
      const en = document.documentElement.lang === 'en';
      trigger.setAttribute('title', en ? 'Click to pick your next meal' : '点一下，随机决定下顿吃什么');
    }

    trigger.addEventListener('click', () => {
      const lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
      notify(mealPrefix(lang) + nextMeal(lang));
    });

    window.addEventListener('denji:langchange', syncMottoTitle);
    syncMottoTitle();
  }

  function initFigureGallery() {
    const dialog = document.querySelector('[data-figure-dialog]');
    if (!dialog) return;

    const FIGURES = [
      {
        index: '01',
        src: 'static/assets/figures/01-coffee.webp',
        zh: { title: '冰美式', caption: '事已至此，先喝口冰美式。', alt: '01 · 冰美式 3D 手办' },
        en: { title: 'Coffee First', caption: 'Iced Americano before anything else.', alt: '01 · Coffee First 3D figurine' },
      },
      {
        index: '02',
        src: 'static/assets/figures/02-coding.webp',
        zh: { title: '写代码', caption: '搜索链路、AI Infra 与安静写代码。', alt: '02 · 写代码 3D 手办' },
        en: { title: 'Systems', caption: 'Agentic search, AI infra, and quiet debugging.', alt: '02 · Systems 3D figurine' },
      },
      {
        index: '03',
        src: 'static/assets/figures/03-noodles.webp',
        zh: { title: '先吃饭吧', caption: '事已至此，先吃饭吧。', alt: '03 · 先吃饭吧 3D 手办' },
        en: { title: 'Dinner First', caption: "Well, let's eat first.", alt: '03 · Dinner First 3D figurine' },
      },
    ];

    const imgEl = dialog.querySelector('[data-figure-img]');
    const indexEl = dialog.querySelector('[data-figure-index]');
    const titleEl = dialog.querySelector('[data-figure-title]');
    const captionEl = dialog.querySelector('[data-figure-caption]');
    const countEl = dialog.querySelector('[data-figure-count]');
    const prevBtn = dialog.querySelector('[data-figure-prev]');
    const nextBtn = dialog.querySelector('[data-figure-next]');
    const closeBtn = dialog.querySelector('[data-figure-close]');
    const heroTrigger = document.querySelector('.hero-figure-btn');
    const spread = document.querySelector('[data-figure-spread]');
    const tiles = [...document.querySelectorAll('[data-figure-tile]')];
    const refs = [...document.querySelectorAll('[data-figure-ref]')];

    function setHoverFocus(idx) {
      if (!spread) return;
      const active = idx != null;
      spread.classList.toggle('has-focus', active);
      tiles.forEach(tile => tile.classList.toggle('is-linked', active && Number(tile.dataset.figureTile) === idx));
      refs.forEach(ref => ref.classList.toggle('is-linked', active && Number(ref.dataset.figureRef) === idx));
    }

    tiles.forEach(tile => {
      const idx = Number(tile.dataset.figureTile);
      tile.addEventListener('pointerenter', () => setHoverFocus(idx));
      tile.addEventListener('pointerleave', () => setHoverFocus(null));
      tile.addEventListener('focus', () => setHoverFocus(idx));
      tile.addEventListener('blur', () => setHoverFocus(null));
    });

    refs.forEach(ref => {
      const idx = Number(ref.dataset.figureRef);
      ref.addEventListener('pointerenter', () => setHoverFocus(idx));
      ref.addEventListener('pointerleave', () => setHoverFocus(null));
      ref.addEventListener('focus', () => setHoverFocus(idx));
      ref.addEventListener('blur', () => setHoverFocus(null));
    });

    let current = 0;
    let lastTrigger = null;

    function isEn() {
      return document.documentElement.lang === 'en';
    }

    function syncLabels() {
      const en = isEn();
      if (heroTrigger) {
        const label = en ? 'View figure series' : '查看手办图鉴';
        heroTrigger.setAttribute('aria-label', label);
        heroTrigger.setAttribute('title', label);
      }
      closeBtn?.setAttribute('aria-label', en ? 'Close gallery' : '关闭图鉴');
      prevBtn?.setAttribute('aria-label', en ? 'Previous figure' : '上一张');
      nextBtn?.setAttribute('aria-label', en ? 'Next figure' : '下一张');
      render();
    }

    function render() {
      const item = FIGURES[current];
      const text = isEn() ? item.en : item.zh;
      if (imgEl) {
        imgEl.src = item.src;
        imgEl.alt = text.alt;
      }
      if (indexEl) indexEl.textContent = item.index;
      if (titleEl) titleEl.textContent = text.title;
      if (captionEl) captionEl.textContent = text.caption;
      if (countEl) countEl.textContent = `${current + 1} / ${FIGURES.length}`;
    }

    function step(delta) {
      current = (current + delta + FIGURES.length) % FIGURES.length;
      render();
    }

    function restoreFocus() {
      if (dialog.hasAttribute('open')) return;
      const trigger = lastTrigger;
      lastTrigger = null;
      trigger?.focus({ preventScroll: true });
    }

    function close() {
      if (typeof dialog.close === 'function') dialog.close();
      else {
        dialog.removeAttribute('open');
        restoreFocus();
      }
    }

    function open(idx, trigger) {
      current = Number.isInteger(idx) && idx >= 0 && idx < FIGURES.length ? idx : 0;
      render();
      lastTrigger = trigger || null;
      if (typeof dialog.showModal === 'function') {
        if (!dialog.hasAttribute('open')) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
        closeBtn?.focus({ preventScroll: true });
      }
    }

    document.querySelectorAll('[data-figure-open]').forEach(btn => {
      btn.addEventListener('click', () => open(Number(btn.dataset.figureOpen), btn));
    });

    const stageEl = dialog.querySelector('.figure-dialog-stage');
    let touchStartX = null;
    let touchStartY = null;

    stageEl?.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) {
        touchStartX = null;
        return;
      }
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    stageEl?.addEventListener('touchend', event => {
      if (touchStartX == null || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        step(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    prevBtn?.addEventListener('click', () => step(-1));
    nextBtn?.addEventListener('click', () => step(1));
    closeBtn?.addEventListener('click', close);
    dialog.addEventListener('close', restoreFocus);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) close();
    });

    document.addEventListener('keydown', event => {
      if (!dialog.hasAttribute('open')) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else if (event.key === 'Escape' && typeof dialog.showModal !== 'function') {
        close();
      }
    });

    window.addEventListener('denji:langchange', syncLabels);
    syncLabels();
  }

  function init() {
    const notify = createNotifier();
    initTheme();
    initNavigation();
    initDrawers();
    initDialogs();
    initFigureGallery();
    initCopy(notify);
    initMottoEasterEgg(notify);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
