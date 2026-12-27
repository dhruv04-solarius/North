"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import NorthLogo from "@/components/icons/NorthLogo";
import { signIn } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverErr, setServerErr] = useState("");

  function validate() {
    const e = {};
    if (!form.email) e.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.password) e.password = "Password is required.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setServerErr(""); setErrors({});
    try {
      const { error } = await signIn.email({ email: form.email, password: form.password });
      if (error) { setLoading(false); setServerErr(error.message || "Invalid email or password."); return; }
      await refresh();
      router.push("/dashboard");
    } catch {
      setLoading(false);
      setServerErr("Can't reach the server. Make sure the backend is running, then try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-north-bg px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md animate-fadeIn relative">
        <div className="flex items-center justify-center gap-2 mb-8">
          <NorthLogo className="w-6 h-6 text-accent" />
          <Link href="/" className="font-display font-semibold text-xl tracking-tight text-north-text">North</Link>
        </div>
        <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-8">
          <h1 className="font-display text-2xl font-semibold text-north-text mb-1">Welcome back</h1>
          <p className="text-sm text-north-text-2 mb-6">Sign in to your account to continue.</p>
          {serverErr && <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-700 dark:text-red-400">{serverErr}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input id="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} error={errors.email} />
            <div className="relative">
              <Input id="password" label="Password" type={showPw ? "text" : "password"} placeholder="••••••••"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} error={errors.password} />
              <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-8 text-north-text-2 hover:text-north-text transition-colors">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-xs text-accent hover:text-accent-600 transition-colors">Forgot password?</Link>
            </div>
            <Button type="submit" size="xl" isLoading={loading} className="w-full mt-2">Sign in</Button>
          </form>
        </div>
        <p className="text-center mt-6 text-sm text-north-text-2">
          Don't have an account?{" "}
          <Link href="/register" className="text-accent font-medium transition-colors">Sign up for free</Link>
        </p>
      </div>
    </div>
  );
}
