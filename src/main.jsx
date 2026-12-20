import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  LockKeyhole,
  MessageCircle,
  Plus,
  LogOut,
  UserCircle,
  Send,
  Paperclip,
  X,
  Check,
  CheckCheck,
  Save,
  Search,
} from "lucide-react";
import "./style.css";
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
  const [demoCode, setDemoCode] = useState("");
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
            theme: "dark",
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
        setDemoCode(result.demoCode || "");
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
    <main>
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
        <div className="logo">{verify ? <LockKeyhole /> : <Mail />}</div>
        <h1>
          {verify
            ? demoCode
              ? "Local demo"
              : "Verify Your Email"
            : "Welcome To Chattr"}
        </h1>
        <p>
          {verify && demoCode ? (
            <>
              Your demo code is{" "}
              <strong data-testid="demo-code">{demoCode}</strong>
              <br />
              No email is sent. Use test accounts only.
            </>
          ) : verify ? (
            <>
              We sent a 6-digit code to
              <br />
              <strong>{email}</strong>
            </>
          ) : (
            "Enter your email to continue your journey"
          )}
        </p>
        {verify ? (
          <>
            <label>Enter your 6-digit code</label>
            <section className="digits">
              {Array.from({ length: 6 }, (_, i) => (
                <input
                  key={i}
                  aria-label={"Digit " + (i + 1)}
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
            Email Address
            <input
              type="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => E(e.target.value.trim())}
            />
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
          {verify ? "Verify" : "Send Verification Code"} <ArrowRight />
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
      </form>
    </main>
  );
}
function Avatar({ active }) {
  return (
    <span className="avatar">
      <UserCircle />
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
    [zoom, Z] = useState("");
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
    .filter((p) =>
      find
        ? p.name.toLowerCase().includes(query.toLowerCase())
        : p.last || p.id === peer,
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
              <Avatar active />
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
        <header>
          <span className="brand">
            <MessageCircle />
          </span>
          <h3>{find ? "New chat" : "Messages"}</h3>
          <button
            className="green"
            aria-label={find ? "Close search" : "New chat"}
            onClick={() => {
              D(!find);
              Q("");
            }}
          >
            {find ? <X /> : <Plus />}
          </button>
        </header>
        {find && (
          <div className="search">
            <Search />
            <input
              autoFocus
              placeholder="Search users"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
          </div>
        )}
        <nav>
          {rows.map((p) => (
            <button
              key={p.id}
              className={peer === p.id ? "selected" : ""}
              onClick={() => choose(p.id)}
            >
              <Avatar active={online.includes(p.id)} />
              <span>
                {p.name}
                <small>
                  {typing === p.id
                    ? "Typing…"
                    : p.last?.text || (p.last?.image ? "Photo" : "")}
                </small>
              </span>
              {!!p.unread && <b>{p.unread}</b>}
            </button>
          ))}
          {!rows.length && (
            <p>{find ? "No users found" : "Use + to start a chat"}</p>
          )}
        </nav>
        <div className="actions">
          <button onClick={() => H(true)}>
            <UserCircle /> Profile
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
          <Avatar active={other && online.includes(peer)} />
          <div>
            <h3>{other?.name || "Select a conversation"}</h3>
            <small className={other && online.includes(peer) ? "active" : ""}>
              {!other
                ? "Choose a chat to start messaging"
                : typing === peer
                  ? "Typing…"
                  : online.includes(peer)
                    ? "Online"
                    : "Offline"}
            </small>
          </div>
        </header>
        <div className="history" ref={list}>
          {!current.length && (
            <p>
              {other
                ? "Say hello to " + other.name + " 👋"
                : "Your messages will appear here 💬"}
            </p>
          )}
          {current.map((m) => (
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
              className="primary"
              aria-label="Send"
              disabled={sending || (!text.trim() && !photo)}
            >
              <Send />
            </button>
          </form>
        )}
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
      <main>
        <div>
          <h1 style={{ textAlign: "center", marginBottom: 16 }}>Chattr</h1>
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
