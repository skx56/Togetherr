# Chattr

Chattr is a one-to-one messenger with passwordless sign-in, image sharing, typing indicators, online presence and read receipts. Open two browser profiles, sign in with different accounts and choose **New chat** to start a conversation.

A message takes two paths. Express saves it to MongoDB through an HTTP request. Socket.IO then delivers it to connected devices, including devices served by another chat replica. A reconnecting browser retrieves its history from MongoDB.

[Run locally](#run-locally) · [Architecture](#high-level-design) · [Message flow](#message-delivery) · [Data model](#data-model) · [Deployment](#deploy-a-preview) · [Tests](#verification)

## Run locally

Install Docker with Compose. For hosted email login, add `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to a private `.env` file. Use an instance with email verification enabled. See [.env.example](.env.example) for optional settings.

```sh
docker compose up --build -d
docker compose ps
```

Open [Chattr](http://127.0.0.1:3100). Stop with `docker compose stop` and resume with `docker compose start`. The named MongoDB volume retains messages.

| Configuration | Sign-in experience |
| --- | --- |
| Both Clerk keys set | Clerk handles email verification and enabled social providers. The chat service verifies session tokens. |
| Both keys empty | The User Service issues a six-digit code and RabbitMQ delivers the job to the mail worker. For local testing, open [Mailpit](http://127.0.0.1:8025) and copy the newest code. Anyone with local inbox access can read these messages. |
| Custom SMTP in Compose | Set `SMTP_URL`, `MAIL_FROM` and the Turnstile keys. Restrict the widget to the intended hostname. |

Each provider has its own account identifiers. Switching providers can create a separate profile for the same email address.

## High-level design

The full Compose deployment runs nine containers. The browser uses one origin for React, HTTP and Socket.IO. Nginx resolves service addresses through Docker DNS.

```mermaid
flowchart TB
  A[Browser A] --> N
  B[Browser B] --> N
  N["Nginx · port 3100"]
  subgraph Pool["Chat service · Express and Socket.IO"]
    C1[Replica 1]
    C2[Replica 2]
  end
  N -->|"HTTP and socket.io"| C1
  N -->|"HTTP and socket.io"| C2
  C1 <--> R[("Redis · Pub/Sub and sessions")]
  C2 <--> R
  C1 --> M[("MongoDB · users and messages")]
  C2 --> M
  C1 --> K[Clerk]
  C2 --> K
  subgraph OTP["Optional email code flow"]
    U[User Service] --> Q[(RabbitMQ)]
    Q --> W[Mail worker]
    W --> I[Mailpit or SMTP]
  end
  N -.->|"/api/auth/"| U
  U --> M
  U --> R
```

Nginx uses IP affinity to keep requests for a Socket.IO polling session on one replica and forwards WebSocket upgrades. Redis distributes room events between replicas. MongoDB holds the durable conversation history. Clerk and the local OTP service are alternative sign-in paths. RabbitMQ carries email jobs only.

## Low-level design

| Module | Responsibility |
| --- | --- |
| [React client](src/main.jsx) | Loads the provider, signs in, merges messages by ID and tracks the selected chat, unread counts and typing state. |
| [Gateway](nginx.conf) | Routes `/api/auth/` to the User Service, strips that prefix and forwards all other paths to the chat pool. |
| [Chat service](services/server.js) | Serves React, authenticates HTTP and socket connections, checks recipients, persists messages and emits events. |
| [Identity](services/clerk.js) | Checks token signature and allowed origin, verifies the active session and primary email, and resolves the internal user ID. |
| [Storage](services/store.js) | Reads and writes profiles, messages and expiring session records. |
| [Auth](services/auth.js) and [protection](services/protection.js) | Validate email, check Turnstile when configured, enforce quotas, issue codes and set session cookies. |
| [Queue](services/queue.js) and [worker](services/mail.js) | Publish persistent jobs to the durable codes queue, deliver email through Nodemailer and acknowledge delivery to the broker. |

### Sign-in and connection lifecycle

```mermaid
sequenceDiagram
  actor User
  participant UI as React
  participant ID as Clerk
  participant Chat as Chat replica
  participant R as Redis
  participant DB as MongoDB
  UI->>Chat: GET /api/provider
  Chat-->>UI: Publishable key
  User->>UI: Sign in
  UI->>ID: Complete verification
  ID-->>UI: Session token
  UI->>Chat: GET /api/state with bearer token
  Chat->>Chat: Verify token and authorized origin
  Chat->>R: Look up session identity
  opt Cache miss
    Chat->>ID: Verify active session and primary email
    Chat->>DB: Find or create profile by Clerk subject
    Chat->>R: Cache identity for 55 seconds
  end
  Chat->>DB: Load directory and participant history
  Chat-->>UI: Profile, contacts, messages and online IDs
  UI->>Chat: Socket.IO handshake with token
  Chat->>Chat: Authenticate and join user and session rooms
  Chat-->>UI: Presence and directory events
```

The chat service rechecks each socket session every 60 seconds. Clerk handles sign-out in hosted mode. In cookie mode, logout removes the Redis session and disconnects sockets in that session room. Every connection triggers a state refresh to recover missed events.

### Message delivery

```mermaid
sequenceDiagram
  participant A as Sender
  participant X as Replica 1
  participant DB as MongoDB
  participant R as Redis adapter
  participant Y as Replica 2
  participant B as Recipient
  A->>X: POST /api/send with recipient, text and optional image
  X->>X: Authenticate, validate and assign UUID
  X->>DB: Insert message with seen false
  DB-->>X: Write acknowledged
  X-->>A: Emit message to sender room
  X->>R: Publish room event
  X-->>A: HTTP 200 with saved message
  R->>Y: Forward message event
  alt Recipient connected
    Y-->>B: Emit message to recipient room
  else Recipient offline
    B->>Y: GET /api/state on reconnect
    Y->>DB: Fetch participant history
    Y-->>B: Include missed messages
  end
  B->>Y: POST /api/read when conversation is visible
  Y->>DB: Mark incoming messages from A as seen
  Y->>R: Publish read event
  R->>X: Forward receipt
  X-->>A: Update read indicators
```

The sender may receive the same message through HTTP and Socket.IO. The client merges both copies by UUID. A successful HTTP response confirms storage. A read receipt requires a separate request from the recipient. HTTP requests can reach either replica independently of the socket connection.

### Optional OTP pipeline

```mermaid
sequenceDiagram
  participant UI as Browser
  participant U as User Service
  participant R as Redis
  participant Q as RabbitMQ
  participant W as Mail worker
  participant M as SMTP
  UI->>U: POST /api/auth/send-otp
  U->>U: Validate email and configured CAPTCHA
  U->>R: Reserve IP and email quotas and store OTP
  U->>Q: Publish email job
  Q-->>U: Publisher confirm
  U-->>UI: Code queued and inbox type
  Q->>W: Deliver one job
  W->>M: Send verification email
  M-->>W: Accepted
  W->>Q: Acknowledge job
  UI->>U: POST /api/auth/login with code
  U->>R: Consume code and check expiry
  U->>U: Resolve user in MongoDB
  U->>R: Store session for seven days
  U-->>UI: Set HttpOnly session cookie
```

The code and queued job expire after five minutes. Redis enforces separate rolling limits for requests and verification, each capped at five per IP and per normalized email in 15 minutes. A 30-second cooldown applies to resends. The worker retries a failed delivery once. A broker confirmation means the queue accepted the job. SMTP acceptance and inbox delivery happen later.

## Data model

```mermaid
erDiagram
  USER ||--o{ MESSAGE : sends
  USER ||--o{ MESSAGE : receives
  USER {
    string id PK
    string email UK
    string name
  }
  MESSAGE {
    string id PK
    string from FK
    string to FK
    string text
    string image
    number time
    boolean seen
  }
```

These are application-level IDs and relationships. MongoDB also assigns an internal object ID. The unique user email field holds a normalized address in OTP mode or a Clerk subject prefixed with `clerk:` in hosted mode. The directory exposes only ID and name. A conversation consists of messages exchanged by two user IDs, ordered by server timestamp. The client derives the preview and unread badge from those messages.

| Redis record | Lifetime |
| --- | --- |
| `clerk:<session ID>` | 55 seconds |
| `session:<token>` | Seven days |
| `otp:<email>` | Five minutes or successful consumption |
| `cooldown:<email>` | 30 seconds |
| `limit:<action>:ip:<address>` and `limit:<action>:email:<email>` | Rolling 15-minute windows |

## HTTP and real-time interfaces

All POST requests use JSON. Authenticated routes derive the sender from the verified session.

| Method and route | Input | Result |
| --- | --- | --- |
| GET `/api/provider` | Public | Active provider configuration |
| GET `/api/state` | Session | User, directory, complete message history and online IDs |
| POST `/api/send` | `to`, `text`, optional `image` | Saved message with UUID, timestamp and read state |
| POST `/api/read` | `to` identifies the peer | Marks unseen incoming messages from that peer as read |
| POST `/api/profile` | `name` | Updates a display name of up to 40 characters |
| POST `/api/logout` | Cookie session | Invalidates the session and clears the cookie |
| GET `/api/auth/config` | OTP mode | Public Turnstile configuration |
| POST `/api/auth/send-otp` | Email and configured CAPTCHA | Queues a code. Aliases include `/register` and `/send` under the auth prefix. |
| POST `/api/auth/login` | Email, code and configured CAPTCHA | Creates a session. Also available as `/api/auth/verify`. |

The composer supports 4,000 characters and image uploads up to 2 MB. Images travel as data URLs within a 3 MB JSON body limit. The service returns 400 for invalid messages, 401 for unauthorized access, 403 for rejected CAPTCHA and 429 with Retry-After when a quota is exhausted.

| Socket.IO event | Direction | Purpose |
| --- | --- | --- |
| `message` | Server to both user rooms | Append the stored message on every connected device |
| `read` | Server to both user rooms | Mark messages seen for a sender and recipient pair |
| `typing` | Client to server to peer | Show a transient indicator that clears after 1.5 seconds |
| `online` | Server to all clients | Publish unique user IDs from connected sockets |
| `people` | Server to all clients | Refresh display names and the directory |

## Scaling and failure handling

Run `docker compose up -d --scale chat=3` to add a third replica. IP affinity can concentrate clients behind a shared NAT on one replica.

| Scenario | Current behavior | Next improvement |
| --- | --- | --- |
| Replica disconnect | The client reconnects and refreshes state | Add incremental catch-up with a message cursor |
| Redis event lost after a database write | The next state refresh recovers the saved message | Add a durable outbox for replay |
| Sender retries a timed-out POST | A retry can produce a second UUID | Accept a client-generated idempotency key |
| Long conversations | State loads full history and inline images | Paginate by timestamp, index sender and recipient queries, and move media to private object storage |
| Large online population | Presence reads sockets across replicas and broadcasts a full list | Track per-user connection counts and send changes |

Messages are stored without end-to-end encryption. For public hosting, use HTTPS, restricted origins, private authenticated databases and protected credentials. Keep Mailpit local.

## Deploy a preview

[Create a Render Blueprint](https://dashboard.render.com/blueprint/new) from this repository using [render.yaml](render.yaml). Grant access to the repository and enter both Clerk keys in Render. The service reads its allowed origin from the generated Render URL. For a custom domain, set `CLERK_ORIGINS` to its full HTTPS origin.

The free preview serves React, the HTTP API and Socket.IO in one Node process. It uses temporary filesystem storage and in-memory sessions. Data can disappear on restart or redeployment. The service can sleep after inactivity. Use test accounts. The full Compose architecture above requires MongoDB and Redis for shared state.

## Verification

With Node.js 24 and Chrome installed, run `npm ci`, `npm run build` and `npm test`. The browser suite exercises two independent clients, unread state, image sharing, persistence, profile edits and logout.

- **Clerk** — Run `node --env-file=.env tests/clerk.mjs` against the local Clerk stack. Add `--signup` once for a fresh development instance.
- **Local email** — Run `TEST_STACK=1 npm test` against the Mailpit stack to check queue delivery, code replay rejection and the authenticated socket handshake.
- **Two replicas** — Run the following from the repository root to verify cross-replica presence and typing.

```sh
docker compose exec -T chat node --input-type=module < tests/replicas.mjs
```
