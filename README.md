# Frelora

All the source code in one folder. Open this folder in VS Code with File > Open Folder.

| Folder | What it is | Made with |
| --- | --- | --- |
| `frelora` | The public site | HTML, CSS and JavaScript |
| `frelora-accounts-test` | The same site plus the server, the database and the working admin, on this computer only | TypeScript, Node.js, PostgreSQL (PGlite) |
| `frelora-admin-preview` | The source of the admin screens | React, TypeScript, Vite |

## Install, once

1. Install the LTS version of Node.js from https://nodejs.org (22.18 or newer).
2. In VS Code, open Terminal > New Terminal and type `npm run setup`.

## Start

Type `npm start`, and leave the terminal open. Press Ctrl and C to stop.

- Site: http://localhost:4300/
- Tracking: http://localhost:4300/tracking.html (the code to try is `FRL-EXAMPLE`)
- Admin: http://localhost:4300/admin/

The first time, the browser opens "Set up the admin". Choose a name, an email and a password of 12 or more characters. If you forget the password, type `npm run new-admin`.

If it says that it is already running, close the other START window first.

## Edit

- **Texts, phone number and opening hours:** `assets/js/i18n.js`, in six languages.
- **Look:** `assets/css/style.css`.
- **What the pages do:** `assets/js/main.js`. Speeds and routes of the map are under MAP SPEED and SAMPLE ROUTES.
- **A page:** its `.html` file. Refresh the browser to see the change.
- **Admin screens:** `frelora-admin-preview/src`. `npm run admin` shows them while you edit, and `npm run admin:build` puts them into the server's `admin` folder. Don't edit that folder by hand.
- **Server:** `frelora-accounts-test/src`. Stop and start again after a change, then type `npm test`.

`frelora` and `frelora-accounts-test/site` are two copies of the site, so make a change in both. Only `tracking.html`, `main.js`, `i18n.js` and `style.css` differ a little, because the test has the example shipment.

## Security policy

Every page allows scripts from its own folder only. A script written inside a page, or loaded from another site, won't run. Put scripts in `assets/js`, and libraries in `assets/lib`. To allow another site for pictures or data, add it to the `Content-Security-Policy` line at the top of each page.

## Keep out of the folder you share

`node_modules` and `frelora-accounts-test/data` (saved customers and the admin) are made on each computer. They are listed in `.gitignore`.
