Frelora admin: design preview
=============================
Built with React and TypeScript. It fits phones, tablets and computers.

To look at it: open "Open the preview.html" with a double click.

It is a design only. The lists are empty, pressing save changes nothing,
and it is not connected to the site, the accounts test or any database.

For a developer (Node.js 22.12 or newer):
  npm install       once
  npm run dev       opens http://localhost:4400 and updates as files change
  npm run build     checks the types and writes dist/index.html, one single file
  npm run build:test   writes the working admin into ../frelora-accounts-test/admin

Where things are, in src:
  data.ts       the choices in the forms
  parts.tsx     building blocks every screen shares (table, filters, search, labels)
  screens.tsx   overview, shipments, one shipment, customers, add customer, quote requests, change record
  clock.tsx     the running New York date and time
  App.tsx       the side menu, the "Design preview" label and the message
  form.tsx      what every form shares
  live.ts, live-screens.tsx   the working admin of the accounts test. Left out of the preview
  styles.css    the look, taken from the Frelora site, and the phone and tablet layout
  fonts/        the site's fonts, kept here so they always load
