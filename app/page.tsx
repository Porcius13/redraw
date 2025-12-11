"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { doc, setDoc } from "firebase/firestore";
import { clsx } from "clsx";

export default function Home() {
  const router = useRouter();

  // State: 'landing' | 'auth_create' | 'auth_join'
  const [view, setView] = useState<'landing' | 'auth_create' | 'auth_join'>('landing');

  // Auth State
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Invitation Code state
  const [inviteCode, setInviteCode] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", cred.user.uid), {
          email: cred.user.email,
          name: name || "Adsız",
          createdAt: new Date().toISOString(),
        });
      }
      router.push("/cekilislerim");
    } catch (err: any) {
      setError(err.message === "Firebase: Error (auth/invalid-credential)." ? "Hatalı e-posta veya şifre." : err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden max-w-md mx-auto shadow-2xl bg-background-light dark:bg-background-dark">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-20%] w-[300px] h-[300px] bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-20%] w-[250px] h-[250px] bg-primary/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="flex-1 flex flex-col items-center justify-between p-6 z-10">

        {view === 'landing' && (
          <>
            {/* Hero Illustration Section */}
            <div className="w-full flex flex-col items-center justify-center pt-8 pb-4 flex-1">
              <div className="relative w-full aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-lg border border-white/5 bg-[#1a2e22]">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDqIJpFAtlPtKuPxxsjYN4Vqn9FiziKZPnJ26f9aphtYdWuOfsoQRR5RYzGAE1_GCNjMh4_smUji3u95W5CFozaW1_RoIcXDqImGavyS2CZQwZsLX-iT9a3yPewBoTpi2j5kkBL-WZBWvqQ-GyPW9PRRQ_78vxSI9VH4tayP6Z4eoA64dt6rYm3snDHlaE0aQxRK556XmbJDlwWloGVx1QKWdKNst0799qfDzuhXJx-W15177DzRsLYKXZX2C9R4s0xZCbUikImAtFx")' }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background-dark/90"></div>
              </div>
            </div>

            {/* Text Content */}
            <div className="w-full flex flex-col items-center text-center gap-2 mb-8 mt-4">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-wider uppercase mb-2">
                {currentYear} Özel
              </span>
              <h1 className="text-4xl font-extrabold tracking-tight leading-tight text-[#111] dark:text-white">
                Yılbaşı <br />
                <span className="text-primary">Çekilişi</span>
              </h1>
              <p className="text-[#111]/70 dark:text-white/70 text-base font-medium leading-relaxed max-w-[280px] pt-2">
                Bu yılbaşı kimin senin gizli Noel Baban olacağını öğren! Arkadaşlarınla hediyeleşmeye başla.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="w-full flex flex-col gap-3 pb-6">
              <button
                onClick={() => { setView('auth_create'); setIsLogin(false); }}
                className="group relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-6 bg-primary text-white transition-transform active:scale-[0.98]"
              >
                <span className="material-symbols-outlined mr-2 text-[24px]">add_circle</span>
                <span className="text-base font-bold tracking-wide">Yeni Çekiliş Oluştur</span>
              </button>

              <button
                onClick={() => { setView('auth_join'); }}
                className="group relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-6 bg-[#23482f] text-white transition-transform active:scale-[0.98] border border-primary/10 hover:bg-[#2a5538]"
              >
                <span className="material-symbols-outlined mr-2 text-[24px]">confirmation_number</span>
                <span className="text-base font-bold tracking-wide">Mevcut Çekilişe Katıl</span>
              </button>
              <p className="text-[#111]/40 dark:text-white/40 text-xs text-center mt-2">v1.0.2 • Made with 🎄 Spirit</p>
            </div>
          </>
        )}

        {(view === 'auth_create' || view === 'auth_join') && (
          <div className="w-full flex-1 flex flex-col pt-12">
            <button onClick={() => setView('landing')} className="self-start text-sm text-gray-500 mb-6 flex items-center">
              <span className="material-symbols-outlined text-[18px] mr-1">arrow_back</span> Geri
            </button>

            <h2 className="text-2xl font-bold mb-6 text-center text-[#111] dark:text-white">
              {view === 'auth_create' ? (isLogin ? "Giriş Yap" : "Hesap Oluştur") : "Çekilişe Katıl"}
            </h2>

            {view === 'auth_create' && (
              <form onSubmit={handleAuth} className="space-y-4">
                {!isLogin && (
                  <Input
                    label="Adın Soyadın"
                    placeholder="Örn: Ali Yılmaz"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bg-white/50 backdrop-blur-sm"
                  />
                )}
                <Input
                  label="E-posta"
                  type="email"
                  placeholder="senin@mailin.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white/50 backdrop-blur-sm"
                />
                <Input
                  label="Şifre"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-white/50 backdrop-blur-sm"
                />

                {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">{error}</div>}

                <Button type="submit" className="w-full h-14 rounded-full text-base" disabled={loading}>
                  {loading ? "İşleniyor..." : (isLogin ? "Giriş Yap" : "Kayıt Ol")}
                </Button>

                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-sm text-gray-500 hover:text-primary transition-colors"
                  >
                    {isLogin ? "Hesabın yok mu? Kayıt ol" : "Zaten hesabın var mı? Giriş yap"}
                  </button>
                </div>
              </form>
            )}

            {view === 'auth_join' && (
              <div className="space-y-4">
                <p className="text-center text-gray-500 text-sm mb-4">Davet kodunu girerek çekilişe katıl.</p>
                <Input
                  label="Davet Kodu"
                  placeholder="Örn: AB12CD"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="bg-white/50 backdrop-blur-sm text-center uppercase tracking-widest font-mono text-xl"
                />
                <Button
                  className="w-full h-14 rounded-full text-base"
                  onClick={() => {
                    if (inviteCode.trim()) {
                      router.push(`/davet/${inviteCode.trim()}`);
                    } else {
                      alert("Lütfen bir kod giriniz");
                    }
                  }}
                >
                  Katıl
                </Button>
                <p className="text-xs text-center text-gray-400 mt-4">
                  Veya sana gönderilen <b>davet linkine</b> tıkla.
                </p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
