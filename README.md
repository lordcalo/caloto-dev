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
- `/flipjury/` (pre-launch page, EN/ES)
- `/flipjury/privacy/` and `/flipjury/support/` (EN; ES in `es/`; `support` is also where Google Play sends whoever wants their account deleted)
- `/flipjury/join/<CODE>` (group invite page; `_redirects` rewrites every code to `/flipjury/join/`, noindex in `_headers`)
- `/.well-known/apple-app-site-association` (iOS universal links for Flipjury invites; served as JSON by `_headers`). `assetlinks.json` is the same for Android, with the fingerprint of Play's signing key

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
