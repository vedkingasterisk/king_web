import { useEffect, useState, Suspense, lazy, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Files,
  Image,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PanelTop,
  ShieldCheck,
  Tags,
  Users,
  Waypoints,
} from "lucide-react";
import {
  admin,
  api,
  Field,
  Loading,
  Notice,
  page,
  run,
  useData,
} from "./shared";
import "./style.css";
const Admin = lazy(() => import("./Admin"));
const management = [
  ["overview", "Overview", LayoutDashboard],
  ["analytics", "Analytics", ChartNoAxesCombined],
  ["pages", "Pages", PanelTop],
  ["inquiries", "Inquiries", BookOpen],
  ["applications", "Applications", Files],
  ["staff", "Staff", Users],
  ["media", "Media", Image],
  ["operations", "Operations", Waypoints],
  ["audit", "Activity", ListChecks],
  ["settings", "Settings", ShieldCheck],
] as const;
const Studio = lazy(() => import("./Studio"));
const studio = [
  ["overview", "Overview", LayoutDashboard],
  ["posts", "Posts", BookOpen],
  ["calendar", "Calendar", CalendarDays],
  ["media", "Media", Image],
  ["authors", "Authors", Users],
  ["categories", "Categories", Files],
  ["tags", "Tags", Tags],
  ["templates", "Templates", PanelTop],
  ["checks", "SEO checks", ListChecks],
  ["urls", "URL history", Waypoints],
] as const;
const sample = document.querySelector<HTMLMetaElement>(
  'meta[name="panel-demo"]',
)?.content;
function DemoNotice({
  access = false,
  discard,
}: {
  access?: boolean;
  discard?: () => void;
}) {
  if (!sample) return null;
  return (
    <div className="demo-notice">
      <b>Demo Data</b>
      <span>All records are temporary. Publishing and delivery are off.</span>
      {!access && <a href={"/seo/write/?id=" + sample}>Open AI draft →</a>}
      {discard && (
        <button
          type="button"
          onClick={() =>
            run(async () => {
              if (
                !confirm(
                  "Discard this entire temporary demo, including your practice edits, and stop the demo server?",
                )
              )
                return;
              await api("discard-demo", { id: sample });
              discard();
            })
          }
        >
          Discard demo
        </button>
      )}
    </div>
  );
}
// Remove the one-time reset token from the address bar and browser history.
// Retain it in memory for this form, including correctable validation errors.
const resetToken = location.hash.startsWith("#reset/") ? location.hash.slice(7) : "";
if (resetToken) history.replaceState(history.state, "", location.pathname + location.search);

