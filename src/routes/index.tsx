import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { authApi, errorText } from "@/lib/api";
import { Eye, EyeOff } from "lucide-react";

const INTRO_URL = "https://res.cloudinary.com/r3pb56d2/video/upload/v1792228923/Tooth_Final.mp4";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dental Dashboard — Sign In" },
      { name: "description", content: "Sign in to your dental practice dashboard." },
      { property: "og:title", content: "Dental Dashboard — Sign In" },
      { property: "og:description", content: "Sign in to your dental practice dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

type Stage = "intro" | "final";

// ---- Forgot Password dialog ----
function ForgotPasswordDialog({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl text-gray-800">
        <h2 className="text-xl font-bold mb-1">Reset your password</h2>
        {sent ? (
          <>
            <p className="text-sm text-gray-600 mt-2">
              If that account exists, we've sent a reset link to <strong>{email}</strong>. Check your inbox (and spam).
            </p>
            <Button className="mt-6 w-full" onClick={onClose}>Back to sign in</Button>
          </>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <p className="text-sm text-gray-500">Enter the email address on your account and we'll send a reset link.</p>
            {err && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600">{err}</p>}
            <input
              type="email"
              required
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <div className="flex gap-3">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={busy} className="flex-1">{busy ? "Sending…" : "Send link"}</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function Landing() {
  const [stage, setStage] = useState<Stage>("intro");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);

  const finishIntro = useCallback(() => {
    videoRef.current?.pause();
    setStage("final");
  }, []);

  useLayoutEffect(() => {
    const bootstrap = window.__landingIntroBootstrap;
    bootstrap?.dispose();
    delete window.__landingIntroBootstrap;
    if (bootstrap?.skipped) finishIntro();
  }, [finishIntro]);

  useEffect(() => {
    if (stage !== "intro") {
      document.documentElement.removeAttribute("data-intro-skipped");
      return;
    }
    const events = ["keydown", "keyup", "keypress", "mousedown", "pointerdown"] as const;
    const targets: EventTarget[] = [window, document];
    let done = false;
    const onInput = (event: Event) => {
      if (done) return;
      done = true;
      event.preventDefault();
      finishIntro();
    };
    targets.forEach((t) => events.forEach((e) => t.addEventListener(e, onInput, true)));
    return () => {
      targets.forEach((t) => events.forEach((e) => t.removeEventListener(e, onInput, true)));
    };
  }, [stage, finishIntro]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password, remember);
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = "signin-input w-full rounded-2xl px-4 py-3 outline-none transition-[border-color,box-shadow]";

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-photo outline-none">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-sky-100 via-slate-50 to-indigo-100"
      />
      <div
        aria-hidden="true"
        className="absolute -left-32 -top-40 size-[36rem] rounded-full bg-cyan-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 -right-32 size-[38rem] rounded-full bg-blue-300/30 blur-3xl"
      />

      {stage === "intro" && (
        <>
          <video
            data-intro-video
            data-intro-layer
            ref={videoRef}
            src={INTRO_URL}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={finishIntro}
            onError={finishIntro}
            className="absolute inset-0 h-full w-full scale-90 object-contain"
          />
          <div data-intro-layer className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center px-4">
            <p className="signin-skip text-center text-sm">Press Enter or click anywhere to skip intro</p>
          </div>
        </>
      )}

      <div data-signin-layer data-intro-active={stage === "intro" ? "true" : undefined} className="absolute inset-0 flex items-center justify-center overflow-y-auto px-4">
        <form
          onSubmit={onSubmit}
          className="relative w-full max-w-md rounded-3xl bg-transparent p-8 text-ink"
        >
          <h1 className="text-center font-display text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-center text-sm text-ink">Sign in to your dental dashboard</p>

          {error && (
            <div className="mt-3 rounded-2xl bg-destructive/20 p-3 text-center text-xs font-medium text-destructive">
              {error}
            </div>
          )}

          <div className="mt-6 space-y-4">
            <input
              type="text"
              aria-label="Username"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username or email"
              className={inputCls}
            />
            <div className="relative">
              <input
                type={passwordVisible ? "text" : "password"}
                aria-label="Password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={`${inputCls} pr-12`}
              />
              <button
                type="button"
                aria-label={passwordVisible ? "Hide password" : "Show password"}
                aria-pressed={passwordVisible}
                onClick={() => setPasswordVisible((visible) => !visible)}
                className="absolute inset-y-0 right-3 flex items-center text-ink/70 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signin-neon"
              >
                {passwordVisible ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-ink">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="size-4 accent-signin-neon"
              />{" "}
              Remember me
            </label>
            <button
              type="button"
              onClick={() => setShowForgot(true)}
              className="text-ink hover:underline focus:outline-none"
            >
              Forgot Password?
            </button>
          </div>

          <Button
            type="submit"
            variant="signin"
            disabled={submitting}
            className="mt-6 w-full"
          >
            {submitting ? "Signing In..." : "Sign In"}
          </Button>
        </form>
      </div>

      {showForgot && <ForgotPasswordDialog onClose={() => setShowForgot(false)} />}
    </div>
  );
}
