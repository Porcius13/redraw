"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, query, where, getDocs, addDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function DrawLandingPage() {
    const params = useParams();
    const drawCode = params.drawCode as string;
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();

    const [pageLoading, setPageLoading] = useState(true);
    const [draw, setDraw] = useState<any>(null);
    const [error, setError] = useState("");

    // Auth Form State
    const [isLogin, setIsLogin] = useState(false); // Default to register for new users
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [authProcessing, setAuthProcessing] = useState(false);

    useEffect(() => {
        const checkDraw = async () => {
            try {
                const q = query(collection(db, "draws"), where("drawCode", "==", drawCode));
                const snap = await getDocs(q);
                if (snap.empty) {
                    alert("Çekiliş bulunamadı");
                    router.push("/");
                    return;
                }
                setDraw({ id: snap.docs[0].id, ...snap.docs[0].data() });
            } catch (e) {
                console.error(e);
            } finally {
                setPageLoading(false);
            }
        };
        checkDraw();
    }, [drawCode, router]);

    // Once user is authed and draw is loaded, check if already joined
    useEffect(() => {
        if (user && draw) {
            checkMembership();
        }
    }, [user, draw]);

    const checkMembership = async () => {
        if (!user || !draw) return;

        // Check if participant with this userId exists
        const q = query(collection(db, "draws", draw.id, "participants"), where("userId", "==", user.uid));
        const snap = await getDocs(q);

        if (!snap.empty) {
            // Already registered, go to detail
            router.push(`/davet/${drawCode}/${snap.docs[0].id}`);
        }
        // If not registered, we stay on this page to show "Join" button
    };

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setAuthProcessing(true);
        setError("");

        try {
            let userCred;
            if (isLogin) {
                userCred = await signInWithEmailAndPassword(auth, email, password);
            } else {
                userCred = await createUserWithEmailAndPassword(auth, email, password);
                await updateProfile(userCred.user, { displayName: name });
            }
            // Auth watcher will trigger checkMembership
        } catch (err: any) {
            setError(err.message === "Firebase: Error (auth/invalid-credential)." ? "Hatalı bilgi." : err.message);
        } finally {
            setAuthProcessing(false);
        }
    };

    const handleJoin = async () => {
        if (!user || !draw) return;
        setPageLoading(true);
        try {
            // Add participant
            const docRef = await addDoc(collection(db, "draws", draw.id, "participants"), {
                name: user.displayName || user.email?.split('@')[0] || "İsimsiz",
                email: user.email,
                userId: user.uid,
                joinedAt: new Date().toISOString(),
                status: 'accepted',
                photoURL: user.photoURL || null
            });
            router.push(`/davet/${drawCode}/${docRef.id}`);
        } catch (e) {
            alert("Katılırken hata oluştu");
            setPageLoading(false);
        }
    };

    if (pageLoading || authLoading) return <div className="min-h-screen bg-background-dark text-white flex items-center justify-center">Yükleniyor...</div>;

    return (
        <div className="min-h-screen bg-background-dark text-white p-6 font-display flex flex-col items-center justify-center relative overflow-hidden">
            {/* Decor */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-christmas-red/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="z-10 w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
                <div className="text-center mb-8">
                    <span className="text-5xl mb-2 block">🎄</span>
                    <h1 className="text-2xl font-bold">{draw?.name}</h1>
                    <p className="opacity-60 text-sm mt-1">Bu çekilişe katılmak için giriş yapmalısın.</p>
                </div>

                {user ? (
                    <div className="text-center">
                        <div className="w-20 h-20 bg-primary/20 text-primary rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 border-2 border-primary">
                            {user.displayName?.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-xl font-bold mb-1">Hoşgeldin, {user.displayName}</h2>
                        <p className="text-sm opacity-60 mb-6">{user.email}</p>

                        <Button onClick={handleJoin} className="w-full h-12 text-lg rounded-xl">
                            🎁 Çekilişe Katıl
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={handleAuth} className="space-y-4">
                        {!isLogin && (
                            <Input
                                placeholder="Adın Soyadın"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                                className="bg-black/20"
                            />
                        )}
                        <Input
                            type="email"
                            placeholder="E-posta"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            className="bg-black/20"
                        />
                        <Input
                            type="password"
                            placeholder="Şifre"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            className="bg-black/20"
                        />

                        {error && <div className="text-red-400 text-xs text-center">{error}</div>}

                        <Button type="submit" disabled={authProcessing} className="w-full h-12 rounded-xl">
                            {authProcessing ? "..." : (isLogin ? "Giriş Yap" : "Kayıt Ol ve Katıl")}
                        </Button>

                        <div className="text-center pt-2">
                            <button
                                type="button"
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-xs text-white/50 hover:text-white transition-colors"
                            >
                                {isLogin ? "Hesabın yok mu? Kayıt Ol" : "Zaten hesabın var mı? Giriş Yap"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
