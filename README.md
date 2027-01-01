# Caloto.dev

Web estatica para publicar `caloto.dev` gratis en Cloudflare Pages.

## Rutas

- `/`
- `/partykit/`
- `/partykit/support/`
- `/partykit/privacy/`
- `/partykit/terms/`
- `/spendflex/`
- `/spendflex/support/`
- `/spendflex/privacy/`
- `/spendflex/terms/`
- `/es/`, `/partykit/es/`, `/spendflex/{es,pt,fr}/`, `/flipjury/{es,fr,de,it,pt}/`: the same pages in other languages
- `/flipjury/`
- `/flipjury/privacy/` and `/flipjury/support/` (EN; ES in `es/`; `support` is also where Google Play sends whoever wants their account deleted)
- `/flipjury/credits/` (EN; ES in `es/`): where titles, posters and synopses come from, only the outside sources
- `/flipjury/join/<CODE>` (group invite page; `_redirects` rewrites every code to `/flipjury/join/`, noindex in `_headers`)
- `/.well-known/apple-app-site-association` (iOS universal links for Flipjury invites; served as JSON by `_headers`). `assetlinks.json` is the same for Android, with the fingerprint of Play's signing key

## Editar las portadas

La principal, PartyKit, SpendFlex y Flipjury se generan en todos sus idiomas. No edites su `index.html`: cambia `tools/site/*.html`
(texto en ingles) y `tools/site/i18n.py` (traducciones) y ejecuta `python3 tools/site/build.py`. Si falta una traduccion, se para y la
nombra. Solo la direccion en ingles elige idioma: primero lo que haya elegido la persona, despues su navegador.
Cuando Flipjury este en Google Play: anade `flipjury` a `PLAY_STORE` en `build.py` y cambia `join/index.html`.

## Editar el CV

El texto de los dos CV (ingles y espanol) esta en `tools/cv/build.py`. Cambialo ahi y ejecuta `python3 tools/cv/build.py`
(usa Google Chrome) para rehacer los PDF de `assets/brand/`.

## Publicar

Cada push a `main` se publica solo: Cloudflare Pages esta conectado a este repositorio. No hace falta `wrangler pages deploy`.
`_redirects` manda a la portada `/tools/*` y `/README.md`, que tambien se suben.

## Desarrollo local

Puedes abrir `index.html` directamente en el navegador o servir la carpeta con:

```bash
python3 -m http.server 8080
```

## Despliegue en Cloudflare Pages

1. Sube este repositorio a GitHub.
2. En Cloudflare, entra en **Workers & Pages**.
3. Crea una nueva aplicacion de **Pages** y conecta el repo.
4. Configura:
   - Framework preset: `None`
   - Build command: vacio
   - Build output directory: `/`
5. Despliega y usa el dominio `*.pages.dev` gratuito.

Despues puedes conectar el dominio propio `caloto.dev` desde Cloudflare.
