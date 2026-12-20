# Chattr

A responsive one-to-one messenger built from the [Small Town Coder tutorial](https://www.youtube.com/watch?v=uosSnR_3MB8) demo and architecture. This is an independent implementation. Sign in with a six-digit code, find another user with **+**, and send text or photos. The conversation list shows unread counts. Presence, typing indicators, display names and read receipts update over Socket.IO.

## Clerk email authentication

Use Node.js 24 or newer. If you already have a configured .env, keep it. Otherwise copy .env.example to .env and supply the development publishable key and secret key from your own [Clerk dashboard](https://dashboard.clerk.com/). Enable email codes for sign-up and sign-in. Only the public key goes to React. Keep .env private.

```sh
npm ci
PORT=3100 npm run dev
```

Open [Chattr](http://127.0.0.1:3100). Choose Sign up for a new account or Sign in for an existing one. Clerk handles email delivery. Chat requests and Socket.IO connections use Clerk session tokens. Use CLERK_ORIGINS to list your exact frontend origins. The standalone Clerk store is .data/clerk.json and does not import demo accounts. Profiles are tied to the Clerk user ID.

With both keys configured, Clerk replaces the custom OTP endpoints. The Mailpit, RabbitMQ, Turnstile and OTP quota instructions below apply only to the alternate email flow. Rebuild Compose after changing the environment. Use production Clerk credentials and HTTPS before public deployment.

## Run locally without Clerk

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000 and enter an email address. Read the code from the server terminal. Open a private window with a second address to test chat. Local mode binds to loopback, writes users and messages to .data/chat.json and keeps codes and sessions in memory. Restarting signs everyone out. Rebuild after editing React files.

For a single-user demo on macOS or Linux, run `LOCAL_DEMO=1 PORT=3100 npm run dev` and visit http://127.0.0.1:3100. This mode displays the code on screen and uses a separate .data/demo.json file. Anyone with access to the demo can sign in as any demo account. Use test data only and never expose this mode publicly.

## Run the microservices

Stop the local server first and start Docker Desktop.

```sh
docker compose up --build -d
```

Open http://127.0.0.1:3000 and get the email from [Mailpit](http://127.0.0.1:8025). The default setup keeps mail on your machine. To deliver real email, configure Turnstile below and set SMTP_URL and MAIL_FROM in a local .env file. URL-encode SMTP credentials. Run `docker compose down` to stop the stack. The MongoDB volume retains chat data.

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

With the Clerk development server running on port 3100, use `node --env-file=.env tests/clerk.mjs --signup` once to create the reserved QA account. Omit `--signup` on subsequent runs. It checks API rejection of invalid tokens, sign-in, chat access and logout. Use the legacy Compose test below only with Clerk disabled.

After `npm run build`, run `npm test` with Chrome installed. The browser test uses an isolated temporary directory and port 38576. With the default Compose stack running, `TEST_STACK=1 npm test` also checks mail delivery, code replay rejection and session persistence across services. It creates a test account in MongoDB. To test cross-replica presence and typing with temporary sessions, run the following on a local development stack.

```sh
docker compose exec -T chat node --input-type=module < tests/replicas.mjs
```

## Hosting considerations

The Compose defaults are for development. Before public hosting, configure HTTPS and WebSocket forwarding with the original Host header, set SECURE_COOKIE=true, provision private authenticated databases and a strong QUEUE_PASSWORD, and restrict access to Mailpit. Add monitoring and protect the proxy at the network edge. The app currently loads full message history including inline images up to 2 MB each. For large histories use pagination and private object storage. Messages are stored without end-to-end encryption.
