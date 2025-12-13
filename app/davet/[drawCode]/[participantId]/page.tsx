"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Draw, Participant, saveParticipantPreference, getUserWishlist } from "@/lib/db";

export default function GuestViewPage() {
    const params = useParams();
    const drawCode = params.drawCode as string;
    const participantId = params.participantId as string;
    const router = useRouter();

    const [draw, setDraw] = useState<Draw | null>(null);
    const [participant, setParticipant] = useState<Participant | null>(null);
    const [assignment, setAssignment] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [receiverPreferences, setReceiverPreferences] = useState<string[]>([]);

    // My Preferences State
    const [myPreference, setMyPreference] = useState("");
    const [savingPref, setSavingPref] = useState(false);

    useEffect(() => {
        loadGuestData();
    }, [drawCode, participantId]);

    const loadGuestData = async () => {
        try {
            // 1. Find Draw by Code
            const q = query(collection(db, "draws"), where("drawCode", "==", drawCode));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                alert("Geçersiz çekiliş kodu");
                return;
            }

            const drawDoc = snapshot.docs[0];
            setDraw({ id: drawDoc.id, ...drawDoc.data() } as Draw);

            // 2. Get Participant
            const partRef = doc(db, "draws", drawDoc.id, "participants", participantId);
            const partSnap = await getDoc(partRef);
            if (!partSnap.exists()) {
                alert("Katılımcı bulunamadı");
                return;
            }
            const pData = partSnap.data();
            setParticipant({ id: partSnap.id, ...pData } as Participant);
            if (pData.preference) setMyPreference(pData.preference);

            // 3. Get Assignment (if matched)
            if (drawDoc.data().status === 'matched') {
                const assignQ = query(
                    collection(db, "draws", drawDoc.id, "assignments"),
                    where("giverParticipantId", "==", participantId)
                );
                const assignSnap = await getDocs(assignQ);
                if (!assignSnap.empty) {
                    const assignData = assignSnap.docs[0].data() as any;
                    setAssignment(assignData);

                    // 4. Try to get receiver's wishlist/preferences
                    const receiverPartRef = doc(db, "draws", drawDoc.id, "participants", assignData.receiverParticipantId);
                    const receiverPartSnap = await getDoc(receiverPartRef);
                    if (receiverPartSnap.exists()) {
                        const rData = receiverPartSnap.data();
                        let prefs: string[] = [];

                        // Draw specific hint
                        if (rData.preference) {
                            prefs.push(`📝 Not: ${rData.preference}`);
                        }

                        // Global Wishlist
                        if (rData.userId) {
                            try {
                                const wishlist = await getUserWishlist(rData.userId);
                                if (wishlist && wishlist.length > 0) {
                                    wishlist.forEach(item => prefs.push(`🎁 ${item}`));
                                }
                            } catch (err) {
                                console.error("Error fetching wishlist", err);
                            }
                        }

                        setReceiverPreferences(prefs);
                    }
                }
            }
        } catch (e) {
            console.error(e);
            alert("Hata oluştu");
        } finally {
            setLoading(false);
        }
    };

    const handleSavePreference = async () => {
        if (!draw || !participant) return;
        setSavingPref(true);
        try {
            await saveParticipantPreference(draw.id, participant.id, myPreference);
            alert("Tercihin kaydedildi!");
        } catch (e) {
            console.error(e);
            alert("Kaydedilemedi");
        } finally {
            setSavingPref(false);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-background-dark text-primary">Yükleniyor...</div>
    }

    // Waiting Screen (Before Match)
    if (draw?.status !== 'matched') {
        return (
            <div className="bg-background-dark min-h-screen flex flex-col items-center justify-center text-white p-6 text-center font-display">
                <span className="text-6xl mb-4">⏳</span>
                <h1 className="text-3xl font-bold mb-2">Henüz Çekiliş Yapılmadı</h1>
                <p className="opacity-70">Çekiliş sahibi başlatınca buraya tekrar gel!</p>
                <button onClick={() => window.location.reload()} className="mt-8 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full font-bold transition-colors">Sayfayı Yenile</button>
            </div>
        );
    }

    return (
        <div className="relative flex h-[100dvh] w-full flex-col max-w-md mx-auto bg-[#f6f8f6] dark:bg-[#102216] shadow-2xl overflow-hidden font-display">

            {/* Background Decor */}
            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 overflow-hidden">
                <div className="absolute top-[10%] left-[10%] w-3 h-3 bg-primary rounded-full opacity-80 rotate-12"></div>
                <div className="absolute top-[15%] right-[20%] w-2 h-4 bg-primary rounded-sm opacity-60 -rotate-45"></div>
                <div className="absolute top-[40%] left-[5%] w-2 h-2 bg-primary rounded-full opacity-50"></div>
                <div className="absolute top-[12%] right-[15%] w-3 h-3 bg-christmas-red rounded-full opacity-80 rotate-45"></div>
                <div className="absolute top-[25%] left-[25%] w-4 h-2 bg-christmas-red rounded-sm opacity-70 rotate-12"></div>
            </div>

            {/* Header */}
            <div className="relative z-20 flex flex-none items-center p-4 pt-6 pb-2 justify-between bg-transparent">
                <button className="text-white/80 hover:text-white hover:bg-white/10 rounded-full p-2 transition-colors flex size-10 shrink-0 items-center justify-center" onClick={() => router.push('/')}>
                    <span className="material-symbols-outlined text-[24px]">home</span>
                </button>
                <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">Yılbaşı Çekilişi</h2>
                <button className="flex w-12 items-center justify-center hover:opacity-80 transition-opacity" onClick={() => router.push('/')}>
                    <span className="text-primary text-base font-bold leading-normal tracking-[0.015em] shrink-0">Kapat</span>
                </button>
            </div>

            {/* Main Content */}
            <div className="relative z-20 flex flex-col items-center flex-1 px-6 pb-48 w-full overflow-y-auto">
                <div className="mb-6 flex items-center justify-center bg-white/5 border border-white/10 w-24 h-24 rounded-full shadow-[0_0_30px_rgba(255,59,48,0.3)] animate-pulse-slow">
                    <span className="text-6xl filter drop-shadow-lg">🎅</span>
                </div>
                <h1 className="text-white tracking-tight text-[32px] font-bold leading-tight text-center drop-shadow-sm mb-2">
                    Hediye Sahibin Belli Oldu! <span className="align-middle text-3xl">🎉</span>
                </h1>
                <p className="text-white/70 text-base font-normal leading-normal text-center max-w-[280px] mb-12">
                    Bu yıl kimin Noel Baba'sı olacağını görmek için aşağıya bak!
                </p>

                {/* Reveal Card */}
                <div className="w-full max-w-[320px] relative">
                    <div className="absolute -inset-4 bg-gradient-to-b from-primary/20 to-christmas-gold/20 rounded-3xl blur-xl opacity-50"></div>
                    <div className="relative bg-[#1a3022] rounded-[2rem] border-2 border-primary/30 p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] flex flex-col items-center text-center overflow-hidden">
                        <div className="absolute -top-12 -right-12 w-24 h-24 bg-christmas-red rotate-45"></div>
                        <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-christmas-red rotate-45"></div>

                        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/10 mb-6 backdrop-blur-sm">
                            <span className="text-christmas-gold material-symbols-outlined text-sm">star</span>
                            <span className="text-christmas-gold text-xs font-bold uppercase tracking-wider">Kime Alıyorsun?</span>
                        </div>

                        <div className="relative mb-6 group">
                            <div className="absolute inset-0 bg-primary rounded-full blur-md opacity-40 animate-pulse"></div>
                            <div
                                className="w-32 h-32 rounded-full bg-cover bg-center border-4 border-white/20 shadow-2xl relative z-10 flex items-center justify-center bg-surface-dark text-4xl font-bold text-white"
                            >
                                {assignment?.receiverName?.charAt(0)}
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-christmas-gold text-background-dark p-2 rounded-full border-2 border-[#1a3022] z-20 shadow-lg">
                                <span className="material-symbols-outlined text-xl">redeem</span>
                            </div>
                        </div>

                        <h3 className="text-white text-3xl font-bold mb-2 tracking-tight">{assignment?.receiverName}</h3>

                        {/* Preferences Display */}
                        {receiverPreferences.length > 0 ? (
                            <div className="mt-4 bg-white/10 rounded-xl p-3 text-left w-full">
                                <p className="text-christmas-gold text-xs font-bold uppercase mb-1 flex items-center gap-1">
                                    <span className="material-symbols-outlined text-[14px]">card_giftcard</span>
                                    Hediye İpuçları
                                </p>
                                <ul className="text-white/80 text-sm space-y-1">
                                    {receiverPreferences.map((pref, i) => (
                                        <li key={i} className="pl-1">{pref}</li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <p className="text-white/60 text-sm font-medium">Umarım seveceği bir hediye bulursun!</p>
                        )}
                    </div>
                </div>

                {/* My Preferences Section (Guest Input) */}
                <div className="w-full max-w-[320px] mt-8">
                    <div className="bg-[#1a3022]/50 border border-primary/20 rounded-2xl p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-christmas-gold">edit_note</span>
                            <h3 className="text-white font-bold text-sm">Noel Baba'na İpucu Bırak</h3>
                        </div>
                        <p className="text-white/60 text-xs mb-3">Seni çeken kişiye ne hediye alması gerektiği konusunda yardımcı ol.</p>

                        <div className="flex gap-2">
                            <input
                                value={myPreference}
                                onChange={(e) => setMyPreference(e.target.value)}
                                placeholder="Örn: Kırmızı atkı severim..."
                                className="flex-1 bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors placeholder:text-white/20"
                            />
                            <button
                                onClick={handleSavePreference}
                                disabled={savingPref}
                                className="bg-primary text-background-dark font-bold px-3 py-2 rounded-xl text-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center min-w-[60px]"
                            >
                                {savingPref ? <span className="material-symbols-outlined animate-spin text-lg">sync</span> : "Kaydet"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="fixed bottom-24 left-0 w-full z-30 p-4 bg-gradient-to-t from-[#f6f8f6] dark:from-[#102216] via-[#f6f8f6] dark:via-[#102216] to-transparent pt-4 max-w-md mx-auto left-1/2 -translate-x-1/2">
                <button
                    onClick={async () => {
                        if (navigator.share) {
                            try {
                                await navigator.share({
                                    title: 'Çekos - Yılbaşı Çekilişi',
                                    text: 'Benim kime hediye alacağım belli oldu! 🤫',
                                    url: window.location.href
                                });
                            } catch (err) {
                                console.error(err);
                            }
                        } else {
                            try {
                                await navigator.clipboard.writeText(window.location.href);
                                alert("Link kopyalandı!");
                            } catch (err) {
                                alert("Link kopyalanamadı");
                            }
                        }
                    }}
                    className="w-full bg-primary hover:bg-[#10d450] active:scale-[0.98] transition-all text-background-dark font-bold text-lg h-14 rounded-full flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(19,236,91,0.3)]"
                >
                    <span className="material-symbols-outlined">share</span>
                    <span>Sonucu Paylaş</span>
                </button>
                <div className="mt-4 text-center pb-2">
                    <button className="text-white/40 text-xs font-medium hover:text-white transition-colors uppercase tracking-widest">Sadece senin göreceğin bir sırdır</button>
                </div>
            </div>

        </div>
    );
}
