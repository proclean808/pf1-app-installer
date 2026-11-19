# PF1 App Installer

Zero-build PWA launcher that turns self-contained HTML artifacts into independently installable apps.

## Deploy

Static site at domain root. Service worker must be at `/sw.js` with scope `/`.

- Vercel: framework **Other**, no build, output `.`
- Netlify: publish directory `.`

## Verify

```bash
curl -sI https://<host>/sw.js | grep -i cache-control
curl -sI https://<host>/manifest.webmanifest | grep -i content-type
BASE=https://<host> node tests/e2e.js samples/sample-artifact.html
```

## Invariants

- Apps live in Cache Storage `pf1-apps` under `/apps/<id>/`
- Each app has its own manifest `id` + `scope` → separate installable PWA
- Auto install sheet (Chrome/Edge/Android via `beforeinstallprompt`, iOS Share instructions)
- Bundle export produces a self-contained zip with relative paths
