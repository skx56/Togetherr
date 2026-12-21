# Chattr

A responsive one-to-one messenger built from the [Small Town Coder tutorial](https://www.youtube.com/watch?v=uosSnR_3MB8) demo and architecture. This is an independent implementation. Sign in with a six-digit code, find another user with **New chat**, and send text or photos. The conversation list shows unread counts. Presence, typing indicators, display names and read receipts update over Socket.IO.

## Run Chattr

Start Docker Desktop, then run the following in the project folder.

```sh
docker compose up --build -d
```

With VITE_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY configured in .env, open [Chattr](http://127.0.0.1:3100) and sign up or sign in using Clerk. Clerk handles email delivery. Chat access uses verified Clerk sessions. Existing local OTP accounts have separate identities.

For the optional RabbitMQ mail flow, leave both Clerk keys empty and recreate the stack. Open [Chattr](http://127.0.0.1:3100) and enter a test email address. Select **Open local inbox** and read the newest Chattr message addressed to you in [Mailpit](http://127.0.0.1:8025). Paste its six-digit code into Chattr. Use a private window and a second address to try messaging. Mailpit captures all outgoing mail locally. Anyone who can open that inbox can read the codes, so only use test accounts.

The default setup needs no cloud credentials or payment. `npm start` runs the same Compose command. Run `docker compose stop` to stop the stack. The MongoDB volume retains chat data. Previous Clerk and standalone demo accounts are separate and are not imported.

To deliver to real inboxes, set SMTP_URL and MAIL_FROM in a private .env file and configure Turnstile below. URL-encode SMTP credentials. Run `docker compose up -d --build` after changes.

For an isolated developer preview without Docker, use Node.js 24 or newer, `npm ci` and `npm run local`. This separate preview uses port 3000, .data/chat.json and terminal codes without RabbitMQ.

## Architecture

- Nginx is the only app entry point. It routes /api/auth/ to the User Service and uses ip_hash for sticky connections to two Express chat replicas. Each serves React and shares Socket.IO events via Redis Pub/Sub. Cluster-wide presence uses fetchSockets().
- The user service issues single-use codes with a five-minute expiry, a resend delay and five attempts. Redis holds codes and seven-day sessions. MongoDB stores profiles and messages.
- RabbitMQ queues email jobs. A separate Nodemailer worker delivers them to SMTP.

## Auth protection

Copy .env.example to .env. Add both widget keys from [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/), limit the widget to your domain and set TURNSTILE_HOSTNAME to the expected hostname without a port. Recreate the stack with `docker compose up -d --build`. Only the public site key reaches React. For standalone mode, export the variables in your shell before starting Node.

With no keys, the terminal and local Mailpit demos run without CAPTCHA. External SMTP in Compose, secure cookies or production mode require both keys. Use genuine widget keys for public traffic. Each submission needs a fresh token. Validation errors stop the request before OTP generation or queue publication.

- POST /api/auth/register or /api/auth/send-otp with email and captcha to request a code. The legacy /send action shares this quota.
- POST /api/auth/login with email, code and captcha to verify and sign in. First verification creates the account. The legacy /verify action shares this quota.
- Redis enforces five requests per rolling 15 minutes for each IP and each normalized email, separately for issuance and verification. A 30-second cooldown also applies per recipient. HTTP 429 includes Retry-After in seconds. Standalone mode uses memory.

## Scaling

Run `docker compose up -d --scale chat=3` to add a third replica. Nginx refreshes Docker DNS and passes WebSocket upgrades. IP affinity can concentrate clients behind a shared NAT. Nginx overwrites X-Forwarded-For with the connecting address. Keep the User Service private. If another proxy fronts Nginx, configure real IP handling only for that trusted proxy.

## Tests

After `npm run build`, run `npm test` with Chrome installed. The browser test uses an isolated temporary directory and port 38576. With the default Compose stack running, `TEST_STACK=1 npm test` also checks mail delivery, code replay rejection and session persistence across services. It creates a test account in MongoDB. To test cross-replica presence and typing with temporary sessions, run the following on a local development stack.

```sh
docker compose exec -T chat node --input-type=module < tests/replicas.mjs
```

## Hosting considerations

The Compose defaults are for development. Before public hosting, configure HTTPS and WebSocket forwarding with the original Host header, set SECURE_COOKIE=true, provision private authenticated databases and a strong QUEUE_PASSWORD, and restrict access to Mailpit. Add monitoring and protect the proxy at the network edge. The app currently loads full message history including inline images up to 2 MB each. For large histories use pagination and private object storage. Messages are stored without end-to-end encryption.
