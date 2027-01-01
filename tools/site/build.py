#!/usr/bin/env python3
"""Builds the home, PartyKit, SpendFlex and Flipjury pages in every language. Run: python3 tools/site/build.py"""
import html, json, os, re, sys
T = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(os.path.dirname(T)); sys.path.insert(0, T); sys.dont_write_bytecode = True
import i18n

SITE = 'https://caloto.dev'
LANGS = {'home': ['en', 'es'], 'partykit': ['en', 'es'], 'spendflex': ['en', 'es', 'pt', 'fr'], 'flipjury': ['en', 'es', 'fr', 'de', 'it', 'pt']}
ORDER = ['es', 'pt', 'fr', 'de', 'it']  # of the translations in i18n.py
ROOT = {'home': '/', 'partykit': '/partykit/', 'spendflex': '/spendflex/', 'flipjury': '/flipjury/'}
NAME = {'en': 'English', 'es': 'Español', 'pt': 'Português', 'fr': 'Français', 'de': 'Deutsch', 'it': 'Italiano'}
TAG = {'en': 'en', 'es': 'es', 'pt': 'pt-BR', 'fr': 'fr', 'de': 'de', 'it': 'it'}
OGLOC = {'en': 'en_US', 'es': 'es_ES', 'pt': 'pt_BR', 'fr': 'fr_FR', 'de': 'de_DE', 'it': 'it_IT'}
OG = {'home': '/assets/brand/og-home{}.jpg', 'partykit': '/assets/partykit/v2/{}og.jpg', 'spendflex': '/assets/spendflex/v3/{}og.jpg', 'flipjury': '/assets/flipjury/v1/{}og.jpg'}
LOOK = {'home': ('#0A0A0B', '/assets/brand/acaloto-192.png', '/home.css', 'caloto.dev'), 'partykit': ('#0F0D17', '/assets/partykit/icon-192.png', '/partykit/landing.css', 'PartyKit'), 'spendflex': ('#021B17', '/assets/spendflex/icon-192.png', '/spendflex/landing.css', 'SpendFlex'), 'flipjury': ('#FFF6E3', '/flipjury/brand/icon-180.png', '/flipjury/landing.css', 'Flipjury')}
STORE = {'home': None, 'partykit': ('PartyKit', '6769780008'), 'spendflex': ('SpendFlex', '6771418134'), 'flipjury': ('Flipjury', '6851430697')}
PLAY_STORE = {'partykit', 'spendflex'}  # add 'flipjury' the day it is on Google Play
SAME = {'Nosferatu', 'Leo', 'SpendFlex', 'PartyKit', 'Flipjury', 'LinkedIn', 'App Store', 'Google Play', 'contact@caloto.dev', 'A. Caloto', 'Premium', '+', '−', '1', '2', '3', '.', '?'}
APPLE = '<svg viewBox="0 0 384 512" aria-hidden="true" fill="currentColor"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>'
PLAY = '<svg viewBox="0 0 512 512" aria-hidden="true" fill="currentColor"><path d="M325.3 234.3 104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/></svg>'

url = lambda page, lang: ROOT[page] + ('' if lang == 'en' else lang + '/')
esc = lambda s: html.escape(s, quote=False)


def french(s):  # no-break spaces before high punctuation and inside guillemets
    s = re.sub(r' ([;?!])', '\u202f\\1', s)
    return s.replace(' :', '\u00a0:').replace('« ', '«\u00a0').replace(' »', '\u00a0»').replace(' €', '\u00a0€')


