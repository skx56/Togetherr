# RelayChat

A responsive one-to-one messenger built from the [Small Town Coder tutorial](https://www.youtube.com/watch?v=uosSnR_3MB8) demo and architecture. This is an independent implementation. Sign in with a six-digit code, find another user with **+**, and send text or photos. The conversation list shows unread counts. Presence, typing indicators, display names and read receipts update over Socket.IO.

## Run locally

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000 and enter an email address. Read the code from the server terminal. Open a private window with a second address to test chat. Local mode binds to loopback, writes users and messages to .data/chat.json and keeps codes and sessions in memory. Restarting signs everyone out. Rebuild after editing React files.

## Run the microservices

Stop the local server first and start Docker Desktop.

```sh
docker compose up --build -d
```

Open http://127.0.0.1:3000 and get the email from [Mailpit](http://127.0.0.1:8025). The default setup keeps mail on your machine. To deliver real email, set SMTP_URL and MAIL_FROM in a local .env file. URL-encode SMTP credentials. Run `docker compose down` to stop the stack. The MongoDB volume retains chat data.

- The Express chat service serves React, forwards authentication requests and uses Socket.IO rooms for live updates.
- The user service issues single-use codes with a five-minute expiry, a resend delay and five attempts. Redis holds codes and seven-day sessions. MongoDB stores profiles and messages.
- RabbitMQ queues email jobs. A separate Nodemailer worker delivers them to SMTP.

## Tests

After `npm run build`, run `npm test` with Chrome installed. The browser test uses an isolated temporary directory and port 38576. With the default Compose stack running, `TEST_STACK=1 npm test` also checks mail delivery, code replay rejection and session persistence across services. It creates a test account in MongoDB.

## Hosting considerations

The Compose defaults are for development. Before public hosting, configure HTTPS and WebSocket forwarding with the original Host header, set SECURE_COOKIE=true, provision private authenticated databases and a strong QUEUE_PASSWORD, and restrict access to Mailpit. Add IP-based abuse controls and monitoring. The app currently loads full message history including inline images up to 2 MB each. For large histories use pagination and private object storage. Presence assumes one chat process. Messages are stored without end-to-end encryption.