function Access({ setup = false }: { setup?: boolean }) {
  const [mode, setMode] = useState(
    setup
      ? "Configure MFA"
      : resetToken
        ? "Reset password"
        : "Sign in",
  );
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(""),
    [message, set] = useState(""),
    [busy, loading] = useState(false),
    [mfa, keys] = useState<any>();
  const factor = mode === "Authenticator code" || mode === "Recovery code";
  async function submit(e: FormEvent) {
    e.preventDefault();
    loading(true);
    set("");
    try {
      if (mode === "Sign in") {
        const user = await api("auth/sign-in/email", { email, password });
        if (user.twoFactorRedirect) return setMode("Authenticator code");
      } else if (mode === "Request recovery") {
        await api("auth/request-password-reset", {
          email,
          redirectTo: location.origin + "/seo/",
        });
        return set(
          "If the account exists, check your email for a recovery link.",
        );
      } else if (mode === "Reset password") {
        await api("auth/reset-password", {
          newPassword: password,
          token: resetToken,
        });
        location.replace("/seo/");
        return;
      } else if (mode === "Configure MFA") {
        keys(await api("auth/two-factor/enable", { password }));
        return setMode("Authenticator code");
      } else
        await api(
          "auth/two-factor/verify-" +
            (mode === "Recovery code" ? "backup-code" : "totp"),
          { code },
        );
      location.reload();
    } catch (e: any) {
      set(e.message);
    } finally {
      loading(false);
    }
  }
  return (
    <section className="access">
      <form className="panel stack" onSubmit={submit}>
        <div className="brand">
          <span>K</span> KingAsterisk
        </div>
        <DemoNotice access />
        <h1>{mode}</h1>
        {mfa && (
          <>
            <p>Enter this key in your authenticator app</p>
            <code>{new URL(mfa.totpURI).searchParams.get("secret")}</code>
            <p>Save your single-use recovery codes securely</p>
            <code>{mfa.backupCodes.join(" · ")}</code>
          </>
        )}
        {["Sign in", "Request recovery"].includes(mode) && (
          <Field label="Work email" type="email" value={email} on={setEmail} />
        )}
        {factor ? (
          <Field label="Code" value={code} on={setCode} />
        ) : (
          mode !== "Request recovery" && (
            <Field
              label={
                mode === "Reset password"
                  ? "New password (12+ characters)"
                  : "Password"
              }
              type="password"
              value={password}
              on={setPassword}
            />
          )
        )}
        <button disabled={busy} className="primary">
          {busy ? "Please wait…" : mode}
        </button>
        {mode === "Sign in" && (
          <button type="button" onClick={() => setMode("Request recovery")}>
            Forgot password?
          </button>
        )}
        {factor && !mfa && (
          <button
            type="button"
            onClick={() =>
              setMode(
                mode === "Recovery code"
                  ? "Authenticator code"
                  : "Recovery code",
              )
            }
          >
            Switch verification method
          </button>
        )}
        {mode !== "Sign in" && <a href="/seo/">Return to sign in</a>}
        <p role="status">{message}</p>
      </form>
    </section>
  );
}
function App() {
  const { data: user, error } = useData("me"),
    [open, toggle] = useState(false),
    [closed, close] = useState(false);
  const base = admin ? "/admin/" : "/seo/";
  const links = admin ? management : studio;
  const title = links.find((l) => l[0] === page)?.[1] || "Write";
  useEffect(() => {
    document.title = title + " · KingAsterisk";
  }, [title]);
  if (closed)
    return <p className="demo-notice">Demo closed. You can close this tab.</p>;
  if (error === "Please sign in" || resetToken)
    return <Access />;
  if (!user) return <Loading error={error} />;
  const manager = ["owner", "admin"].includes(user.role);
  if (admin && !manager)
    return (
      <p>
        Permission denied. <a href="/seo/">Open SEO Studio</a>
      </p>
    );
  if ((page === "security" || user.requireMFA) && !user.twoFactorEnabled)
    return <Access setup />;
  return (
    <div
      className={
        "shell " +
        (open ? "open" : "") +
        " " +
        (page === "write" ? "writing" : "")
      }
    >
      <aside className="rail">
        <a className="brand" href={base}>
          <span>K</span>KingAsterisk
        </a>
        <small>{admin ? "Admin Console" : "SEO Studio"}</small>
        {links.map(([slug, label, Icon]) => (
          <a
            href={base + (slug === "overview" ? "" : slug + "/")}
            key={slug}
            aria-current={page === slug ? "page" : undefined}
          >
            <Icon size={17} />
            {label}
          </a>
        ))}
        {manager && (
          <a className="switch" href={admin ? "/seo/" : "/admin/"}>
            <ShieldCheck size={17} />
            {admin ? "SEO Studio" : "Admin Console"}
          </a>
        )}
        <a href="/" target="_blank" rel="noreferrer">
          Visit website ↗
        </a>
      </aside>
      <main>
        <header className="bar">
          <button aria-label="Menu" onClick={() => toggle(!open)}>
            <Menu size={17} />
          </button>
          <div>
            <a href={base}>{admin ? "Admin" : "Studio"}</a> / {title}
          </div>
          <span className="grow" />
          <small>
            {user.email} · {user.role}
          </small>
          {!user.twoFactorEnabled && <a href="/seo/security/">Set up MFA</a>}
          <button
            aria-label="Sign out"
            onClick={() =>
              run(async () => {
                await api("auth/sign-out", {});
                location.replace("/seo/");
              })
            }
          >
            <LogOut size={16} />
          </button>
        </header>
        <div className="workspace">
          <DemoNotice
            discard={user.role === "owner" ? () => close(true) : undefined}
          />
          <Notice />
          <Suspense fallback={<Loading error="" />}>
            {admin ? <Admin user={user} /> : <Studio user={user} />}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
createRoot(document.getElementById("staff")!).render(<App />);
