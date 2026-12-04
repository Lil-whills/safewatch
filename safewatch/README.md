# SafeWatch

SafeWatch is a responsive, frontend-only demonstration of anonymous community safety reporting and a separate simulated administrative review portal. All records are fictional prototype data and remain in the current browser profile.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Demo administrator

- Email: `admin@safewatch.demo`
- Password: `SafeWatch@2026`

Authentication is simulated in localStorage. Do not use this prototype or its credentials for real reports or production access.

## Features

- Public landing page, anonymous four-step report form, reference-based tracking, safety notices, resources, about page, and FAQ.
- Admin dashboard, report filtering and investigation workspace, private notes, status history, fictional officer assignment, follow-up actions, analytics, announcement publishing, activity log, and demo data reset.
- Shared localStorage data keeps admin changes reflected in public tracking and published notices reflected on the public updates page.
- Seeded illustrative reports, officers, announcements, and activity.

## Build and lint

```sh
npm run build
npm run lint
```

## Prototype limitations and safety

This is not an official police reporting channel or emergency response service. Reports are not transmitted to police or any agency. Browser localStorage is not secure: people with access to the browser profile can inspect or modify the data. The simulated admin guard is not production authentication. Image attachments are limited to three files of 1 MB each and are stored as browser data URLs, not in secure evidence storage.

A production service would need a secure backend, real authentication and authorization, encrypted transport and storage, protected evidence handling, audit controls, abuse prevention, and appropriate retention policies. Contact appropriate local emergency services when someone is in immediate danger.