def translate(body, page, lang):
    if lang == 'en': return body
    table = getattr(i18n, page.upper()); i = ORDER.index(lang); missing = []
    def tr(raw):
        key = html.unescape(' '.join(raw.split()))
        if not key or key in SAME or key.startswith(('{{', '© 2026 Alfredo')) or not re.search(r'[\w$€]', key) or re.fullmatch(r'[\W\d_]*', key) and '€' not in key and '$' not in key and '%' not in key: return raw
        if key not in table: missing.append(key); return raw
        v = table[key] if isinstance(table[key], str) else table[key][i]
        v = french(v) if lang == 'fr' else v.replace(' €', '\u00a0€').replace('R$ ', 'R$\u00a0')
        return re.match(r'\s*', raw).group() + esc(v) + re.search(r'\s*$', raw).group()
    out = []
    for part in re.split(r'(<script.*?</script>|<!--.*?-->|<[^>]+>)', body, flags=re.S):
        if part.startswith('<script') or part.startswith('<!--') or 'data-ready' in part: out.append(part)
        elif part.startswith('<'): out.append(re.sub(r'\b(alt|aria-label|aria-valuetext|placeholder|data-try)="([^"]+)"', lambda m: f'{m[1]}="{tr(m[2])}"', part))
        else: out.append(tr(part))
    assert not missing, f'{page}/{lang}: untranslated {missing}'
    return ''.join(out)


def localize_links(s, page, lang):
    if lang == 'en': return s
    def link(m):
        u = m[1]
        for p, r in ROOT.items():
            if u == r and lang in LANGS[p]: return f'href="{url(p, lang)}"'
        return f'href="{u}{lang}/"' if u in ('/spendflex/privacy/', '/spendflex/support/') or lang == 'es' and u in ('/flipjury/privacy/', '/flipjury/support/', '/flipjury/credits/') else m[0]
    s = re.sub(r'href="(/[^"#]*)"', link, s)
    if lang == 'es': s = s.replace('/assets/brand/alfredo-caloto-cv.pdf', '/assets/brand/alfredo-caloto-cv-es.pdf')
    def img(m):
        v = f'{m[1]}{lang}/{m[2]}'
        return v if os.path.exists(W + v) else m[0]
    return re.sub(r'(/assets/(?:partykit/v2|spendflex/v3|flipjury/v1)/)([\w-]+\.webp)', img, s)


def head(page, lang):
    title, og, desc, alt = i18n.META[page][lang]; color, icon, css, site = LOOK[page]; u = SITE + url(page, lang)
    q = lambda s: html.escape(s)
    img = SITE + (OG[page].format('' if lang == 'en' else '-' + lang if page == 'home' else lang + '/'))
    alts = '\n    '.join(f'<link rel="alternate" hreflang="{TAG[l]}" href="{SITE}{url(page, l)}" />' for l in LANGS[page]) + f'\n    <link rel="alternate" hreflang="x-default" href="{SITE}{url(page, "en")}" />'
    # Only the English address picks a language: a saved choice first, then the browser's list. A language address is always respected.
    pick = '' if lang != 'en' else '\n    <script>(function(){var h=' + json.dumps({l: url(page, l) for l in LANGS[page]}, separators=(',', ':')) + ',p=[],i,l;try{p.push(localStorage.getItem("lang"))}catch(e){}p=p.concat(navigator.languages||[navigator.language]);for(i=0;i<p.length;i++){l=(p[i]||"").slice(0,2).toLowerCase();if(h[l]){if(l!=="en")location.replace(h[l]+location.search+location.hash);return}}})()</script>'
    return f'''<meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />{pick}
    <title>{q(title)}</title>
    <meta name="description" content="{q(desc)}" />
    <link rel="canonical" href="{u}" />
    {alts}
    <meta name="theme-color" content="{color}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="{site}" />
    <meta property="og:locale" content="{OGLOC[lang]}" />
    <meta property="og:title" content="{q(og or title)}" />
    <meta property="og:description" content="{q(desc)}" />
    <meta property="og:url" content="{u}" />
    <meta property="og:image" content="{img}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="{q(alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{q(og or title)}" />
    <meta name="twitter:description" content="{q(desc)}" />
    <meta name="twitter:image" content="{img}" />
    <link rel="icon" href="{icon}" />
    <link rel="apple-touch-icon" href="{icon}" />
    <link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="{css}" />
    <script src="/lang.js" defer></script>''', img


