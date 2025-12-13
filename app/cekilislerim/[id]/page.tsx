"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDrawById, getParticipants, runMatching, removeParticipant, Draw, Participant } from "@/lib/db";
import { clsx } from "clsx";

export default function DrawDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const { user, loading } = useAuth();
    const [draw, setDraw] = useState<Draw | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [matchingLoading, setMatchingLoading] = useState(false);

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

    const handleCopyLink = () => {
        if (typeof window !== "undefined" && draw?.drawCode) {
            const link = `${window.location.origin}/davet/${draw.drawCode}`;
            navigator.clipboard.writeText(link);
            alert("Davet linki kopyalandı! Arkadaşlarına gönder.");
        }
    };

    const handleRunMatching = async () => {
        if (participants.length < 3) return alert("En az 3 kişi gerekli!");
        if (!confirm("Çekilişi başlatmak istiyor musun? Bu işlem geri alınamaz.")) return;

        setMatchingLoading(true);
        try {
            await runMatching(drawId);
            alert("Çekiliş başarıyla yapıldı! 🎄");
            loadData();
        } catch (e: any) {
            console.error(e);
            alert(e.message || "Hata oluştu");
        } finally {
            setMatchingLoading(false);
        }
    };

    const handleDelete = async (pId: string) => {
        if (!confirm("Bu kişiyi çıkarmak istediğine emin misin?")) return;
        try {
            await removeParticipant(drawId, pId);
            setParticipants(prev => prev.filter(p => p.id !== pId));
        } catch (e) {
            alert("Silinemedi");
        }
    };

    // Format Date
    const formattedDate = draw?.date ? new Date(draw.date) : new Date();
    const day = formattedDate.getDate();
    const month = formattedDate.toLocaleDateString('tr-TR', { month: 'long' });

    if (pageLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark text-primary">
                <span className="material-symbols-outlined animate-spin text-4xl">hg_relevance</span>
            </div>
        )
    }

    return (
        <div className="relative flex h-full min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display antialiased selection:bg-primary selection:text-black">
            {/* Decorative Background Glow */}
            <div className="fixed top-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/20 blur-[120px] rounded-full pointer-events-none z-0"></div>
            <div className="fixed bottom-[-10%] left-[-10%] w-[250px] h-[250px] bg-primary/10 blur-[100px] rounded-full pointer-events-none z-0"></div>

            {/* Top App Bar */}
            <header className="relative z-10 flex items-center p-4 pt-6 pb-2 justify-between sticky top-0 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md transition-colors">
                <button
                    onClick={() => router.push("/cekilislerim")}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    <span className="material-symbols-outlined text-slate-900 dark:text-white text-[24px]">arrow_back</span>
                </button>
                <h2 className="text-lg font-bold leading-tight tracking-tight flex-1 text-center pr-10">Katılımcılar</h2>
            </header>

            {/* Main Content */}
            <main className="relative z-10 flex-1 px-4 pb-32 max-w-md mx-auto w-full">
                {/* Headline Section */}
                <div className="pt-2 pb-6">
                    <h1 className="text-[32px] font-extrabold leading-tight tracking-tight mb-2">{draw?.name} <span className="text-primary">🎄</span></h1>
                    <p className="text-slate-500 dark:text-gray-400 text-sm font-medium">Arkadaşlarınla hediyeleşme zamanı!</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 gap-3 mb-8">
                    {/* Participants Count */}
                    <div className="flex flex-col gap-1 rounded-2xl border border-slate-200 dark:border-primary/30 bg-white dark:bg-surface-dark p-4 items-start shadow-sm relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 bg-primary/10 w-16 h-16 rounded-full group-hover:bg-primary/20 transition-colors"></div>
                        <span className="material-symbols-outlined text-primary mb-1">groups</span>
                        <p className="text-3xl font-bold leading-tight text-slate-900 dark:text-white">{participants.length}</p>
                        <p className="text-slate-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">Katılımcı</p>
                    </div>
                    {/* Date Info Card */}
                    <div className="flex flex-col gap-1 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark p-4 items-start shadow-sm relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 bg-red-500/10 w-16 h-16 rounded-full group-hover:bg-red-500/20 transition-colors"></div>
                        <span className="material-symbols-outlined text-red-400 mb-1">calendar_month</span>
                        <p className="text-3xl font-bold leading-tight text-slate-900 dark:text-white">{day}</p>
                        <p className="text-slate-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider">{month}</p>
                    </div>
                </div>

                {/* List Header */}
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Liste</h3>
                    <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">{participants.length > 0 ? "Hazırlanıyor" : "Boş"}</span>
                </div>

                {/* List Items */}
                <div className="flex flex-col gap-3">
                    {participants.map((p) => (
                        <div key={p.id} className="group flex items-center gap-4 bg-white dark:bg-surface-dark border border-transparent hover:border-primary/50 dark:hover:border-primary/50 transition-all rounded-2xl p-3 pr-4 shadow-sm">
                            <div className="relative shrink-0">
                                <div
                                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-12 w-12 ring-2 ring-offset-2 ring-offset-background-light dark:ring-offset-background-dark ring-primary flex items-center justify-center bg-primary/20 text-primary font-bold text-xl"
                                    style={p.photoURL ? { backgroundImage: `url("${p.photoURL}")` } : {}}
                                >
                                    {!p.photoURL && p.name.charAt(0).toUpperCase()}
                                </div>
                                <div className={clsx(
                                    "absolute bottom-0 right-0 size-3 rounded-full border-2 border-white dark:border-surface-dark",
                                    p.status === 'accepted' ? "bg-primary" : "bg-amber-400"
                                )}></div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-base font-bold leading-tight truncate">{p.name}</p>
                                <p className={clsx("text-xs truncate", p.status === 'accepted' ? "text-slate-500 dark:text-gray-400" : "text-amber-500")}>
                                    {p.status === 'accepted' ? (p.email || "Kabul edildi") : "Davet beklemede"}
                                </p>
                            </div>
                            {draw?.ownerId === user?.uid && (
                                <button
                                    onClick={() => handleDelete(p.id)}
                                    className="text-slate-400 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5"
                                >
                                    <span className="material-symbols-outlined text-[24px]">delete</span>
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {participants.length === 0 && (
                    <div className="mt-8 flex flex-col items-center justify-center opacity-50">
                        <span className="material-symbols-outlined text-4xl mb-2 text-slate-400 dark:text-gray-600">celebration</span>
                        <p className="text-sm text-center text-slate-400 dark:text-gray-500">Daha fazla eğlence için<br />arkadaşlarını eklemeye devam et!</p>
                    </div>
                )}
            </main>

            {/* Bottom Action Bar */}
            <div className="fixed bottom-24 left-0 right-0 z-50 p-4 bg-gradient-to-t from-background-light dark:from-background-dark via-background-light dark:via-background-dark to-transparent pt-4">
                <div className="flex gap-3 max-w-lg mx-auto w-full">
                    {/* Secondary Action: Add Person */}
                    <button
                        onClick={handleCopyLink}
                        className="flex items-center justify-center size-14 shrink-0 rounded-full bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-white hover:scale-105 active:scale-95 transition-transform shadow-lg backdrop-blur-sm"
                    >
                        <span className="material-symbols-outlined">person_add</span>
                    </button>

                    {/* Primary Action */}
                    {(() => {
                        const currentParticipant = participants.find(p => p.userId === user?.uid);

                        // 1. Draw is MATCHED -> Show Result Button
                        if (draw?.status === 'matched') {
                            if (currentParticipant) {
                                return (
                                    <button
                                        onClick={() => router.push(`/davet/${draw.drawCode}/${currentParticipant.id}`)}
                                        className="flex-1 flex items-center justify-center gap-2 rounded-full font-bold text-lg bg-primary text-background-dark hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(19,236,91,0.4)]"
                                    >
                                        <span className="material-symbols-outlined">redeem</span>
                                        <span>Sonucumu Gör</span>
                                    </button>
                                );
                            } else {
                                return (
                                    <div className="flex-1 flex items-center justify-center rounded-full bg-gray-500/20 text-gray-500 font-bold border border-gray-500/20">
                                        Çekiliş Tamamlandı
                                    </div>
                                );
                            }
                        }

                        // 2. Draw is DRAFT -> Show Start Button (Owner) or Waiting (Guest)
                        if (draw?.ownerId === user?.uid) {
                            return (
                                <button
                                    onClick={handleRunMatching}
                                    disabled={matchingLoading || participants.length < 3}
                                    className={clsx(
                                        "flex-1 flex items-center justify-center gap-2 rounded-full font-bold text-lg hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(19,236,91,0.4)]",
                                        (participants.length < 3)
                                            ? "bg-gray-400 cursor-not-allowed opacity-50"
                                            : "bg-primary text-background-dark"
                                    )}
                                >
                                    <span className="material-symbols-outlined">casino</span>
                                    <span>{matchingLoading ? "Eşleştiriliyor..." : "Çekilişi Başlat"}</span>
                                </button>
                            );
                        } else {
                            return (
                                <div className="flex-1 flex items-center justify-center rounded-full bg-gray-500/20 text-gray-500 font-bold border border-gray-500/20">
                                    Yönetici Başlatabilir
                                </div>
                            );
                        }
                    })()}
                </div>
                {/* iOS Home Indicator Safe Area spacing */}
                <div className="h-1 w-full"></div>
            </div>
        </div>
    );
}
