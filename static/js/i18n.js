(() => {
  'use strict';

  const STORAGE_KEY = 'denji_site_lang';

  const EN_TEXT = {
    'nav.about': 'About',
    'nav.news': 'News',
    'nav.publications': 'Papers',
    'nav.notes': 'Notes',
    'nav.honors': 'Honors',
    'nav.friends': 'Friends',
    'hero.motto': "Well, let's eat first.",
    'social.zhihu': 'Zhihu',
    'affil.wechat': 'WeChat',
    'affil.search': 'WeChat Search',
    'affil.swjtu': 'SWJTU',
    'affil.jd': 'JD.com',
    'affil.icity': 'JD iCity',
    'heading.figures': 'Figures',
    'figures.series': 'Everyday',
    'figures.note': 'Black tee, screenless band, and Samba OG — three everyday moods.',
    'figure.1.title': 'Coffee First',
    'figure.1.mood': 'Morning',
    'figure.2.title': 'Systems',
    'figure.2.mood': 'Late Night',
    'figure.3.title': 'Dinner First',
    'figure.3.mood': 'Golden Hour',
    'heading.news': 'News',
    'heading.experience': 'Experience',
    'heading.publications': 'Papers',
    'heading.notes': 'Notes',
    'heading.honors': 'Honors',
    'heading.friends': 'Friends',
    'exp.1.period': '2026.06 – Present',
    'exp.1.org': 'Tencent WeChat (WXG) · WeChat Search',
    'exp.1.role': 'Backend Engineer',
    'exp.1.desc': 'Working on WeChat Search backend and retrieval pipelines, focusing on Agentic Search, Agent Harness, Generative Retrieval (GR), and AI Infra.',
    'exp.2.org': 'CnosDB (Nuosi Tech)',
    'exp.2.role': 'Database Kernel Intern',
    'exp.3.org': 'JD Technology · JD Intelligent Cities Research',
    'exp.3.role': 'Research & Engineering Intern',
    'exp.3.desc': 'Worked on the urban spatio-temporal data engine JUST and large-scale trajectory indexing, contributing to the IEEE ICDE 2024 paper TMan.',
    'exp.4.org': 'Southwest Jiaotong University',
    'exp.4.role': 'B.S. (Honors) & M.S. in Computer Science',
    'note.1': 'Tiny-LLM Week 1: Building an LLM from Scratch (Day 1)',
    'note.2': 'Mini-LSM: Building an LSM-Tree from 0 to 100',
    'note.3': 'Notes on B+Tree & LSM-Tree: A Survey',
    'note.4': 'Paxos vs. Raft: Reading Notes on Distributed Consensus',
    'note.5': 'Multi-Paxos Fundamentals',
    'note.6': 'Common Optimizations of the Raft Algorithm',
    'honor.1.name': 'ICPC Sichuan Provincial Collegiate Programming Contest',
    'honor.1.award': 'Gold',
    'honor.2.name': 'ICPC Asia Regional Contest (Hangzhou Site)',
    'honor.2.award': 'Bronze',
    'honor.3.name': 'CCPC China Collegiate Programming Contest (Chongqing Site)',
    'honor.3.award': 'Bronze (Unofficial)',
    'honor.4.name': 'CCPC China Collegiate Programming Contest (Mianyang Site)',
    'honor.4.award': 'Bronze',
    'honor.5.name': 'China Undergraduate Mathematical Contest in Modeling',
    'honor.5.award': '2nd Prize',
    'honor.6.name': 'China College Students Service Outsourcing Innovation Competition',
    'honor.6.award': 'National 2nd Prize',
    'honor.7.name': 'China National Industrial Design Competition (Sichuan Division)',
    'honor.7.award': 'Provincial 1st Prize',
    'honor.8.name': 'SWJTU First-Class Graduate Admission Scholarship',
    'honor.8.award': 'Top 1%',
    'honor.9.name': 'SWJTU Outstanding Undergraduate Thesis',
    'honor.9.award': 'Top 1%',
    'friends.huajunHe.name': 'Huajun He',
    'friends.huajunHe.affiliation': 'Distinguished Associate Research\u00a0Fellow at Southwest Jiaotong University',
    'friends.huajunHe.bio': 'Huajun studies distributed spatiotemporal data management, vector indexing, and memory systems for AI\u00a0agents. He mentored me on the TMan project and later gave me invaluable guidance on CoST.',
    'friends.zhengLi.name': 'Zheng Li',
    'friends.zhengLi.affiliation': 'PhD student in computer\u00a0science at Chongqing University',
    'friends.zhengLi.bio': 'Zheng works on spatiotemporal data management and GPU-accelerated lossless compression of floating-point data. I’m especially grateful for his help when working on CoST.',
    'dialog.title': 'WeChat',
  };

  // Trusted static author-owned English fragments matching index.html structure.
  const EN_HTML = {
    'bio.p1':
      'Backend and search engineer at <a href="https://weixin.qq.com/" target="_blank" rel="noopener noreferrer">Tencent WeChat Group (WXG)</a>, working on WeChat Search infrastructure and retrieval pipelines. Currently focused on <strong>Agentic Search</strong> and <strong>Agent Harness</strong>.',
    'bio.p2':
      'As search shifts from single-turn retrieval toward multi-step reasoning and tool orchestration, latency, reliability, and evaluation under high-concurrency traffic become central challenges. Beyond base model capabilities, I focus on the engineering systems behind them, including context management, tool interfaces, evaluation pipelines, and co-designing Generative Retrieval (GR) with AI Infra so agent systems run reliably at scale.',
    'bio.p3':
      'Previously, I completed my B.S. (Honors Program in Computer Science) and M.S. at <a href="https://www.swjtu.edu.cn/" target="_blank" rel="noopener noreferrer">Southwest Jiaotong University</a>, advised by <a href="https://urban-computing.com/yuzheng" target="_blank" rel="noopener noreferrer">Prof. Yu Zheng</a>, and interned at <a href="https://icity.jd.com/" target="_blank" rel="noopener noreferrer">JD Intelligent Cities Research</a>, researching large-scale spatio-temporal data management and trajectory compression. I also work on AI agent projects under the guidance of <a href="https://huajunge.github.io/academicpages/" target="_blank" rel="noopener noreferrer">Huajun He</a> at Southwest Jiaotong University.',
    'news.1':
      'Graduated with M.S. from SWJTU and joined <strong>Tencent WeChat Group (WXG) · WeChat Search</strong>, focusing on Agentic Search, GR, and AI Infra.',
    'news.2':
      'First-author paper <strong>CoST</strong> published at <strong>IEEE WoWMoM 2026</strong> (CCF-C).',
    'news.3':
      'Co-authored paper <strong>TMan</strong> published at <strong>IEEE ICDE 2024</strong> (CCF-A).',
    'exp.2.desc':
      'Contributed in Rust to the open-source distributed time-series database <a href="https://github.com/cnosdb/cnosdb/commits?author=liikeuforever" target="_blank" rel="noopener noreferrer">CnosDB</a>, working on TSM storage format, cross-node error serialization, PostgreSQL FDW, and Telegraf integration.',
    'exp.4.desc':
      'B.S. in Computer Science Honors Program (Rank 2/20) and M.S. (GPA 92/100), advised by <a href="https://urban-computing.com/yuzheng" target="_blank" rel="noopener noreferrer">Prof. Yu Zheng</a>.',
    'honors.cpcfinder':
      'Full ICPC / CCPC contest records are archived on <a href="https://cpcfinder.com/student/9a19c8df-f5be-49ed-a1fe-7d39a9db09d5" target="_blank" rel="noopener noreferrer">CPC Finder</a>.',
  };

  const EN_TOAST = {
    email: 'Copied email: xuzihang829@outlook.com',
    cost: 'Copied CoST BibTeX',
    tman: 'Copied TMan BibTeX',
  };

  function getInitialLang() {
    try {
      const param = new URLSearchParams(window.location.search).get('lang');
      if (param === 'en' || param === 'zh') return param;
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {
      // Ignore storage or URL errors in restricted environments.
    }
    return 'zh';
  }

  function initI18n() {
    const toggle = document.querySelector('[data-lang-toggle]');
    if (!toggle) return;

    const textNodes = [...document.querySelectorAll('[data-i18n]')];
    const htmlNodes = [...document.querySelectorAll('[data-i18n-html]')];
    const toastNodes = [...document.querySelectorAll('[data-i18n-toast]')];
    const closeBtn = document.querySelector('[data-dialog-close]');
    const zhCloseLabel = closeBtn?.getAttribute('aria-label') || '关闭弹窗';

    const zhText = new Map(textNodes.map(el => [el, el.textContent]));
    const zhHtml = new Map(htmlNodes.map(el => [el, el.innerHTML]));
    const zhToast = new Map(toastNodes.map(el => [el, el.dataset.toastMessage || '']));

    let current = 'zh';

    function syncUrl(lang) {
      try {
        const url = new URL(window.location.href);
        if (lang === 'en') url.searchParams.set('lang', 'en');
        else url.searchParams.delete('lang');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      } catch {
        // Ignore history restrictions under file:// or sandboxed frames.
      }
    }

    function apply(lang, persist) {
      current = lang === 'en' ? 'en' : 'zh';
      document.documentElement.lang = current === 'en' ? 'en' : 'zh-CN';
      document.title = 'Zihang Xu | 徐梓航';

      textNodes.forEach(el => {
        const key = el.dataset.i18n;
        el.textContent = current === 'en' && key in EN_TEXT ? EN_TEXT[key] : zhText.get(el);
      });

      htmlNodes.forEach(el => {
        const key = el.dataset.i18nHtml;
        el.innerHTML = current === 'en' && key in EN_HTML ? EN_HTML[key] : zhHtml.get(el);
      });

      toastNodes.forEach(el => {
        const key = el.dataset.i18nToast;
        el.dataset.toastMessage = current === 'en' && key in EN_TOAST ? EN_TOAST[key] : zhToast.get(el);
      });

      if (closeBtn) {
        closeBtn.setAttribute('aria-label', current === 'en' ? 'Close dialog' : zhCloseLabel);
      }

      toggle.querySelectorAll('[data-lang-opt]').forEach(opt => {
        opt.classList.toggle('is-current', opt.dataset.langOpt === current);
      });
      toggle.setAttribute('aria-label', current === 'en' ? '切换为中文' : 'Switch to English');

      if (persist) {
        try { window.localStorage.setItem(STORAGE_KEY, current); } catch {}
        syncUrl(current);
      }

      window.dispatchEvent(new CustomEvent('denji:langchange', { detail: { lang: current } }));
    }

    toggle.addEventListener('click', () => apply(current === 'zh' ? 'en' : 'zh', true));

    const initial = getInitialLang();
    if (initial === 'en') apply('en', false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initI18n, { once: true });
  } else {
    initI18n();
  }
})();
