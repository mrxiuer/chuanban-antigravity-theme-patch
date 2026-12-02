  // ============================================================================
  // 0.8 v6.2.0 Single-Source-of-Truth Theme Bridge (`bridge` ↔ `yield` Dual-Mode)
  // ============================================================================
  const CHUANBAN_THEMES_BUNDLE = __AG_THEMES_BUNDLE__;
  const CHUANBAN_WALLPAPER_DATA_URIS = __AG_WALLPAPER_DATA_URIS__;

  const BRIDGE_VARS_STYLE_ID = 'ag-theme-bridge-vars';
  const BRIDGE_WALLPAPER_ATTR = 'data-chuanban-bridge-wallpaper';
  const GLASS_BACKDROP_ATTR = 'data-chuanban-glass-backdrop';

  function normalizeGlassStyle(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (s === 'solid' || s === 'off' || s === 'none' || s === '实色') return 'solid';
    if (s === 'frosted' || s === 'frost' || s === 'matte' || s === '磨砂') return 'frosted';
    if (s === 'liquid' || s === 'glass' || s === '液态') return 'liquid';
    return 'liquid';
  }

  function normalizeGlassBackdrop(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (s === 'prism' || s === '琉璃') return 'prism';
    if (s === 'ocean' || s === 'aurora' || s === '极光') return 'ocean';
    if (s === 'custom' || s === 'wallpaper' || s === 'image' || s === '壁纸') return 'custom';
    if (s === 'none' || s === 'off' || s === '无') return 'none';
    return 'auto';
  }

  function normalizeGlassStrength(raw) {
    const n = Number(raw);
    if (!Number.isFinite(n)) return 0.78;
    return Math.max(0.2, Math.min(1, n));
  }

  function sanitizeSvgHex(raw, fallback) {
    const s = String(raw || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s;
    if (/^#[0-9a-fA-F]{8}$/.test(s)) return s.slice(0, 7);
    return fallback;
  }

  function svgToDataUri(svg) {
    return 'data:image/svg+xml,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim());
  }

  const GLASS_SVG_CACHE = new Map();

  function buildAutoThemeAmbientSvgDataUri(theme, isDark) {
    const seeds = theme?.seeds || {};
    const bg = sanitizeSvgHex(seeds.background, isDark ? '#15191C' : '#F4F1EA');
    const side = sanitizeSvgHex(seeds.sidebar, isDark ? '#101417' : '#E8E3D9');
    const pri = sanitizeSvgHex(seeds.primary, isDark ? '#5A9AA8' : '#C86D51');
    const lnk = sanitizeSvgHex(seeds.link, isDark ? '#70B2C4' : '#3F6E7A');
    const suc = sanitizeSvgHex(seeds.success, isDark ? '#4E9E60' : '#2B5E53');
    const key = `auto|${isDark ? 'd' : 'l'}|${bg}|${side}|${pri}|${lnk}|${suc}`;
    if (GLASS_SVG_CACHE.has(key)) return GLASS_SVG_CACHE.get(key);

    const o1 = isDark ? '0.34' : '0.32';
    const o2 = isDark ? '0.28' : '0.26';
    const o3 = isDark ? '0.24' : '0.24';
    const ribA = isDark ? '0.16' : '0.46';
    const ribB = isDark ? '0.12' : '0.24';
    const orbHi = isDark ? '#FFFFFF' : '#FFFFFF';
    const orbOp = isDark ? '0.06' : '0.26';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="gbase" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="52%" stop-color="${side}"/>
          <stop offset="100%" stop-color="${bg}"/>
        </linearGradient>
        <radialGradient id="gb1" cx="18%" cy="20%" r="52%">
          <stop offset="0%" stop-color="${lnk}" stop-opacity="${o1}"/>
          <stop offset="58%" stop-color="${lnk}" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="gb2" cx="84%" cy="26%" r="48%">
          <stop offset="0%" stop-color="${pri}" stop-opacity="${o2}"/>
          <stop offset="56%" stop-color="${pri}" stop-opacity="0.07"/>
          <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="gb3" cx="52%" cy="84%" r="54%">
          <stop offset="0%" stop-color="${suc}" stop-opacity="${o3}"/>
          <stop offset="56%" stop-color="${lnk}" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="grib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${orbHi}" stop-opacity="${ribA}"/>
          <stop offset="48%" stop-color="${lnk}" stop-opacity="${ribB}"/>
          <stop offset="100%" stop-color="${pri}" stop-opacity="${ribB}"/>
        </linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#gbase)"/>
      <rect width="1920" height="1080" fill="url(#gb1)"/>
      <rect width="1920" height="1080" fill="url(#gb2)"/>
      <rect width="1920" height="1080" fill="url(#gb3)"/>
      <path d="M-140,780 C260,540 580,910 1040,610 C1420,370 1680,520 2060,250 L2060,570 C1660,840 1390,650 980,900 C530,1170 250,790 -140,990 Z" fill="url(#grib)"/>
      <circle cx="1450" cy="770" r="240" fill="${orbHi}" fill-opacity="${orbOp}"/>
      <circle cx="410" cy="270" r="190" fill="${orbHi}" fill-opacity="${orbOp}"/>
    </svg>`;
    const uri = svgToDataUri(svg);
    GLASS_SVG_CACHE.set(key, uri);
    return uri;
  }

  function buildPrismBackdropSvgDataUri(isDark) {
    const key = `prism|${isDark ? 'd' : 'l'}`;
    if (GLASS_SVG_CACHE.has(key)) return GLASS_SVG_CACHE.get(key);
    const svg = isDark
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#070B16"/>
              <stop offset="50%" stop-color="#0E1428"/>
              <stop offset="100%" stop-color="#091224"/>
            </linearGradient>
            <radialGradient id="p1" cx="20%" cy="22%" r="50%">
              <stop offset="0%" stop-color="#6366F1" stop-opacity="0.54"/>
              <stop offset="58%" stop-color="#3B82F6" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#070B16" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="p2" cx="82%" cy="28%" r="48%">
              <stop offset="0%" stop-color="#A855F7" stop-opacity="0.46"/>
              <stop offset="56%" stop-color="#EC4899" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#0E1428" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="p3" cx="52%" cy="84%" r="54%">
              <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.48"/>
              <stop offset="56%" stop-color="#38BDF8" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#091224" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="pr" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.22"/>
              <stop offset="50%" stop-color="#A855F7" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#22D3EE" stop-opacity="0.24"/>
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#pd)"/>
          <rect width="1920" height="1080" fill="url(#p1)"/>
          <rect width="1920" height="1080" fill="url(#p2)"/>
          <rect width="1920" height="1080" fill="url(#p3)"/>
          <path d="M-120,760 C280,520 560,920 1020,620 C1420,360 1660,520 2040,260 L2040,560 C1660,820 1400,640 990,890 C540,1160 260,780 -120,980 Z" fill="url(#pr)"/>
          <circle cx="1440" cy="760" r="240" fill="#93C5FD" fill-opacity="0.08"/>
          <circle cx="420" cy="280" r="190" fill="#C4B5FD" fill-opacity="0.09"/>
        </svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#EBF3FF"/>
              <stop offset="48%" stop-color="#F4EEFF"/>
              <stop offset="100%" stop-color="#E4F7FB"/>
            </linearGradient>
            <radialGradient id="b1" cx="18%" cy="22%" r="48%">
              <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.58"/>
              <stop offset="60%" stop-color="#818CF8" stop-opacity="0.20"/>
              <stop offset="100%" stop-color="#EBF3FF" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="b2" cx="82%" cy="28%" r="46%">
              <stop offset="0%" stop-color="#C084FC" stop-opacity="0.48"/>
              <stop offset="55%" stop-color="#F472B6" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#F4EEFF" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="b3" cx="54%" cy="82%" r="52%">
              <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.48"/>
              <stop offset="58%" stop-color="#38BDF8" stop-opacity="0.20"/>
              <stop offset="100%" stop-color="#E4F7FB" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.68"/>
              <stop offset="50%" stop-color="#BAE6FD" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#DDD6FE" stop-opacity="0.48"/>
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#pl)"/>
          <rect width="1920" height="1080" fill="url(#b1)"/>
          <rect width="1920" height="1080" fill="url(#b2)"/>
          <rect width="1920" height="1080" fill="url(#b3)"/>
          <path d="M-120,760 C280,520 560,920 1020,620 C1420,360 1660,520 2040,260 L2040,560 C1660,820 1400,640 990,890 C540,1160 260,780 -120,980 Z" fill="url(#ribbon)"/>
          <circle cx="1440" cy="760" r="240" fill="#FFFFFF" fill-opacity="0.22"/>
          <circle cx="420" cy="280" r="190" fill="#FFFFFF" fill-opacity="0.26"/>
        </svg>`;
    const uri = svgToDataUri(svg);
    GLASS_SVG_CACHE.set(key, uri);
    return uri;
  }

  function buildOceanBackdropSvgDataUri(isDark) {
    const key = `ocean|${isDark ? 'd' : 'l'}`;
    if (GLASS_SVG_CACHE.has(key)) return GLASS_SVG_CACHE.get(key);
    const svg = isDark
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#030712"/>
              <stop offset="48%" stop-color="#0A192F"/>
              <stop offset="100%" stop-color="#0C142B"/>
            </linearGradient>
            <radialGradient id="w1" cx="22%" cy="28%" r="52%">
              <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.52"/>
              <stop offset="55%" stop-color="#2563EB" stop-opacity="0.20"/>
              <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="w2" cx="78%" cy="68%" r="54%">
              <stop offset="0%" stop-color="#14B8A6" stop-opacity="0.44"/>
              <stop offset="55%" stop-color="#6366F1" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#0C142B" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="wr" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.18"/>
              <stop offset="50%" stop-color="#2DD4BF" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#818CF8" stop-opacity="0.16"/>
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#sea)"/>
          <rect width="1920" height="1080" fill="url(#w1)"/>
          <rect width="1920" height="1080" fill="url(#w2)"/>
          <path d="M-120,640 C300,450 640,780 1060,560 C1440,360 1720,480 2060,310 L2060,650 C1680,820 1380,680 980,860 C560,1040 240,760 -120,920 Z" fill="url(#wr)"/>
        </svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="glac" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#EEF8FC"/>
              <stop offset="50%" stop-color="#F2F7F6"/>
              <stop offset="100%" stop-color="#E7F3FA"/>
            </linearGradient>
            <radialGradient id="g1" cx="22%" cy="26%" r="52%">
              <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.42"/>
              <stop offset="60%" stop-color="#0EA5E9" stop-opacity="0.14"/>
              <stop offset="100%" stop-color="#EEF8FC" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="g2" cx="80%" cy="72%" r="54%">
              <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.38"/>
              <stop offset="58%" stop-color="#34D399" stop-opacity="0.12"/>
              <stop offset="100%" stop-color="#E7F3FA" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="g3" cx="76%" cy="18%" r="44%">
              <stop offset="0%" stop-color="#93C5FD" stop-opacity="0.36"/>
              <stop offset="100%" stop-color="#F2F7F6" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#glac)"/>
          <rect width="1920" height="1080" fill="url(#g1)"/>
          <rect width="1920" height="1080" fill="url(#g2)"/>
          <rect width="1920" height="1080" fill="url(#g3)"/>
          <ellipse cx="960" cy="640" rx="780" ry="190" fill="#FFFFFF" fill-opacity="0.36"/>
        </svg>`;
    const uri = svgToDataUri(svg);
    GLASS_SVG_CACHE.set(key, uri);
    return uri;
  }

  const BRIDGE_SYNTAX_VAR_MAP = {
    comment: '--syntax-comment',
    punctuation: '--syntax-punctuation',
    property: '--syntax-property',
    deleted: '--syntax-deleted',
    inserted: '--syntax-inserted',
    tag: '--syntax-tag',
    constant: '--syntax-constant',
    number: '--syntax-number',
    string: '--syntax-string',
    attrName: '--syntax-attr-name',
    builtin: '--syntax-builtin',
    operator: '--syntax-operator',
    variable: '--syntax-variable',
    attrValue: '--syntax-attr-value',
    keyword: '--syntax-keyword',
    function: '--syntax-function',
    className: '--syntax-class-name',
    regex: '--syntax-regex'
  };

  const BRIDGE_EXTENDED_SEED_TOKENS = [
    { key: 'link', tokens: ['--link', '--color-link'] },
    { key: 'success', tokens: ['--success', '--color-success'] },
    { key: 'warning', tokens: ['--warning', '--color-warning'] },
    { key: 'error', tokens: ['--error', '--color-error'] },
    { key: 'homeGlow', tokens: ['--home-glow'] },
    { key: 'sidebar', strongKey: 'sidebarStrong', tokens: ['--sidebar', '--shell', '--vscode-sideBar-background'] },
    { key: 'card', strongKey: 'cardStrong', tokens: ['--card', '--glass'] },
    { key: 'border', strongKey: 'borderStrong', tokens: ['--border', '--sidebar-border'] },
    { key: 'cardBorder', strongKey: 'cardBorderStrong', tokens: ['--card-border', '--card-edge', '--sash-line', '--glass-border'] }
  ];

  const BRIDGE_DARK_ONYX_BASE = [4.8, 6.6];
  const BRIDGE_DARK_ONYX_STEPS = [
    ['--onyx-frame', [2.4, 3.0]],
    ['--onyx-well', [4.0, 4.6]],
    ['--onyx-raised', [5.6, 7.0]],
    ['--onyx-selected', [9.6, 11.0]],
    ['--onyx-key', [11.4, 13.0]]
  ];

  const CHUANBAN_THEMES_BY_ID = new Map();
  const CHUANBAN_KNOWN_PATCH_BG_HEXES = new Set();
  if (CHUANBAN_THEMES_BUNDLE && Array.isArray(CHUANBAN_THEMES_BUNDLE.themes)) {
    for (let i = 0; i < CHUANBAN_THEMES_BUNDLE.themes.length; i++) {
      const t = CHUANBAN_THEMES_BUNDLE.themes[i];
      CHUANBAN_THEMES_BY_ID.set(t.id, t);
      if (t.seeds?.background) CHUANBAN_KNOWN_PATCH_BG_HEXES.add(String(t.seeds.background).toUpperCase());
      if (t.seeds?.sidebar) CHUANBAN_KNOWN_PATCH_BG_HEXES.add(String(t.seeds.sidebar).toUpperCase());
    }
  }

  function resolveChuanbanThemeEntry(rawPresetKey, mode) {
    const isDark = mode === 'dark';
    const lookup = CHUANBAN_THEMES_BUNDLE?.presetLookup || {};
    const key = String(rawPresetKey || '').trim().toLowerCase();
    const mappedId = lookup[key] || rawPresetKey;
    const hit = CHUANBAN_THEMES_BY_ID.get(mappedId);
    if (hit && hit.mode === (isDark ? 'dark' : 'light')) {
      return hit;
    }
    const fallbackId = isDark
      ? CHUANBAN_THEMES_BUNDLE?.defaultDarkPresetId || 'chuanban-onyx-slate-dark'
      : CHUANBAN_THEMES_BUNDLE?.defaultLightPresetId || 'chuanban-morandi-light';
    return CHUANBAN_THEMES_BY_ID.get(fallbackId) || CHUANBAN_THEMES_BUNDLE?.themes?.[0] || null;
  }

  function readHostContrastLevel() {
    try {
      const raw = Storage.prototype.getItem.call(localStorage, 'jetski.contrast');
      if (raw === '2' || raw === '"2"' || raw === 'strong') return 2;
      if (document.body && document.body.getAttribute('data-agy-contrast') === 'strong') return 2;
    } catch (e) {}
    return 1;
  }

  function detectOfficialPluginThemeActive(theme) {
    if (!theme || IS_SWARM_PLUGIN_FRAME) return false;
    try {
      const cacheRaw = Storage.prototype.getItem.call(localStorage, 'jetski.pluginThemePresetCache.v1');
      if (cacheRaw) {
        const parsed = JSON.parse(cacheRaw);
        const slot = parsed?.[theme.mode];
        if (slot && slot.name === theme.label) return true;
      }
      if (document.querySelector) {
        const nativeWp = document.querySelector('[data-plugin-theme-wallpaper]:not([' + BRIDGE_WALLPAPER_ATTR + '])');
        if (nativeWp) return true;
      }
    } catch (e) {}
    return false;
  }

  function computeChuanbanThemeVariables(theme, contrast, yieldOfficial, glassOpts = {}) {
    const isStrong = Number(contrast) === 2;
    const cIdx = isStrong ? 1 : 0;
    const isDark = theme.mode === 'dark';
    const seeds = theme.seeds || {};
    const ext = theme.x_chuanban || {};
    const glassStyle = normalizeGlassStyle(glassOpts.glassStyle);
    const glassBackdrop = normalizeGlassBackdrop(glassOpts.glassBackdrop);
    const glassReading = glassOpts.glassReadingSurface !== false;
    const strength = normalizeGlassStrength(glassOpts.glassStrength);

    const rootVars = {};
    const syntaxVars = {};

    if (!yieldOfficial) {
      if (seeds.background) {
        rootVars['--background'] = seeds.background;
        rootVars['--body-background'] = seeds.background;
        rootVars['--content'] = seeds.background;
        rootVars['--vscode-editor-background'] = seeds.background;
      }
      if (seeds.foreground) {
        rootVars['--foreground'] = seeds.foreground;
        rootVars['--vscode-foreground'] = seeds.foreground;
        const baseBg = seeds.background || (isDark ? '#15191C' : '#FFFFFF');
        const mix = (pct) => `color-mix(in srgb, ${seeds.foreground} ${pct}, ${baseBg})`;
        rootVars['--secondary-foreground'] = mix(isDark ? (isStrong ? '91%' : '76%') : isStrong ? '88%' : '78%');
        rootVars['--muted-foreground'] = mix(isDark ? (isStrong ? '68%' : '56%') : isStrong ? '70%' : '58%');
        rootVars['--placeholder'] = mix(isDark ? (isStrong ? '52%' : '40%') : isStrong ? '57%' : '45%');
        rootVars['--secondary'] = `color-mix(in srgb, ${seeds.foreground} 7%, transparent)`;
        rootVars['--muted'] = `color-mix(in srgb, ${seeds.foreground} 5%, transparent)`;
      }
      if (seeds.primary) {
        rootVars['--primary'] = seeds.primary;
        rootVars['--accent'] = seeds.primary;
        rootVars['--cta'] = seeds.primary;
      }
      if (seeds.primaryForeground) {
        rootVars['--primary-foreground'] = seeds.primaryForeground;
        rootVars['--cta-foreground'] = seeds.primaryForeground;
      }
      if (seeds.codeForeground) {
        rootVars['--code-foreground'] = seeds.codeForeground;
      }

      for (let i = 0; i < BRIDGE_EXTENDED_SEED_TOKENS.length; i++) {
        const entry = BRIDGE_EXTENDED_SEED_TOKENS[i];
        const val = (isStrong && entry.strongKey && seeds[entry.strongKey]) || seeds[entry.key];
        if (val) {
          for (let j = 0; j < entry.tokens.length; j++) {
            rootVars[entry.tokens[j]] = val;
          }
        }
      }

      const effCard = (isStrong && seeds.cardStrong) || seeds.card;
      if (effCard) {
        rootVars['--popover'] = effCard;
        rootVars['--popover-foreground'] = seeds.foreground || (isDark ? '#F3F0E4' : '#1F1E1D');
        if (isDark) {
          const basePct = BRIDGE_DARK_ONYX_BASE[cIdx];
          for (let i = 0; i < BRIDGE_DARK_ONYX_STEPS.length; i++) {
            const varName = BRIDGE_DARK_ONYX_STEPS[i][0];
            const pctPair = BRIDGE_DARK_ONYX_STEPS[i][1];
            const delta = Math.round(Math.max(0, pctPair[cIdx] - basePct) * 10) / 10;
            rootVars[varName] = delta === 0 ? effCard : `color-mix(in srgb, #ffffff ${delta}%, ${effCard})`;
          }
        } else {
          rootVars['--onyx-frame'] = effCard;
          rootVars['--onyx-well'] = (isStrong && seeds.sidebarStrong) || seeds.sidebar || effCard;
          rootVars['--onyx-raised'] = effCard;
          rootVars['--onyx-selected'] = effCard;
          rootVars['--onyx-key'] = effCard;
        }
      }

      if (!isStrong && ext.onyxExactOverrides) {
        const ox = ext.onyxExactOverrides;
        if (ox.onyxFrame) rootVars['--onyx-frame'] = ox.onyxFrame;
        if (ox.onyxWell) rootVars['--onyx-well'] = ox.onyxWell;
        if (ox.onyxRaised) rootVars['--onyx-raised'] = ox.onyxRaised;
        if (ox.onyxSelected) rootVars['--onyx-selected'] = ox.onyxSelected;
        if (ox.onyxKey) rootVars['--onyx-key'] = ox.onyxKey;
        if (ox.sidebarSecondary) rootVars['--sidebar-secondary'] = ox.sidebarSecondary;
        if (ox.sidebarMuted) rootVars['--sidebar-muted'] = ox.sidebarMuted;
        if (ox.glass) rootVars['--glass'] = ox.glass;
      }

      if (theme.syntax) {
        for (const [k, cssVar] of Object.entries(BRIDGE_SYNTAX_VAR_MAP)) {
          if (theme.syntax[k]) syntaxVars[cssVar] = theme.syntax[k];
        }
        syntaxVars['--syntax-default-fg'] = seeds.codeForeground || 'var(--foreground)';
      }
    }

    const comp = ext.composer || {};
    if (comp.trayBg) rootVars['--ag-composer-tray-bg'] = comp.trayBg;
    if (comp.trayDivider) rootVars['--ag-composer-tray-divider'] = comp.trayDivider;
    if (comp.cardBg) rootVars['--ag-composer-card-bg'] = comp.cardBg;
    if (comp.sealBorder) rootVars['--ag-seal-chat-border'] = comp.sealBorder;
    if (comp.sealHoverBorder) rootVars['--ag-seal-chat-hover-border'] = comp.sealHoverBorder;
    if (comp.sealFocusBorder) rootVars['--ag-seal-chat-focus-border'] = comp.sealFocusBorder;
    if (comp.sealFocusShadow) rootVars['--ag-seal-chat-focus-shadow'] = comp.sealFocusShadow;
    if (comp.sendBtnBg) rootVars['--ag-send-btn-bg'] = comp.sendBtnBg;
    if (comp.sendBtnHoverBg) rootVars['--ag-send-btn-hover-bg'] = comp.sendBtnHoverBg;

    // Glass Material Dynamic Tokens (100% theme-harmonized via color-mix on active tokens)
    if (glassStyle === 'liquid' || glassStyle === 'frosted') {
      const strongBump = isStrong ? 8 : 0;
      const pct = (base) => `${Math.min(96, base + strongBump)}%`;
      if (glassStyle === 'liquid') {
        const blurPx = Math.round(14 + strength * 12);
        const blurMdPx = Math.max(10, blurPx - 5);
        const blurSmPx = Math.max(8, blurPx - 9);
        const satPct = Math.round(150 + strength * 50);
        rootVars['--ag-glass-blur'] = `${blurPx}px`;
        rootVars['--ag-glass-blur-md'] = `${blurMdPx}px`;
        rootVars['--ag-glass-blur-sm'] = `${blurSmPx}px`;
        rootVars['--ag-glass-sat'] = `${satPct}%`;
        rootVars['--ag-glass-bright'] = isDark ? '1.05' : '1.03';
        if (isDark) {
          rootVars['--ag-glass-title-bg'] = `linear-gradient(180deg, color-mix(in srgb, var(--sidebar) ${pct(76)}, transparent), color-mix(in srgb, var(--background) ${pct(60)}, transparent))`;
          rootVars['--ag-glass-sidebar-bg'] = `linear-gradient(180deg, color-mix(in srgb, var(--sidebar) ${pct(70)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(58)}, transparent) 100%)`;
          rootVars['--ag-glass-composer-bg'] = `linear-gradient(145deg, color-mix(in srgb, var(--card) ${pct(78)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(62)}, transparent) 54%, color-mix(in srgb, var(--card) ${pct(72)}, transparent) 100%)`;
          rootVars['--ag-glass-bubble-bg'] = `linear-gradient(135deg, color-mix(in srgb, var(--onyx-selected, var(--card)) ${pct(78)}, transparent) 0%, color-mix(in srgb, var(--card) ${pct(64)}, transparent) 100%)`;
          rootVars['--ag-glass-card-bg'] = `linear-gradient(145deg, color-mix(in srgb, var(--card) ${pct(72)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(58)}, transparent) 100%)`;
          rootVars['--ag-glass-aux-bg'] = `linear-gradient(165deg, color-mix(in srgb, var(--card) ${pct(78)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(68)}, transparent) 100%)`;
          rootVars['--ag-glass-reading-bg'] = `linear-gradient(160deg, color-mix(in srgb, var(--card) ${pct(66)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(54)}, transparent) 100%)`;
          rootVars['--ag-glass-popup-bg'] = `linear-gradient(145deg, color-mix(in srgb, var(--card) ${pct(88)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(82)}, transparent) 100%)`;
          rootVars['--ag-glass-pill-bg'] = 'rgba(255, 255, 255, 0.08)';
          rootVars['--ag-glass-row-active-bg'] = 'color-mix(in srgb, var(--primary) 22%, rgba(255, 255, 255, 0.06))';
          rootVars['--ag-glass-code-bg'] = `color-mix(in srgb, var(--background) ${pct(78)}, transparent)`;
          rootVars['--ag-glass-rim'] = 'rgba(255, 255, 255, 0.16)';
          rootVars['--ag-glass-rim-subtle'] = 'rgba(255, 255, 255, 0.10)';
          rootVars['--ag-glass-inner-top'] = 'rgba(255, 255, 255, 0.22)';
          rootVars['--ag-glass-inner-bot'] = 'color-mix(in srgb, var(--primary) 22%, transparent)';
          rootVars['--ag-glass-shadow'] = '0 16px 42px rgba(0, 0, 0, 0.44), 0 2px 10px rgba(0, 0, 0, 0.24)';
          rootVars['--ag-glass-soft-shadow'] = '0 10px 26px rgba(0, 0, 0, 0.34)';
        } else {
          rootVars['--ag-glass-title-bg'] = `linear-gradient(180deg, color-mix(in srgb, var(--sidebar) ${pct(72)}, transparent), color-mix(in srgb, var(--card) ${pct(56)}, transparent))`;
          rootVars['--ag-glass-sidebar-bg'] = `linear-gradient(180deg, color-mix(in srgb, var(--sidebar) ${pct(66)}, transparent) 0%, color-mix(in srgb, var(--card) ${pct(52)}, transparent) 100%)`;
          rootVars['--ag-glass-composer-bg'] = `linear-gradient(145deg, color-mix(in srgb, var(--card) ${pct(80)}, transparent) 0%, color-mix(in srgb, var(--card) ${pct(60)}, transparent) 54%, color-mix(in srgb, var(--sidebar) ${pct(68)}, transparent) 100%)`;
          rootVars['--ag-glass-bubble-bg'] = `linear-gradient(135deg, color-mix(in srgb, var(--card) ${pct(84)}, transparent) 0%, color-mix(in srgb, var(--sidebar) ${pct(68)}, transparent) 100%)`;
          rootVars['--ag-glass-card-bg'] = `linear-gradient(145deg, color-mix(in srgb, var(--card) ${pct(76)}, transparent) 0%, color-mix(in srgb, var(--sidebar) ${pct(60)}, transparent) 100%)`;
          rootVars['--ag-glass-aux-bg'] = `linear-gradient(165deg, color-mix(in srgb, var(--card) ${pct(78)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(66)}, transparent) 100%)`;
          rootVars['--ag-glass-reading-bg'] = `linear-gradient(160deg, color-mix(in srgb, var(--card) ${pct(70)}, transparent) 0%, color-mix(in srgb, var(--background) ${pct(56)}, transparent) 100%)`;
          rootVars['--ag-glass-popup-bg'] = `linear-gradient(145deg, color-mix(in srgb, var(--card) ${pct(88)}, transparent) 0%, color-mix(in srgb, var(--sidebar) ${pct(80)}, transparent) 100%)`;
          rootVars['--ag-glass-pill-bg'] = 'color-mix(in srgb, #ffffff 68%, transparent)';
          rootVars['--ag-glass-row-active-bg'] = 'color-mix(in srgb, var(--card) 74%, color-mix(in srgb, var(--primary) 16%, transparent))';
          rootVars['--ag-glass-code-bg'] = `color-mix(in srgb, var(--sidebar) ${pct(74)}, transparent)`;
          rootVars['--ag-glass-rim'] = 'rgba(255, 255, 255, 0.80)';
          rootVars['--ag-glass-rim-subtle'] = 'color-mix(in srgb, #ffffff 64%, var(--card-border))';
          rootVars['--ag-glass-inner-top'] = 'rgba(255, 255, 255, 0.94)';
          rootVars['--ag-glass-inner-bot'] = 'color-mix(in srgb, var(--primary) 16%, transparent)';
          rootVars['--ag-glass-shadow'] = '0 14px 36px rgba(15, 23, 42, 0.11), 0 2px 8px rgba(15, 23, 42, 0.05)';
          rootVars['--ag-glass-soft-shadow'] = '0 8px 24px rgba(15, 23, 42, 0.08)';
        }
      } else {
        // Frosted matte glass: calmer, higher opacity, subtle blur & clean hairline border
        const fBlur = Math.max(8, Math.round(7 + strength * 7));
        const fBlurMd = Math.max(6, fBlur - 2);
        rootVars['--ag-glass-blur'] = `${fBlur}px`;
        rootVars['--ag-glass-blur-md'] = `${fBlurMd}px`;
        rootVars['--ag-glass-blur-sm'] = '8px';
        rootVars['--ag-glass-sat'] = '122%';
        rootVars['--ag-glass-bright'] = '1';
        rootVars['--ag-glass-title-bg'] = `color-mix(in srgb, var(--sidebar) ${pct(86)}, transparent)`;
        rootVars['--ag-glass-sidebar-bg'] = `color-mix(in srgb, var(--sidebar) ${pct(86)}, transparent)`;
        rootVars['--ag-glass-composer-bg'] = `color-mix(in srgb, var(--card) ${pct(86)}, transparent)`;
        rootVars['--ag-glass-bubble-bg'] = `color-mix(in srgb, var(--card) ${pct(84)}, transparent)`;
        rootVars['--ag-glass-card-bg'] = `color-mix(in srgb, var(--card) ${pct(84)}, transparent)`;
        rootVars['--ag-glass-aux-bg'] = `color-mix(in srgb, var(--card) ${pct(86)}, transparent)`;
        rootVars['--ag-glass-reading-bg'] = `color-mix(in srgb, var(--card) ${pct(82)}, transparent)`;
        rootVars['--ag-glass-popup-bg'] = `color-mix(in srgb, var(--card) ${pct(92)}, transparent)`;
        rootVars['--ag-glass-pill-bg'] = isDark
          ? 'color-mix(in srgb, var(--card) 82%, transparent)'
          : 'color-mix(in srgb, var(--card) 86%, transparent)';
        rootVars['--ag-glass-row-active-bg'] = isDark
          ? 'color-mix(in srgb, var(--onyx-selected, var(--card)) 82%, transparent)'
          : 'color-mix(in srgb, var(--sidebar-secondary, var(--card)) 84%, transparent)';
        rootVars['--ag-glass-code-bg'] = `color-mix(in srgb, var(--sidebar) ${pct(84)}, transparent)`;
        rootVars['--ag-glass-rim'] = isDark ? 'rgba(255, 255, 255, 0.13)' : 'var(--card-border)';
        rootVars['--ag-glass-rim-subtle'] = 'var(--border)';
        rootVars['--ag-glass-inner-top'] = 'transparent';
        rootVars['--ag-glass-inner-bot'] = 'transparent';
        rootVars['--ag-glass-shadow'] = isDark
          ? '0 6px 20px rgba(0, 0, 0, 0.30)'
          : '0 4px 16px rgba(15, 23, 42, 0.07)';
        rootVars['--ag-glass-soft-shadow'] = isDark
          ? '0 4px 14px rgba(0, 0, 0, 0.24)'
          : '0 3px 12px rgba(15, 23, 42, 0.05)';
      }
    }

    const attrs = {
      'data-ag-v7-mode': yieldOfficial ? 'yield' : 'bridge',
      'data-ag-v7-theme': theme.id,
      'data-ag-prose': ext.typography?.proseMode || 'editorial-serif',
      'data-ag-flat-surface': ext.renderHints?.disableBackdropBlur ? 'true' : 'false',
      'data-ag-zero-ink-bleed': ext.renderHints?.zeroInkBleedWin32 ? 'true' : 'false',
      'data-ag-glass': glassStyle,
      'data-ag-glass-active': glassStyle === 'liquid' || glassStyle === 'frosted' ? '1' : '0',
      'data-ag-glass-backdrop': glassBackdrop,
      'data-ag-glass-reading': glassStyle !== 'solid' && glassReading ? '1' : '0'
    };

    return { rootVars, syntaxVars, attrs };
  }

  function hasActiveWcvBrowserHole() {
    if (!document.body) return false;
    const b = document.body;
    if (
      b.getAttribute('data-has-browser-hole') === 'true' ||
      b.getAttribute('data-has-drawer-browser-hole') === 'true' ||
      b.getAttribute('data-has-three-layer-browser-hole') === 'true'
    ) {
      return true;
    }
    return Boolean(document.querySelector && document.querySelector('.theme-standalone[data-has-browser-hole="true"]'));
  }

  function syncChuanbanBridgeWallpaper(theme, contrast, yieldOfficial, isNative) {
    if (IS_SWARM_PLUGIN_FRAME || !document.body) return;
    const existing = document.querySelector('[' + BRIDGE_WALLPAPER_ATTR + ']');
    const wp = !isNative && !yieldOfficial && theme?.wallpapers?.chat ? theme.wallpapers.chat : null;
    const dataUri = wp ? CHUANBAN_WALLPAPER_DATA_URIS[wp.src] : null;

    if (!wp || !dataUri || hasActiveWcvBrowserHole()) {
      if (existing) existing.remove();
      return;
    }

    const isStrong = Number(contrast) === 2;
    const wpSig = `${theme.id}|${wp.src}|${wp.opacity ?? 1}|${wp.rendering || 'auto'}|${isStrong ? 2 : 1}`;
    if (existing && existing.getAttribute('data-ag-wp-sig') === wpSig) {
      return;
    }

    const host = existing || document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('data-plugin-theme-wallpaper', 'chat');
    host.setAttribute(BRIDGE_WALLPAPER_ATTR, theme.id);
    host.setAttribute('data-ag-wp-sig', wpSig);
    host.style.cssText =
      'position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;user-select:none;contain:strict;';

    const opacity = typeof wp.opacity === 'number' ? wp.opacity : 1;
    const rendering = wp.rendering === 'pixelated' ? 'pixelated' : 'auto';
    host.innerHTML =
      `<img src="${dataUri}" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;object-position:center;opacity:${opacity};image-rendering:${rendering};" />` +
      (isStrong
        ? `<div data-strong-contrast-veil="" style="position:absolute;inset:0;background-color:color-mix(in srgb, var(--background) 55%, transparent);"></div>`
        : '');

    if (!existing) {
      if (document.body.prepend) document.body.prepend(host);
      else document.body.appendChild(host);
    }
  }

  function syncChuanbanGlassBackdrop(theme, contrast, isNative, glassOpts = {}) {
    const htmlEl = document.documentElement;
    if (IS_SWARM_PLUGIN_FRAME || !document.body) {
      if (htmlEl) htmlEl.setAttribute('data-ag-glass-has-backdrop', '0');
      return;
    }
    const existing = document.querySelector('[' + GLASS_BACKDROP_ATTR + ']');
    const glassStyle = normalizeGlassStyle(glassOpts.glassStyle);
    const glassBackdrop = normalizeGlassBackdrop(glassOpts.glassBackdrop);
    const customUri = typeof glassOpts.customWallpaperDataUri === 'string' ? glassOpts.customWallpaperDataUri : '';

    if (isNative || glassStyle === 'solid' || glassBackdrop === 'none' || !theme || hasActiveWcvBrowserHole()) {
      if (existing) existing.remove();
      if (htmlEl) htmlEl.setAttribute('data-ag-glass-has-backdrop', '0');
      return;
    }

    const isDark = theme.mode === 'dark';
    const isStrong = Number(contrast) === 2;
    const hasNativeThemeWp = Boolean(theme?.wallpapers?.chat && CHUANBAN_WALLPAPER_DATA_URIS[theme.wallpapers.chat.src]);
    const effectiveMode = glassBackdrop === 'custom' && !customUri ? 'auto' : glassBackdrop;

    let imgSrc = '';
    let imgOpacity = 0.94;
    let scrimCss = '';
    if (effectiveMode === 'custom') {
      imgSrc = customUri;
      imgOpacity = isDark ? 0.92 : 0.94;
      scrimCss = isDark
        ? `linear-gradient(180deg, color-mix(in srgb, var(--background) ${isStrong ? '58%' : '42%'}, transparent) 0%, color-mix(in srgb, var(--background) ${isStrong ? '64%' : '48%'}, transparent) 100%)`
        : `linear-gradient(180deg, color-mix(in srgb, var(--background) ${isStrong ? '54%' : '30%'}, transparent) 0%, color-mix(in srgb, var(--background) ${isStrong ? '60%' : '36%'}, transparent) 100%)`;
    } else if (effectiveMode === 'prism') {
      imgSrc = buildPrismBackdropSvgDataUri(isDark);
      imgOpacity = isDark ? 0.96 : 0.95;
      scrimCss = isStrong
        ? `color-mix(in srgb, var(--background) ${isDark ? '44%' : '40%'}, transparent)`
        : isDark
          ? 'linear-gradient(180deg, rgba(6,10,22,0.22) 0%, rgba(6,10,22,0.32) 100%)'
          : 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(246,249,255,0.22) 100%)';
    } else if (effectiveMode === 'ocean') {
      imgSrc = buildOceanBackdropSvgDataUri(isDark);
      imgOpacity = isDark ? 0.96 : 0.95;
      scrimCss = isStrong
        ? `color-mix(in srgb, var(--background) ${isDark ? '44%' : '40%'}, transparent)`
        : isDark
          ? 'linear-gradient(180deg, rgba(4,9,20,0.20) 0%, rgba(4,9,20,0.30) 100%)'
          : 'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(242,248,252,0.22) 100%)';
    } else {
      // 'auto': theme-adaptive luminous watercolor/silk ambient canvas
      imgSrc = buildAutoThemeAmbientSvgDataUri(theme, isDark);
      imgOpacity = hasNativeThemeWp ? 0.56 : 0.96;
      scrimCss = isStrong
        ? `color-mix(in srgb, var(--background) ${isDark ? '46%' : '42%'}, transparent)`
        : '';
    }

    const baseBg = hasNativeThemeWp && effectiveMode === 'auto' ? 'transparent' : sanitizeSvgHex(theme.seeds?.background, isDark ? '#15191C' : '#F4F1EA');
    const sig = `${theme.id}|${effectiveMode}|${isDark ? 'd' : 'l'}|${isStrong ? 2 : 1}|${effectiveMode === 'custom' ? customUri.length + ':' + customUri.slice(-24) : 'svg'}`;
    if (htmlEl) htmlEl.setAttribute('data-ag-glass-has-backdrop', '1');
    if (existing && existing.getAttribute('data-ag-glass-bd-sig') === sig) {
      return;
    }

    const host = existing || document.createElement('div');
    host.id = 'ag-glass-backdrop-layer';
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute(GLASS_BACKDROP_ATTR, effectiveMode);
    host.setAttribute('data-ag-glass-bd-sig', sig);
    host.style.cssText =
      'position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;user-select:none;contain:strict;';

    host.innerHTML =
      `<div style="position:absolute;inset:0;background:${baseBg};"></div>` +
      `<img src="${imgSrc}" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;opacity:${imgOpacity};" />` +
      (scrimCss
        ? `<div data-glass-backdrop-scrim="" style="position:absolute;inset:0;background:${scrimCss};"></div>`
        : '');

    if (!existing) {
      if (document.body.prepend) document.body.prepend(host);
      else document.body.appendChild(host);
    }
  }

  function clearChuanbanThemeBridge() {
    const styleEl = document.getElementById(BRIDGE_VARS_STYLE_ID);
    if (styleEl) styleEl.remove();
    const wpEl = document.querySelector && document.querySelector('[' + BRIDGE_WALLPAPER_ATTR + ']');
    if (wpEl) wpEl.remove();
    const glassBdEl = document.querySelector && document.querySelector('[' + GLASS_BACKDROP_ATTR + ']');
    if (glassBdEl) glassBdEl.remove();
    if (document.documentElement) {
      for (const a of [
        'data-ag-v7-mode',
        'data-ag-v7-theme',
        'data-ag-prose',
        'data-ag-flat-surface',
        'data-ag-zero-ink-bleed',
        'data-ag-glass',
        'data-ag-glass-active',
        'data-ag-glass-backdrop',
        'data-ag-glass-has-backdrop',
        'data-ag-glass-reading'
      ]) {
        document.documentElement.removeAttribute(a);
      }
    }
    window.__ag_v620_bridge_state = { active: false, mode: 'native', themeId: null, glassStyle: 'solid' };
  }
  window.__ag_clear_v620_bridge = clearChuanbanThemeBridge;

  function applyChuanbanThemeBridge({ isNative, isDark, lightPreset, darkPreset, glassStyle, glassBackdrop, glassReadingSurface, glassStrength, customWallpaperDataUri }) {
    if (isNative) {
      clearChuanbanThemeBridge();
      return window.__ag_v620_bridge_state;
    }

    const mode = isDark ? 'dark' : 'light';
    const chosenKey = isDark ? darkPreset : lightPreset;
    const theme = resolveChuanbanThemeEntry(chosenKey, mode);
    if (!theme) {
      clearChuanbanThemeBridge();
      return window.__ag_v620_bridge_state;
    }

    const glassOpts = {
      glassStyle: normalizeGlassStyle(glassStyle),
      glassBackdrop: normalizeGlassBackdrop(glassBackdrop),
      glassReadingSurface: glassReadingSurface !== false,
      glassStrength: normalizeGlassStrength(glassStrength),
      customWallpaperDataUri: typeof customWallpaperDataUri === 'string' ? customWallpaperDataUri : ''
    };
    const contrast = readHostContrastLevel();
    const yieldOfficial = detectOfficialPluginThemeActive(theme);
    const { rootVars, syntaxVars, attrs } = computeChuanbanThemeVariables(theme, contrast, yieldOfficial, glassOpts);

    const rootDecls = Object.entries(rootVars)
      .map(([k, v]) => `  ${k}: ${v} !important;`)
      .join('\n');
    const syntaxDecls = Object.entries(syntaxVars)
      .map(([k, v]) => `  ${k}: ${v} !important;`)
      .join('\n');

    const cssBlocks = [];
    if (rootDecls) {
      cssBlocks.push(`:root,\nhtml,\nbody,\nbody[data-agy-theme] {\n${rootDecls}\n}`);
    }
    if (syntaxDecls) {
      cssBlocks.push(`:root,\nbody,\nbody[data-agy-theme] {\n${syntaxDecls}\n}`);
    }
    const nextCss = cssBlocks.join('\n\n');

    const h = document.head || document.getElementsByTagName('head')[0] || document.documentElement;
    let styleEl = document.getElementById(BRIDGE_VARS_STYLE_ID);
    if (!styleEl && h) {
      styleEl = document.createElement('style');
      styleEl.id = BRIDGE_VARS_STYLE_ID;
      const anchor = document.getElementById('ag-user-theme-vars') || document.getElementById('antigravity-user-custom-style');
      if (anchor && anchor.parentNode === h) {
        h.insertBefore(styleEl, anchor);
      } else {
        h.appendChild(styleEl);
      }
    }
    if (styleEl && styleEl.textContent !== nextCss) {
      styleEl.textContent = nextCss;
      window.__ag_style_rev = (window.__ag_style_rev || 0) + 1;
    }
    if (styleEl && styleEl.disabled) {
      styleEl.disabled = false;
    }

    const htmlEl = document.documentElement;
    if (htmlEl) {
      for (const [k, v] of Object.entries(attrs)) {
        if (htmlEl.getAttribute(k) !== v) {
          htmlEl.setAttribute(k, v);
        }
      }
    }

    syncChuanbanBridgeWallpaper(theme, contrast, yieldOfficial, false);
    syncChuanbanGlassBackdrop(theme, contrast, false, glassOpts);

    window.__ag_v620_bridge_state = {
      active: true,
      mode: yieldOfficial ? 'yield' : 'bridge',
      themeId: theme.id,
      legacyPresetId: theme.x_chuanban?.legacyPresetId || chosenKey,
      contrast,
      glassStyle: glassOpts.glassStyle,
      glassBackdrop: glassOpts.glassBackdrop,
      glassReadingSurface: glassOpts.glassReadingSurface,
      glassStrength: glassOpts.glassStrength,
      customWallpaperDataUri: glassOpts.customWallpaperDataUri
    };
    return window.__ag_v620_bridge_state;
  }

  // Watch `body[data-has-*-browser-hole]` so embedded 2.37.0 WCV browser punches through cleanly
  if (!IS_SWARM_PLUGIN_FRAME && typeof MutationObserver !== 'undefined') {
    const attachBrowserHoleWatcher = () => {
      if (!document.body || window.__ag_wcv_hole_obs) return;
      try {
        const obs = new MutationObserver(() => {
          const st = window.__ag_v620_bridge_state;
          if (!st || !st.active || !st.themeId) return;
          const nextContrast = readHostContrastLevel();
          if (nextContrast !== (st.contrast || 1)) {
            if (typeof window.__AG_PATCH_CTX__?.syncPreset === 'function') {
              window.__AG_PATCH_CTX__.syncPreset();
            } else {
              const theme = CHUANBAN_THEMES_BY_ID.get(st.themeId);
              if (theme) {
                applyChuanbanThemeBridge({
                  isNative: false,
                  isDark: theme.mode === 'dark',
                  lightPreset: theme.mode === 'light' ? st.legacyPresetId || theme.id : undefined,
                  darkPreset: theme.mode === 'dark' ? st.legacyPresetId || theme.id : undefined,
                  glassStyle: st.glassStyle,
                  glassBackdrop: st.glassBackdrop,
                  glassReadingSurface: st.glassReadingSurface,
                  glassStrength: st.glassStrength,
                  customWallpaperDataUri: st.customWallpaperDataUri
                });
              }
            }
            return;
          }
          const theme = CHUANBAN_THEMES_BY_ID.get(st.themeId);
          if (theme) {
            syncChuanbanBridgeWallpaper(theme, nextContrast, st.mode === 'yield', false);
            syncChuanbanGlassBackdrop(theme, nextContrast, false, st);
          }
        });
        obs.observe(document.body, {
          attributes: true,
          attributeFilter: [
            'data-has-browser-hole',
            'data-has-drawer-browser-hole',
            'data-has-three-layer-browser-hole',
            'data-agy-contrast'
          ]
        });
        window.__ag_wcv_hole_obs = obs;
        window.__ag_cleanup_fns.push(() => {
          try {
            obs.disconnect();
          } catch (e) {}
          window.__ag_wcv_hole_obs = null;
        });
      } catch (e) {}
    };
    if (document.body) {
      attachBrowserHoleWatcher();
    } else if (typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', attachBrowserHoleWatcher, { once: true });
    }
  }
