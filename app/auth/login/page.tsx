"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react";
import { setToken, setUser } from "@/lib/auth";
import { api } from "@/lib/api";

type Step = "credentials" | "otp";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.login(email, password);
      setOtp("");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Identifiants invalides");
    } finally {
      setLoading(false);
    }
  }

  async function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { token, user } = await api.verifyOtp(email, otp);
      setToken(token);
      setUser(user);
      document.cookie = `admin_token=${token}; path=/; max-age=86400; SameSite=Strict`;
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code invalide ou expiré");
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    setStep("credentials");
    setOtp("");
    setError("");
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      {/* Subtle dot pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, #96112a 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white/76 backdrop-blur rounded-3xl border border-primary/10 shadow-card p-8 space-y-8">
          {/* Logo */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-card">
              <Heart className="w-8 h-8 text-cream fill-cream" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-black text-primary">شِريان | Shiryan</h1>
              <p className="text-sm font-semibold text-primary/50 mt-1">
                Administration · Mauritanie
              </p>
            </div>
          </div>

          {step === "credentials" ? (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-primary/60 mb-1.5 uppercase tracking-[0.18em]">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@shiryan.mr"
                  required
                  autoComplete="username"
                  suppressHydrationWarning
                  className="w-full px-4 py-3 rounded-2xl border border-primary/20 text-sm font-bold text-primary placeholder-primary/30 outline-none focus:border-primary/50 transition-colors bg-beige/50 focus:bg-white/80"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-primary/60 mb-1.5 uppercase tracking-[0.18em]">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                    suppressHydrationWarning
                    className="w-full px-4 py-3 pr-12 rounded-2xl border border-primary/20 text-sm font-bold text-primary placeholder-primary/30 outline-none focus:border-primary/50 transition-colors bg-beige/50 focus:bg-white/80"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/30 hover:text-primary transition-colors"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-primary-light text-primary px-4 py-3 rounded-2xl text-sm font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary text-cream rounded-full font-black text-sm hover:bg-primary-hover transition-colors shadow-card disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Connexion..." : "Se connecter"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div className="text-center">
                <p className="text-sm font-bold text-primary/70">
                  Un code à 6 chiffres a été envoyé à
                </p>
                <p className="text-sm font-black text-primary mt-0.5">{email}</p>
              </div>

              <div>
                <label className="block text-xs font-black text-primary/60 mb-1.5 uppercase tracking-[0.18em]">
                  Code de vérification
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  required
                  autoComplete="one-time-code"
                  className="w-full px-4 py-3 rounded-2xl border border-primary/20 text-center text-2xl font-black text-primary tracking-[0.4em] placeholder-primary/20 outline-none focus:border-primary/50 transition-colors bg-beige/50 focus:bg-white/80"
                />
                <p className="text-xs font-semibold text-primary/40 mt-2 text-center">
                  Le code expire dans 10 minutes.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-primary-light text-primary px-4 py-3 rounded-2xl text-sm font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-3 bg-primary text-cream rounded-full font-black text-sm hover:bg-primary-hover transition-colors shadow-card disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Vérification..." : "Vérifier"}
              </button>

              <button
                type="button"
                onClick={handleBack}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2 text-sm font-bold text-primary/50 hover:text-primary transition-colors disabled:opacity-60"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs font-semibold text-primary/30 mt-6">
          Shiryan Administration · Don de sang en Mauritanie
        </p>
      </div>
    </div>
  );
}
