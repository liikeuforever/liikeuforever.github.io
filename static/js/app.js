(() => {
  'use strict';

  function initNavigation() {
    const header = document.querySelector('[data-header]');
    const links = [...document.querySelectorAll('[data-nav-link]')];
    const ids = new Set(links.map(link => link.dataset.navLink));
    const sections = [...document.querySelectorAll('[data-spy-section]')]
      .filter(section => ids.has(section.id) && section.dataset.spySection === section.id);

    let activeId;
    let pending = false;
    let lockTimer;

    function activate(id) {
      if (id === activeId) return;
      activeId = id;
      links.forEach(link => {
        const active = link.dataset.navLink === id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function headerOffset() {
      const offset = (header?.offsetHeight || 0) + 20;
      document.documentElement.style.setProperty('--nav-offset', offset + 'px');
      return offset;
    }

    function syncScroll() {
      pending = false;
      header?.classList.toggle('is-scrolled', window.scrollY > 12);
      if (lockTimer != null || !sections.length) return;

      const offset = headerOffset();
      const atBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (atBottom) {
        // Short sections near the footer can share the same scroll position.
        const target = sections.find(section => '#' + section.id === window.location.hash);
        const visible = target && target.getBoundingClientRect().top >= offset - 1;
        activate(visible ? target.id : sections[sections.length - 1].id);
        return;
      }

      const threshold = offset + 1;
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
      lockTimer = setTimeout(() => {
        lockTimer = null;
        scheduleSync();
      }, 600);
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

    function syncHash() {
      const id = window.location.hash.slice(1);
      if (sections.some(section => section.id === id)) selectAnchor(id);
    }

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync);
    window.addEventListener('hashchange', syncHash);
    syncHash();
    syncScroll();
  }

  function initDrawers() {
    const toggles = Array.from(document.querySelectorAll('[data-bibtex-toggle]'));
    const drawers = document.querySelectorAll('[data-bibtex-drawer]');
    function setDrawer(drawer, open) {
      drawer.hidden = !open;
      toggles.forEach(toggle => {
        if (toggle.dataset.bibtexToggle !== drawer.id) return;
        toggle.setAttribute('aria-expanded', String(open));
      });
    }
    drawers.forEach(drawer => setDrawer(drawer, !drawer.hidden));
    toggles.forEach(toggle => {
      const drawer = document.getElementById(toggle.dataset.bibtexToggle);
      if (drawer?.hasAttribute('data-bibtex-drawer')) {
        toggle.setAttribute('aria-controls', drawer.id);
        toggle.addEventListener('click', () => setDrawer(drawer, drawer.hidden));
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      drawers.forEach(drawer => {
        if (drawer.hidden) return;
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

  function initCopy() {
    const toast = document.querySelector('[data-toast]');
    const feedback = new WeakMap();
    let toastTimer;
    let toastFrame;
    toast?.setAttribute('role', 'status');
    toast?.setAttribute('aria-live', 'polite');

    function notify(message) {
      if (!toast) return;
      clearTimeout(toastTimer);
      if (toast.hidden) {
        toast.hidden = false;
        toastFrame = window.requestAnimationFrame(() => {
          toastFrame = window.requestAnimationFrame(() => toast.classList.add('is-visible'));
        });
      }
      toast.textContent = message;
      toastTimer = setTimeout(() => {
        window.cancelAnimationFrame(toastFrame);
        toast.classList.remove('is-visible');
        toast.hidden = true;
      }, 2200);
    }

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

  function init() {
    initNavigation();
    initDrawers();
    initDialogs();
    initCopy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
