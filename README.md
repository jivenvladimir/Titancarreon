# Titan Carreon Productions

The client-approved Concept 04 cinematic editorial design, migrated to Next.js App Router and TypeScript.

## Development

```bash
npm install
npm run emulators
```

In another terminal, seed the local Firebase project and start Next.js:

```bash
npm run seed
npm run dev
```

Open `http://localhost:3000/login` and use either development account printed by the seed command. Local Auth, Firestore, and Storage use the same application code as production.

- Public website: `/`
- Booking request: `/book`
- Client portal: `/portal`
- Studio admin: `/admin`

## Verification

```bash
npm run typecheck
npm run build
```

## Implemented workflows

- Concept 04 production homepage
- Responsive navigation and mobile menu
- Mobile/Safari-friendly ambient video playback
- Full-screen film player
- Interactive service collections
- Service-to-inquiry prefill
- Persisted public inquiry pipeline
- Live availability lookup with transactional 72-hour date holds and double-booking protection
- Admin approval that atomically creates the client, booking, project, payments, questionnaire, contract, notification, invitation, and booked date
- One-time client activation and secure email/password access
- Privacy page and redirects from legacy public URLs
- Firebase email/password authentication with secure HTTP-only session cookies
- Firestore-backed client, booking, project status, payment, invoice, questionnaire, contract, notification, gallery, and profile data
- Persisted questionnaire and profile updates
- Authenticated private media endpoint with short-lived Firebase Storage URLs
- Admin inquiry states, project updates, availability controls, manual bank-transfer confirmation, and gallery publishing
- Flat top-level Firestore collections; no subcollections

Email delivery and video transcoding are provider adapters. Payments currently use direct bank transfer and are confirmed manually by the studio.

## Portal data model

The platform uses flat collections including `inquiries`, `bookingRequests`, `availability`, `clients`, `clientInvites`, `bookings`, `projects`, `payments`, `paymentMethods`, `questionnaires`, `contracts`, `notifications`, `emailDeliveries`, `galleries`, and `galleryItems`. Every record carries `studioId` plus the relevant `clientId`, `bookingId`, `projectId`, or `galleryId`. Browser access to Firestore and Storage is denied; authenticated Next.js server routes validate ownership or studio role before reading or writing data.

## Production services

Set the Firebase values plus `NEXT_PUBLIC_APP_URL=https://titancarreonfilms.com`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and a strong `CRON_SECRET` in the production environment. Payment options are managed in `/admin/payments`, saved to the flat `paymentMethods` Firestore collection, and shown only inside authenticated client portals when active.

Vercel calls `/api/cron/payment-reminders` daily at 22:00 UTC. The secured job creates due-date or overdue portal notifications and sends email reminders 14, 7, 3, and 0 days before a payment, then 1, 7, and 14 days after. Every attempt is recorded in `emailDeliveries` so repeated scheduler calls do not duplicate messages. Each instalment also has a protected printable invoice under `/portal/invoices/[paymentId]`.

Private delivery files upload directly to Firebase Storage through short-lived signed URLs. Apply the supplied CORS policy to the production bucket after replacing its domain list if needed:

```bash
gcloud storage buckets update gs://YOUR_BUCKET --cors-file=firebase-storage-cors.json
```

Firebase Storage browser rules remain denied; client downloads are authorized by the server and use short-lived signed URLs.

The original static HTML concepts remain in the repository as design references during migration.
