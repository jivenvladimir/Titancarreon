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
- Firestore-backed client, booking, project status, payment, questionnaire, contract, notification, gallery, and profile data
- Persisted questionnaire and profile updates
- Authenticated private media endpoint with short-lived Firebase Storage URLs
- Admin inquiry states, project updates, availability controls, payment status/checkout links, and gallery publishing
- Flat top-level Firestore collections; no subcollections

Email delivery, payment checkout creation, and video transcoding are provider adapters: the product workflows and data fields are complete, but vendor credentials/webhooks are intentionally connected only during production Firebase setup.

## Portal data model

The platform uses flat collections including `inquiries`, `bookingRequests`, `availability`, `clients`, `clientInvites`, `bookings`, `projects`, `payments`, `questionnaires`, `contracts`, `notifications`, `galleries`, and `galleryItems`. Every record carries `studioId` plus the relevant `clientId`, `bookingId`, `projectId`, or `galleryId`. Browser access to Firestore and Storage is denied; authenticated Next.js server routes validate ownership or studio role before reading or writing data.

The original static HTML concepts remain in the repository as design references during migration.
