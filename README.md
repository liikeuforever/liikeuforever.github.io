# Zihang Xu's Personal Homepage

Personal homepage for **Zihang Xu (徐梓航 / DenjiXu)** — live at [blog.denji.top](https://blog.denji.top/) / [liikeuforever.github.io](https://liikeuforever.github.io/).

## Highlights

- **Visual System**: Pure White (`#FFFFFF`) + WeChat Green (`#07C160` / `#06753B` WCAG AA).
- **Typography**: Self-hosted subsetted Latin webfonts (`Newsreader` 4 KB display name + `Inter` numerals/Latin via `unicode-range`) paired with `PingFang SC` for Chinese.
- **Zero Build Step**: Pure static HTML, CSS, local assets, native `<dialog>` WeChat QR modal (lazy-loaded), Open Graph share card, and vanilla ES6+ JavaScript.

## Structure

```text
.
├── .github/workflows/static.yml  # GitHub Pages deployment
├── index.html                    # Minimalist single-page markup
└── static/
    ├── assets/
    │   ├── favicon.svg           # Vector monogram favicon
    │   ├── og-card.png           # Open Graph social preview card (1200x630)
    │   ├── wechat-qr.jpg         # Lazy-loaded WeChat QR code
    │   └── logos/                # Institution & social icons
    ├── css/
    │   ├── base.css              # Font-face, tokens, floating nav, footer
    │   └── pages.css             # Hero, logo ribbon, news, papers, notes, honors, dialog
    ├── fonts/
    │   ├── inter-latin.woff2     # Self-hosted Inter (Latin + numerals)
    │   └── newsreader-zihang.woff2 # Subsetted Newsreader (4 KB, display name)
    └── js/
        ├── app.js                # ScrollSpy, native QR dialog, BibTeX drawer & copy
        └── i18n.js               # Bilingual ZH/EN switcher (?lang=en & localStorage)
```