def switcher(page, lang):
    label = 'Language' if lang == 'en' else i18n.FLIPJURY['Language'][ORDER.index(lang)]
    items = ''.join(f'<li><a href="{url(page, l)}" hreflang="{TAG[l]}" lang="{TAG[l]}" data-lang="{l}"{" aria-current=" + chr(34) + "page" + chr(34) if l == lang else ""}>{NAME[l]}</a></li>' for l in LANGS[page])
    return f'<details class="lang"><summary aria-label="{label}: {NAME[lang]}">{lang.upper()}</summary><ul>{items}</ul></details>'


def stores(page):
    n, i = STORE[page]
    play = f'<a class="badge" href="https://play.google.com/store/apps/details?id=dev.caloto.{page}" aria-label="Get {n} on Google Play">{PLAY}<span><small>Get it on</small>Google Play</span></a>' if page in PLAY_STORE else '<p class="later">The Android version is on its way.</p>'
    return f'''<div class="stores">
              <a class="badge" href="https://apps.apple.com/app/id{i}" aria-label="Download {n} on the App Store">{APPLE}<span><small>Download on the</small>App Store</span></a>
              {play}
            </div>'''


def games(lang):
    new, players = ('New', 'players') if lang == 'en' else (i18n.PARTYKIT['New'], i18n.PARTYKIT['players']); out = []
    for g in json.load(open(T + '/games.json')):
        n = esc(g['name'][lang]); pl = str(g['min']) if g['min'] == g['max'] else f"{g['min']}–{g['max']}"
        out.append(f'''            <li class="game" data-min="{g['min']}" data-max="{g['max']}" data-tags="{' '.join(g['tags'])}" data-name="{n}" style="--c:{g['color']};view-transition-name:g-{g['key']}">
              <span class="game__mark" aria-hidden="true">{g['emoji']}</span>
              <span class="game__icon" aria-hidden="true">{g['emoji']}</span>{f'<em>{new}</em>' if g['new'] else ''}
              <h3>{n}</h3>
              <p>{esc(g['tagline'][lang])}</p>
              <small>{pl} <span>{players}</span> · ~{g['minutes']} min</small>
            </li>''')
    return '\n'.join(out)


def skins(lang):
    at = lambda i, what: f"/assets/flipjury/v1/skins/{i}.{what}.{lang}.webp"
    return '\n'.join(f'          <li><button type="button" class="skin" aria-pressed="false"><span class="skin__card"><img src="{at(i, "covered")}" alt="" width="520" height="1131" loading="lazy" /><img src="{at(i, "open")}" alt="" width="520" height="1131" loading="lazy" /></span>{esc(i18n.SKIN_NAMES[lang][i])}</button></li>' for i in i18n.SKINS)


def build(page, lang):
    s = open(f'{T}/{page}.html').read()
    if STORE[page]: s = s.replace('{{STORES}}', stores(page))
    s = localize_links(translate(s, page, lang), page, lang)
    if page == 'partykit' and lang == 'es':  # the lineup in the Spanish screenshot
        for a, b in (('🗣️', '🎨'), ('🎭', '🙅'), ('📖', '🕵️'), ('🎯', '🤐')): s = s.replace(f'<li><span aria-hidden="true">{a}</span>', f'<li><span aria-hidden="true">{b}</span>', 1)
    h, img = head(page, lang)
    s = s.replace('{{HEAD}}', h).replace('{{GAMES}}', games(lang) if page == 'partykit' else '').replace('{{SKINS}}', skins(lang) if page == 'flipjury' else '').replace('{{LANG}}', switcher(page, lang)).replace('<html lang="en">', f'<html lang="{TAG[lang]}">')
    def ld(m):
        d = json.loads(m[1])
        if d['@type'] == 'SoftwareApplication': d.update(description=i18n.META[page][lang][2], url=SITE + url(page, lang), image=img, inLanguage=TAG[lang])
        return '<script type="application/ld+json">\n      ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n    </script>'
    s = re.sub(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', ld, s, flags=re.S)
    assert '{{' not in s, page
    out = W + url(page, lang) + 'index.html'; os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'w').write(s); print('ok', url(page, lang))


for page, langs in LANGS.items():
    for lang in langs: build(page, lang)
