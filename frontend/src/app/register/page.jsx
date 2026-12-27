"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShoppingBag, Store, Building2 } from "lucide-react";
import NorthLogo from "@/components/icons/NorthLogo";
import { signUp } from "@/lib/auth-client";
import { checkAvailability } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import clsx from "clsx";

const ROLES = [
  { value:"buyer",  label:"Buyer",  description:"Browse & buy assets, courses, and presets.", icon:ShoppingBag },
  { value:"seller", label:"Seller", description:"Sell your presets, templates, and courses.",  icon:Store },
  { value:"agency", label:"Agency", description:"Post jobs and hire professional editors.",     icon:Building2 },
];

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:"", username:"", email:"", password:"", role:"" });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverErr, setServerErr] = useState("");

  function validateStep2() {
    const e = {};
    if (!form.name.trim())     e.name     = "Full name is required.";
    if (!form.username.trim()) e.username = "Username is required.";
    else if (!/^[a-z0-9_]{3,30}$/.test(form.username)) e.username = "3–30 chars, lowercase letters, numbers, underscores only.";
    if (!form.email)           e.email    = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) e.email = "Enter a valid email address, like name@example.com.";
    if (!form.password)        e.password = "Password is required.";
    else if (form.password.length < 8) e.password = "Password must be at least 8 characters.";
    else if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) e.password = "Password must include at least one letter and one number.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validateStep2();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServerErr(""); setErrors({});

    try {
      // Check email/username availability first so a duplicate shows a
      // specific, friendly message instead of Better Auth's generic
      // "Failed to create user" (which is what a raw unique-constraint
      // violation looks like once it reaches the client).
      const availability = await checkAvailability(form.email, form.username);
      const availErrs = {};
      if (availability.emailTaken) availErrs.email = "That email is already registered. Try signing in instead.";
      if (availability.usernameTaken) availErrs.username = "That username is taken. Try another.";
      if (Object.keys(availErrs).length) { setErrors(availErrs); setLoading(false); return; }

      const { error } = await signUp.email({
        name: form.name, email: form.email, password: form.password,
        username: form.username, role: form.role,
      });
      if (error) {
        setLoading(false);
        setServerErr(error.message || "We couldn't create your account. Double-check your details and try again.");
        return;
      }
      await refresh();
      router.push("/dashboard");
    } catch {
      setLoading(false);
      setServerErr("Can't reach the server. Make sure the backend is running, then try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-north-bg px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md animate-fadeIn relative">
        <div className="flex items-center justify-center gap-2 mb-8">
          <NorthLogo className="w-6 h-6 text-accent" />
          <Link href="/" className="font-display font-semibold text-xl tracking-tight text-north-text">North</Link>
        </div>

        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-8">
          {step === 1 && (
            <div>
              <h1 className="font-display text-2xl font-semibold text-north-text mb-1">Join North</h1>
              <p className="text-sm text-north-text-2 mb-6">First, tell us what you're here for.</p>
              <div className="space-y-3">
                {ROLES.map(({ value, label, description, icon: Icon }) => (
                  <button key={value} type="button" onClick={() => setForm(f => ({ ...f, role: value }))}
                    className={clsx("w-full flex items-start gap-4 p-4 rounded-xl border text-left transition-all duration-150",
                      form.role === value ? "border-accent bg-accent/10" : "border-north-border/[0.08] bg-north-border/[0.03] hover:bg-north-border/[0.06] hover:border-north-border/15")}>
                    <div className={clsx("flex-shrink-0 p-2 rounded-lg", form.role === value ? "bg-accent/20" : "bg-north-border/5")}>
                      <Icon className={clsx("w-5 h-5", form.role === value ? "text-accent" : "text-north-text-2")} />
                    </div>
                    <div>
                      <p className={clsx("font-medium text-sm", form.role === value ? "text-north-text" : "text-north-text")}>{label}</p>
                      <p className="text-xs text-north-text-2 mt-0.5">{description}</p>
                    </div>
                  </button>
                ))}
              </div>
              <Button size="xl" className="w-full mt-6" disabled={!form.role} onClick={() => setStep(2)}>Continue</Button>
            </div>
          )}

          {step === 2 && (
            <div>
              <button type="button" onClick={() => setStep(1)} className="text-xs text-north-text-2 hover:text-north-text mb-4 flex items-center gap-1 transition-colors">← Back</button>
              <h1 className="font-display text-2xl font-semibold text-north-text mb-1">Create your account</h1>
              <p className="text-sm text-north-text-2 mb-6">Joining as a <span className="text-accent capitalize">{form.role}</span>.</p>
              {serverErr && <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{serverErr}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input id="name" label="Full name" type="text" placeholder="Alex Rivera"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} error={errors.name} />
                <Input id="username" label="Username" type="text" placeholder="alexrivera"
                  value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value.toLowerCase().replace(/\s/g,"") }))}
                  error={errors.username} hint="north.so/@alexrivera" />
                <Input id="email" label="Email" type="email" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} error={errors.email} />
                <div className="relative">
                  <Input id="password" label="Password" type={showPw ? "text" : "password"} placeholder="Min. 8 characters"
                    value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} error={errors.password} />
                  <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-8 text-north-text-2 hover:text-north-text transition-colors">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-north-text-3">
                  By signing up you agree to our <Link href="/terms" className="text-accent hover:underline">Terms</Link> and <Link href="/privacy" className="text-accent hover:underline">Privacy Policy</Link>.
                </p>
                <Button type="submit" size="xl" isLoading={loading} className="w-full">Create account</Button>
              </form>
            </div>
          )}
        </div>

        <p className="text-center mt-6 text-sm text-north-text-2">
          Already have an account?{" "}
          <Link href="/login" className="text-accent font-medium transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
