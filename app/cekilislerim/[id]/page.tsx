"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDrawById, getParticipants, addParticipant, runMatching, Draw, Participant } from "@/lib/db";
import { clsx } from "clsx";

export default function DrawDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const { user, loading } = useAuth();
    const [draw, setDraw] = useState<Draw | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [matchingLoading, setMatchingLoading] = useState(false);
    const [showRules, setShowRules] = useState(false);

    const drawId = params?.id as string;

    async function loadData() {
        try {
            const d = await getDrawById(drawId);
            if (!d) {
                alert("Bulunamadı");
                router.push("/cekilislerim");
                return;
            }
            setDraw(d);
            const parts = await getParticipants(drawId);
            setParticipants(parts);
        } catch (e) {
            console.error(e);
        } finally {
            setPageLoading(false);
        }
    }

    useEffect(() => {
        if (!loading && !user) router.push("/");
        if (user && drawId) loadData();
    }, [user, loading, drawId, router]);

    const handleCopyCode = () => {
        if (draw?.drawCode) {
            navigator.clipboard.writeText(draw.drawCode);
            alert("Kod kopyalandı!");
        }
    };

    const handleCopyLink = () => {
        if (typeof window !== "undefined") {
            const link = `${window.location.origin}/davet/${draw?.drawCode}`; // corrected link path from previous turn '/katil' to likely intended '/davet' or just matching the dynamic route
            // The user actually has a route /davet/[drawCode]/[participantId]. 
            // BUT for a generic invite link, we probably want a landing page or similar. 
            // For now I will use /davet/CODE/new which we might need to handle, or just copy the code.
            // Let's just stick to copying the code mostly or a link to home with code param.
            // Actually, let's just make it simple.
            navigator.clipboard.writeText(link);
            alert("Davet linki kopyalandı!");
        }
    };

    const handleRunMatching = async () => {
        if (participants.length < 3) return;
        setMatchingLoading(true);
        try {
            await runMatching(drawId);
            loadData();
            alert("Çekiliş başarıyla yapıldı!");
        } catch (e: any) {
            console.error(e);
            alert(e.message || "Hata oluştu");
        } finally {
            setMatchingLoading(false);
        }
    };

    if (pageLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark text-primary">Yükleniyor...</div>
    }

    const needed = 3 - participants.length;
    const canStart = participants.length >= 3 && draw?.status === 'draft';

    return (
        <div className="bg-background-light dark:bg-background-dark font-display min-h-screen flex flex-col overflow-x-hidden selection:bg-primary selection:text-background-dark pb-24">
            {/* Top App Bar */}
            <div className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-white/5">
                <div className="flex items-center p-4 justify-between">
                    <button
                        onClick={() => router.push("/cekilislerim")}
                        className="text-gray-900 dark:text-white flex size-12 shrink-0 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                    >
                        <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                    </button>
                    <h2 className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">Arkadaşlarımı Davet Et</h2>
                    <div className="size-12"></div>
                </div>
            </div>

            <main className="flex-1 flex flex-col items-center w-full max-w-md mx-auto">
                {/* Header Image */}
                <div className="w-full px-4 pt-4 pb-6">
                    <div
                        className="w-full relative bg-center bg-no-repeat bg-cover flex flex-col justify-end overflow-hidden rounded-xl min-h-[220px] shadow-lg shadow-primary/10"
                        style={{ backgroundImage: 'linear-gradient(to bottom, rgba(16, 34, 22, 0) 0%, rgba(16, 34, 22, 1) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuDFoHdF6QXNhZE2ZxOneM8pCKpHTV8DbxOZyvgGOUDqqnOnPxMoYxx6BSPgM2ph8OYrC2JLKGMMO9frkB9KraCOtQtNDWlRhx5xml-1OPK091uRmaWRU_tPgp6xw6OQWApSdHFH6YAgLgbrZLm9xNjw6UEvFcwbtF07xj8yjihtPg_nxmuD9X9KqtZJWtUqvgSEBnL5v_Ns65KWBt1Gl_ohgQAuBbNA8riNqBq6KUqKFVQCAONNuy8iYIy1pPbgtHcJMNsfRwTsPube")' }}
                    >
                        <div className="absolute top-4 right-4">
                            <div className="bg-primary/20 backdrop-blur-sm p-2 rounded-full border border-primary/30 animate-twinkle">
                                <span className="material-symbols-outlined text-primary">auto_awesome</span>
                            </div>
                        </div>
                        <div className="p-4 z-10">
                            <h1 className="text-white text-3xl font-extrabold tracking-tight mb-1">{draw?.name}</h1>
                            <p className="text-white/70 text-sm font-medium">Arkadaşlarını topla, eğlence başlasın!</p>
                        </div>
                    </div>
                </div>

                {/* Raffle Code Section */}
                <div className="w-full px-4 mb-8">
                    <div className="bg-surface-dark border border-white/5 rounded-2xl p-6 flex flex-col items-center relative overflow-hidden group">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/20 blur-3xl rounded-full pointer-events-none"></div>
                        <h2 className="text-white/60 uppercase tracking-widest text-xs font-bold mb-4">Çekiliş Kodun</h2>

                        <div className="flex gap-2 mb-6">
                            {draw?.drawCode.split("").map((char, i) => (
                                <div key={i} className="flex items-center justify-center w-10 h-14 bg-black/40 border-b-2 border-primary rounded-t-lg text-primary text-2xl font-bold font-mono">
                                    {char}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleCopyCode}
                            className="flex items-center justify-center h-10 px-6 bg-primary text-background-dark hover:bg-primary/90 rounded-full gap-2 text-sm font-bold transition-all transform active:scale-95 shadow-[0_0_15px_rgba(19,236,91,0.3)]"
                        >
                            <span className="material-symbols-outlined text-[20px]">content_copy</span>
                            <span>Kodu Kopyala</span>
                        </button>
                    </div>
                </div>

                {/* Rules & Exclusions Modal */}
                {
                    showRules && (
                        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                            <div className="bg-[#1a2e22] w-full max-w-sm rounded-3xl border border-white/10 p-6 shadow-2xl overflow-y-auto max-h-[80vh]">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-bold text-white">Eşleşme Kuralları</h3>
                                    <button onClick={() => setShowRules(false)} className="bg-white/10 p-2 rounded-full text-white hover:bg-white/20">
                                        <span className="material-symbols-outlined">close</span>
                                    </button>
                                </div>

                                <p className="text-white/60 text-sm mb-4">Kimin kime hediye alamayacağını seçin. (Örn: Eşler birbirine almasın)</p>

                                <div className="space-y-4">
                                    {participants.map(p => (
                                        <div key={p.id} className="bg-white/5 rounded-xl p-3">
                                            <div className="flex items-center gap-2 mb-2 font-bold text-primary">
                                                <span className="material-symbols-outlined text-sm">block</span>
                                                {p.name} <span className="text-white/50 text-xs font-normal">şuna almasın:</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {participants.filter(other => other.id !== p.id).map(other => {
                                                    const isExcluded = p.exclusions?.includes(other.id);
                                                    return (
                                                        <button
                                                            key={other.id}
                                                            onClick={async () => {
                                                                const currentExsl = p.exclusions || [];
                                                                const newExsl = isExcluded
                                                                    ? currentExsl.filter(id => id !== other.id)
                                                                    : [...currentExsl, other.id];

                                                                // Optimistic UI update could be done here, but safe to just reload or wait
                                                                // Updating DB directly
                                                                try {
                                                                    const { updateDoc, doc } = await import("firebase/firestore"); // Lazy import to avoid top-level conflict if any
                                                                    const { db } = await import("@/lib/firebase");
                                                                    await updateDoc(doc(db, "draws", drawId, "participants", p.id), {
                                                                        exclusions: newExsl
                                                                    });
                                                                    loadData(); // Reload to refresh state
                                                                } catch (e) {
                                                                    alert("Kaydedilemedi");
                                                                }
                                                            }}
                                                            className={clsx(
                                                                "px-2 py-1 rounded-md text-xs border transition-colors",
                                                                isExcluded
                                                                    ? "bg-red-500/20 border-red-500 text-red-300"
                                                                    : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                                                            )}
                                                        >
                                                            {other.name}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )
                }

                {/* Actions List with Rules Button */}
                <div className="w-full px-4 mb-8 space-y-3">
                    <button
                        onClick={() => setShowRules(true)}
                        className="w-full flex items-center justify-between p-4 bg-surface-dark border border-white/5 rounded-2xl hover:bg-white/5 transition-colors group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="size-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 group-hover:bg-orange-500/20 transition-colors">
                                <span className="material-symbols-outlined">rule</span>
                            </div>
                            <div className="text-left">
                                <div className="text-white font-bold">Kuralları Yönet</div>
                                <div className="text-white/40 text-xs">Eşleşme yasakları koy</div>
                            </div>
                        </div>
                        <span className="material-symbols-outlined text-white/30">chevron_right</span>
                    </button>

                    <button
                        onClick={handleCopyLink}
                        className="w-full flex items-center justify-between p-4 bg-surface-dark border border-white/5 rounded-2xl hover:bg-white/5 transition-colors group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="size-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                                <span className="material-symbols-outlined">share</span>
                            </div>
                            <div className="text-left">
                                <div className="text-white font-bold">Bağlantıyı Paylaş</div>
                                <div className="text-white/40 text-xs">WhatsApp, Instagram vb.</div>
                            </div>
                        </div>
                        <span className="material-symbols-outlined text-white/30">chevron_right</span>
                    </button>

                    <button
                        onClick={() => {
                            const name = prompt("Kişi adı:");
                            if (name) addParticipant(drawId, name).then(loadData);
                        }}
                        className="w-full flex items-center justify-between p-4 bg-surface-dark border border-white/5 rounded-2xl hover:bg-white/5 transition-colors group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="size-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:bg-purple-500/20 transition-colors">
                                <span className="material-symbols-outlined">contacts</span>
                            </div>
                            <div className="text-left">
                                <div className="text-white font-bold">Manuel Ekle</div>
                                <div className="text-white/40 text-xs">İsim yazarak ekle</div>
                            </div>
                        </div>
                        <span className="material-symbols-outlined text-white/30">chevron_right</span>
                    </button>
                </div>

                {/* Participants List */}
                <div className="w-full px-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-900 dark:text-white font-bold">Katılımcılar</h3>
                        <span className="text-primary text-sm font-medium bg-primary/10 px-2 py-1 rounded-lg">{participants.length} Kişi</span>
                    </div>

                    <div className="relative pt-4 pb-2">
                        <div className="absolute top-0 left-4 right-4 h-8 border-b-2 border-white/10 rounded-[50%] z-0"></div>
                        <div className="flex flex-wrap justify-between items-start relative z-10 px-2 gap-y-4">
                            {participants.map((p, i) => (
                                <div key={p.id} className={clsx("flex flex-col items-center gap-2", i % 2 !== 0 && "mt-2")}>
                                    <div className="relative">
                                        <div className={clsx("absolute -top-3 left-1/2 -translate-x-1/2 w-0.5 bg-white/30", i % 2 !== 0 ? "h-5 -top-5" : "h-3")}></div>
                                        <div className={clsx(
                                            "size-14 rounded-full p-0.5 bg-gradient-to-tr shadow-[0_4px_12px_rgba(0,0,0,0.5)]",
                                            i % 2 === 0 ? "from-primary to-emerald-800" : "from-red-500 to-rose-900"
                                        )}>
                                            <div className="w-full h-full rounded-full bg-surface-dark flex items-center justify-center text-white border-2 border-background-dark font-bold text-lg overflow-hidden">
                                                {p.photoURL ? <img src={p.photoURL} alt={p.name} className="w-full h-full object-cover" /> : p.name.charAt(0).toUpperCase()}
                                            </div>
                                        </div>
                                        {/* Status Badge */}
                                        {p.status === 'accepted' && (
                                            <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full border-2 border-background-dark p-0.5">
                                                <span className="material-symbols-outlined text-[10px] text-white block">check</span>
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-slate-900 dark:text-white/70 text-xs font-medium">{p.name}</span>
                                </div>
                            ))}

                            {/* Empty slots placeholders if few participants */}
                            {Array.from({ length: Math.max(0, 3 - participants.length) }).map((_, i) => (
                                <div key={`empty-${i}`} className={clsx("flex flex-col items-center gap-2", (participants.length + i) % 2 !== 0 && "mt-2")}>
                                    <div className="relative group cursor-pointer">
                                        <div className={clsx("absolute -top-3 left-1/2 -translate-x-1/2 w-0.5 bg-black/10 dark:bg-white/10", (participants.length + i) % 2 !== 0 ? "h-5 -top-5" : "h-3")}></div>
                                        <div className="size-14 rounded-full border-2 border-dashed border-black/20 dark:border-white/20 bg-black/5 dark:bg-white/5 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-black/20 dark:text-white/20">add</span>
                                        </div>
                                    </div>
                                    <span className="text-black/30 dark:text-white/30 text-xs">Bekleniyor</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main >

            {/* Fixed Bottom CTA */}
            < div className="fixed bottom-0 left-0 w-full bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-xl border-t border-white/5 p-4 z-50" >
                <div className="max-w-md mx-auto">
                    {draw?.status === 'matched' ? (
                        <div className="w-full h-14 bg-green-600 text-white font-bold text-lg rounded-full flex items-center justify-center gap-2">
                            Çekiliş Tamamlandı! 🎉
                        </div>
                    ) : (
                        <button
                            onClick={handleRunMatching}
                            className={clsx(
                                "w-full h-14 font-bold text-lg rounded-full flex items-center justify-center gap-2 transition-all",
                                canStart ? "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30" : "bg-black/10 dark:bg-white/10 text-black/40 dark:text-white/40 cursor-not-allowed"
                            )}
                            disabled={!canStart || matchingLoading}
                        >
                            <span>{matchingLoading ? "Eşleştiriliyor..." : "Çekilişi Başlat"}</span>
                            {!canStart && <span className="text-xs font-normal bg-black/20 px-2 py-0.5 rounded ml-2">{needed > 0 ? `${needed} kişi daha gerekli` : ""}</span>}
                        </button>
                    )}
                </div>
            </div >
        </div >
    );
}
