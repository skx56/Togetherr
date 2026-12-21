import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
  Inbox,
  SquarePen,
  ExternalLink,
  Smile,
  MessagesSquare,
  LogOut,
  Send,
  Paperclip,
  X,
  Check,
  CheckCheck,
  Save,
  Search,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/bricolage-grotesque/index.css";
import friends from "./friends.svg";
import mark from "./mark.svg";
import "./style.css";
function Brand() {
  return (
    <div className="brand">
      <img src={mark} alt="" />
      Chattr
    </div>
  );
}
function timeLabel(time) {
  return new Date(time).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
let tokenForRequest;
const socket = io({
  autoConnect: false,
  auth: async (callback) => callback({ token: await tokenForRequest?.() }),
});
async function api(path, body) {
  const headers = {};
  if (tokenForRequest)
    headers.Authorization = "Bearer " + (await tokenForRequest());
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch("/api/" + path, {
    headers,
    method: body ? "POST" : "GET",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw Error(await res.text());
  return res.json();
}
function Login({ enter }) {
  const [email, E] = useState(""),
    [verify, V] = useState(false),
    [error, F] = useState(""),
    [busy, B] = useState(false),
    [wait, W] = useState(0);

  const [delivery, setDelivery] = useState("");
  const boxes = useRef([]);
  const challenge = useRef(null);
  const [captcha, setCaptcha] = useState(null);
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let disposed = false,
      widget;
    function fail() {
      if (disposed) return;
      setFailed(true);
      setCaptcha(null);
      F("Security check unavailable.");
    }
    api("auth/config")
      .then(({ siteKey }) => {
        if (disposed) return;
        if (!siteKey) return setCaptcha("");
        function render() {
          if (disposed) return;
          widget = window.turnstile.render(challenge.current, {
            sitekey: siteKey,
            size: "flexible",
            theme: "light",
            callback: (token) => {
              if (!disposed) setCaptcha(token);
            },
            "expired-callback": () => {
              if (!disposed) setCaptcha(null);
            },
            "error-callback": fail,
          });
        }
        if (window.turnstile) return render();
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.onload = render;
        script.onerror = fail;
        document.head.appendChild(script);
      })
      .catch(fail);
    return () => {
      disposed = true;
      if (widget != null) window.turnstile.remove(widget);
    };
  }, [attempt]);
  function resetChallenge() {
    setFailed(false);
    setCaptcha(null);
    retry((x) => x + 1);
  }
  useEffect(() => {
    if (wait) {
      const t = setTimeout(() => W(wait - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [wait]);
  async function submit(check) {
    if (busy || captcha === null) return;
    B(true);
    F("");
    try {
      if (check) {
        await api("auth/login", {
          captcha,
          email,
          code: boxes.current.map((b) => b?.value).join(""),
        });
        await enter();
      } else {
        const result = await api("auth/send-otp", { email, captcha });
        setDelivery(result.delivery);
        boxes.current.forEach((box) => {
          if (box) box.value = "";
        });
        boxes.current[0]?.focus();
        V(true);
        W(30);
      }
    } catch (e) {
      F(e.message);
    } finally {
      resetChallenge();
      B(false);
    }
  }
  return (
    <main className="auth">
      <section className="poster">
        <Brand />
        <div className="scene">
          <img src={friends} alt="" />
          <h2>
            Better{" "}
            <em>
              together.
              <svg viewBox="0 0 250 19" aria-hidden="true">
                <path
                  d="M4 16 Q95 -4 245 11 Q160 9 108 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </h2>
        </div>
      </section>
      <section className="access">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            submit(verify);
          }}
        >
          {verify && (
            <button
              type="button"
              className="back"
              aria-label="Change email"
              onClick={() => {
                V(false);
                F("");
              }}
            >
              <ArrowLeft />
            </button>
          )}
          <div className="logo">{verify ? <Inbox /> : <Mail />}</div>
          <h1>{verify ? "Check your inbox" : "Welcome to Chattr"}</h1>
          <p>
            {!verify ? (
              "Sign in or create an account with your email."
            ) : delivery === "terminal" ? (
              "Find your six-digit code in the server terminal."
            ) : delivery === "mailpit" ? (
              <>
                Your code for <strong>{email}</strong> goes to the local inbox
                on this Mac, not your personal email.
              </>
            ) : (
              <>
                We sent a six-digit code to <strong>{email}</strong>.
              </>
            )}
          </p>
          {verify && delivery === "mailpit" && (
            <a
              className="inbox"
              target="_blank"
              rel="noreferrer"
              href="http://127.0.0.1:8025/"
            >
              <Inbox />
              Open local inbox
              <ExternalLink />
            </a>
          )}
          {verify ? (
            <>
              <label htmlFor="otp-0">Enter your 6-digit code</label>
              <section className="digits">
                {Array.from({ length: 6 }, (_, i) => (
                  <input
                    key={i}
                    id={"otp-" + i}
                    aria-label={"Digit " + (i + 1)}
                    onFocus={(e) => e.target.select()}
                    required
                    autoFocus={!i}
                    ref={(el) => (boxes.current[i] = el)}
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !e.target.value)
                        boxes.current[i - 1]?.focus();
                    }}
                    onChange={(e) => {
                      const digits = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6 - i);
                      e.target.value = "";
                      [...digits].forEach(
                        (d, j) => (boxes.current[i + j].value = d),
                      );
                      boxes.current[Math.min(5, i + digits.length)].focus();
                    }}
                  />
                ))}
              </section>
            </>
          ) : (
            <label>
              Email address
              <span className="field">
                <Mail />
                <input
                  autoComplete="email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => E(e.target.value.trim())}
                />
              </span>
            </label>
          )}
          <div ref={challenge} />
          {failed && (
            <button type="button" onClick={resetChallenge}>
              Retry security check
            </button>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary wide" disabled={busy || captcha === null}>
            {busy
              ? "Please wait…"
              : verify
                ? "Verify"
                : "Send verification code"}{" "}
            <ArrowRight />
          </button>
          {verify && (
            <footer>
              Didn't receive the code?
              <button
                type="button"
                disabled={busy || !!wait || captcha === null}
                onClick={() => submit(false)}
              >
                {wait ? "Resend in " + wait + "s" : "Resend code"}
              </button>
            </footer>
          )}
          {!verify && (
            <small className="note">
              <LockKeyhole />
              Password-free sign-in with a one-time code
            </small>
          )}
        </form>
      </section>
    </main>
  );
}
function Avatar({ active, name = "" }) {
  const letters =
    name
      .trim()
      .split(/[ ._-]+/)
      .filter(Boolean)
      .map((s) => Array.from(s)[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";
  return (
    <span
      aria-hidden="true"
      className="avatar"
      style={{
        background: ["#fcd7a8", "#fed6e5", "#caf0d7", "#dbceff", "#bfe3fc"][
          (name.charCodeAt(0) || 0) % 5
        ],
      }}
    >
      {letters}
      {active && <i />}
    </span>
  );
}
function Chat({ initial, signOut }) {
  const { id, email } = initial;
  const [people, P] = useState(initial.people),
    [messages, M] = useState(initial.messages),
    [online, O] = useState(initial.online),
    [peer, S] = useState(null),
    [find, D] = useState(false),
    [query, Q] = useState(""),
    [profile, H] = useState(false),
    [error, F] = useState(""),
    [typing, T] = useState(null),
    [photo, A] = useState(""),
    [text, B] = useState(""),
    [sending, G] = useState(false),
    [zoom, Z] = useState(""),
    [emojis, showEmojis] = useState(false);
  const list = useRef(),
    file = useRef(),
    timer = useRef();
  const me = people.find((p) => p.id === id),
    other = people.find((p) => p.id === peer);
  const thread = (who) =>
    messages.filter((m) => m.from === who || m.to === who);
  const append = (m) =>
    M((old) => (old.some((x) => x.id === m.id) ? old : [...old, m]));
  useEffect(() => {
    socket.on("connect", () =>
      api("state")
        .then((s) => {
          M(s.messages);
          O(s.online);
          P(s.people);
        })
        .catch((e) => F(e.message)),
    );
    socket
      .on("people", P)
      .on("online", O)
      .on("message", append)
      .on("typing", (who) => {
        T(who);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => T(null), 1500);
      });
    socket.on("read", ({ from, to }) =>
      M((old) =>
        old.map((m) =>
          m.from === from && m.to === to ? { ...m, seen: true } : m,
        ),
      ),
    );
    socket.on("disconnect", (reason) => {
      if (reason === "io server disconnect") location.reload();
      else O([]);
    });
    socket.connect();
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, []);
  const current = thread(peer),
    last = current.at(-1);
  function bottom() {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }
  useEffect(() => {
    bottom();
    const mark = () => {
      if (
        !document.hidden &&
        !profile &&
        current.some((m) => m.from === peer && !m.seen)
      )
        api("read", { to: peer }).catch((e) => F(e.message));
    };
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [peer, last?.id, profile]);
  function choose(who) {
    S(who);
    showEmojis(false);
    D(false);
    Q("");
    B("");
    A("");
    F("");
  }
  async function send(e) {
    e.preventDefault();
    if (sending || (!text.trim() && !photo)) return;
    G(true);
    showEmojis(false);
    try {
      append(await api("send", { to: peer, text, image: photo }));
      B("");
      A("");
      F("");
    } catch (e) {
      F(e.message);
    } finally {
      G(false);
    }
  }
  const rows = people
    .filter((p) => p.id !== id)
    .map((p) => {
      const chat = thread(p.id);
      return {
        ...p,
        last: chat.at(-1),
        unread: chat.filter((m) => m.from === p.id && !m.seen).length,
      };
    })
    .filter(
      (p) =>
        (find || p.last || p.id === peer) &&
        p.name.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => (b.last?.time || 0) - (a.last?.time || 0));
  if (profile)
    return (
      <main>
        <article>
          <header>
            <button aria-label="Back" onClick={() => H(false)}>
              <ArrowLeft />
            </button>
            <div>
              <h2>Profile Settings</h2>
              <small>Manage your account information</small>
            </div>
          </header>
          <form
            className="profile"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api("profile", { name: e.target.elements.display.value });
                H(false);
              } catch (e) {
                F(e.message);
              }
            }}
          >
            <header>
              <Avatar active name={me.name} />
              <div>
                {me.name}
                <small>{email}</small>
              </div>
            </header>
            <label>
              Display Name
              <input
                name="display"
                required
                maxLength={40}
                defaultValue={me.name}
              />
            </label>
            <button className="primary">
              <Save /> Save Changes
            </button>{" "}
            <button type="button" onClick={() => H(false)}>
              Cancel
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
        </article>
      </main>
    );
  return (
    <div className={"shell " + (peer ? "open" : "")}>
      <aside>
        <Brand />
        <header>
          <h3>{find ? "New chat" : "Messages"}</h3>
          <button
            className="new"
            title={find ? "Close search" : "New chat"}
            aria-label={find ? "Close search" : "New chat"}
            onClick={() => {
              D(!find);
              Q("");
            }}
          >
            {find ? <X /> : <SquarePen />}
          </button>
        </header>
        <div className="search">
          <Search />
          <input
            key={String(find)}
            autoFocus={find}
            placeholder={find ? "Search users" : "Search conversations"}
            value={query}
            onChange={(e) => Q(e.target.value)}
          />
          {query && (
            <button aria-label="Clear" onClick={() => Q("")}>
              <X />
            </button>
          )}
        </div>
        <nav>
          {rows.map((p) => (
            <button
              key={p.id}
              className={peer === p.id ? "selected" : ""}
              onClick={() => choose(p.id)}
            >
              <Avatar active={online.includes(p.id)} name={p.name} />
              <span>
                {p.name}
                <small>
                  {typing === p.id
                    ? "Typing…"
                    : p.last?.text || (p.last?.image ? "Photo" : "")}
                </small>
              </span>
              <span className="meta">
                {p.last && <small>{timeLabel(p.last.time)}</small>}
                {!!p.unread && <b>{p.unread}</b>}
              </span>
            </button>
          ))}
          {!rows.length && (
            <div className="empty">
              <MessagesSquare />
              <h4>{find || query ? "No matches" : "No messages yet"}</h4>
              <p>
                {find
                  ? "New people appear once they sign in."
                  : query
                    ? "Try another name."
                    : "Find someone to say hello to."}
              </p>
              {!find && !query && (
                <button className="primary" onClick={() => D(true)}>
                  Start a chat
                </button>
              )}
            </div>
          )}
        </nav>
        <div className="actions">
          <button onClick={() => H(true)}>
            <Avatar active name={me.name} />
            <span>
              {me.name}
              <small>Profile</small>
            </span>
          </button>
          <button
            className="red"
            onClick={() =>
              (signOut ? signOut() : api("logout", {}))
                .then(() => location.reload())
                .catch((e) => F(e.message))
            }
          >
            <LogOut /> Logout
          </button>
        </div>
      </aside>
      <section className="chat">
        {!other ? (
          <div className="welcome">
            <img src={friends} alt="" />
            <h2>Hey, {me.name}!</h2>
            <p>Pick a conversation or start a new one.</p>
            <button
              className="primary"
              onClick={() => {
                D(true);
                Q("");
              }}
            >
              <SquarePen />
              New conversation
            </button>
          </div>
        ) : (
          <>
            <header>
              {peer && (
                <button
                  className="mobile"
                  aria-label="Chats"
                  onClick={() => choose(null)}
                >
                  <ArrowLeft />
                </button>
              )}
              <Avatar active={online.includes(peer)} name={other.name} />
              <div>
                <h3>{other.name}</h3>
                <small className={online.includes(peer) ? "active" : ""}>
                  {typing === peer
                    ? "Typing…"
                    : online.includes(peer)
                      ? "Online"
                      : "Offline"}
                </small>
              </div>
            </header>
            <div className="history" ref={list}>
              {!current.length && (
                <div className="empty">
                  <Avatar name={other.name} />
                  <h2>{other.name}</h2>
                  <p>This is the start of your conversation.</p>
                  <button className="wave" onClick={() => B("Hey! 👋")}>
                    👋 Say hello
                  </button>
                </div>
              )}
              {current.map((m, index) => (
                <React.Fragment key={m.id}>
                  {(!index ||
                    new Date(m.time).toDateString() !==
                      new Date(current[index - 1].time).toDateString()) && (
                    <div className="day">
                      {new Date(m.time).toDateString() ===
                      new Date().toDateString()
                        ? "Today"
                        : new Date(m.time).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                    </div>
                  )}
                  <div
                    key={m.id}
                    className={"message " + (m.from === id ? "mine" : "")}
                  >
                    <div className="bubble">
                      {m.image && (
                        <img
                          onLoad={bottom}
                          onClick={() => Z(m.image)}
                          src={m.image}
                          alt="Attachment"
                        />
                      )}
                      {m.text}
                    </div>
                    <small>
                      {new Date(m.time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {m.from === id &&
                        (m.seen ? (
                          <CheckCheck className="active" aria-label="Seen" />
                        ) : (
                          <Check aria-label="Sent" />
                        ))}
                    </small>
                  </div>
                </React.Fragment>
              ))}
            </div>
            {error && <p role="alert">{error}</p>}
            {photo && (
              <div className="preview">
                <img src={photo} alt="Preview" />
                <button aria-label="Remove" onClick={() => A("")}>
                  <X />
                </button>
              </div>
            )}
            {other && (
              <form className="composer" onSubmit={send}>
                {emojis && (
                  <div className="emojis">
                    {["👋", "❤️", "😊", "😂", "👍", "🔥", "🎉", "🙌"].map(
                      (icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => {
                            if (text.length + icon.length <= 4000)
                              B(text + icon);
                            showEmojis(false);
                          }}
                        >
                          {icon}
                        </button>
                      ),
                    )}
                  </div>
                )}
                <input
                  hidden
                  ref={file}
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    e.target.value = "";
                    if (!f) return;
                    if (f.size > 2 * 1024 * 1024)
                      return F("Choose an image under 2 MB.");
                    const r = new FileReader();
                    r.onload = () => {
                      A(r.result);
                      F("");
                    };
                    r.readAsDataURL(f);
                  }}
                />
                <button
                  type="button"
                  aria-label="Attach image"
                  onClick={() => file.current.click()}
                >
                  <Paperclip />
                </button>
                <input
                  disabled={sending}
                  placeholder="Type a message..."
                  maxLength={4000}
                  value={text}
                  onChange={(e) => {
                    B(e.target.value);
                    socket.emit("typing", peer);
                  }}
                />
                <button
                  type="button"
                  aria-label="Emoji"
                  onClick={() => showEmojis(!emojis)}
                >
                  <Smile />
                </button>
                <button
                  className="primary"
                  aria-label="Send"
                  disabled={sending || (!text.trim() && !photo)}
                >
                  <Send />
                </button>
              </form>
            )}
          </>
        )}{" "}
      </section>
      {zoom && (
        <button className="zoom" onClick={() => Z("")}>
          <img src={zoom} alt="Full size" />
        </button>
      )}
    </div>
  );
}
function App() {
  const [state, set] = useState();
  async function enter() {
    set(await api("state"));
  }
  useEffect(() => {
    enter().catch(() => set(null));
  }, []);
  return state ? (
    <Chat initial={state} />
  ) : state === null ? (
    <Login enter={enter} />
  ) : null;
}
function ClerkSession() {
  const { isLoaded, isSignedIn, getToken, sessionId } = useAuth();
  const { signOut } = useClerk();
  const [state, setState] = useState(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!isSignedIn) return;
    let current = true;
    tokenForRequest = getToken;
    api("state")
      .then((data) => {
        if (current) setState({ ...data, sessionId });
      })
      .catch(() => {
        if (current) fail(true);
      });
    return () => {
      current = false;
      tokenForRequest = undefined;
    };
  }, [isSignedIn, sessionId, getToken]);
  if (!isLoaded) return <main>Loading Chattr…</main>;
  if (!isSignedIn)
    return (
      <main className="auth">
        <section className="poster">
          <Brand />
          <div className="scene">
            <img src={friends} alt="" />
            <h2>
              Better{" "}
              <em>
                together.
                <svg viewBox="0 0 250 19" aria-hidden="true">
                  <path
                    d="M4 16 Q95 -4 245 11 Q160 9 108 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </em>
            </h2>
          </div>
        </section>
        <div className="access">
          {location.pathname === "/sign-up" ? (
            <SignUp routing="hash" signInUrl="/" forceRedirectUrl="/" />
          ) : (
            <SignIn routing="hash" signUpUrl="/sign-up" forceRedirectUrl="/" />
          )}
        </div>
      </main>
    );
  if (failed)
    return (
      <main>
        <button onClick={() => location.reload()}>Retry loading chat</button>
        <button onClick={() => signOut()}>Sign out</button>
      </main>
    );
  return state?.sessionId === sessionId ? (
    <Chat initial={state} signOut={() => signOut({ redirectUrl: "/" })} />
  ) : (
    <main>Opening Chattr…</main>
  );
}
const root = createRoot(document.getElementById("root"));
api("provider")
  .then(({ publishableKey }) =>
    root.render(
      publishableKey ? (
        <ClerkProvider publishableKey={publishableKey}>
          <ClerkSession />
        </ClerkProvider>
      ) : (
        <App />
      ),
    ),
  )
  .catch(() => root.render(<main>Unable to connect to Chattr.</main>));
