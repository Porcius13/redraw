"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { listDrawsForUser, Draw } from "@/lib/db";
import { useRouter } from "next/navigation";

export default function Dashboard() {
    const { user, loading } = useAuth();
    const [draws, setDraws] = useState<Draw[]>([]);
    const router = useRouter();
    const [fetching, setFetching] = useState(true);

    const [filter, setFilter] = useState<'all' | 'active' | 'past'>('all'); // Moved here

    useEffect(() => {
        if (!loading && !user) {
            router.push("/");
            return;
        }

        if (user) {
            listDrawsForUser(user.uid)
                .then(setDraws)
                .catch(console.error)
                .finally(() => setFetching(false));
        }
    }, [user, loading, router]);

    if (loading || fetching) {
        return (
            <div className="min-h-screen flex items-center justify-center text-primary bg-background-light dark:bg-background-dark">
                Yükleniyor...
            </div>
        );
    }


    // Filter draws
    const filteredDraws = draws.filter(d => {
        if (filter === 'all') return true;
        if (filter === 'active') return d.status === 'draft' || d.status === 'matched'; // Pending or In Progress
        if (filter === 'past') return d.status === 'completed'; // Assuming completed. Or maybe matched is past? 
        // Let's broaden 'active' to draft (waiting to start)
        // 'past' to matched (done)? No, matched is still active usually until exchange day.
        // Let's say 'past' is empty for now or explicitly 'completed' if we had that state.
        // Or let's treat 'matched' as active too.
        return false;
    });

    // Let's refine based on typical user expectation:
    // Active: Draft (Not started) or Ready
    // Past: Matched (implied 'done' for this MVP??) - Actually 'matched' is ongoing.
    // Let's use:
    // Active: All (Draft, Matched)
    // Past: None for now unless we add 'Archive' feature.
    // OR:
    // 'Devam Edenler': status != 'completed'
    // 'Geçmiş': status == 'completed'
    const displayDraws = draws.filter(d => {
        if (filter === 'active') return d.status !== 'completed';
        if (filter === 'past') return d.status === 'completed';
        return true;
    });

    // Recent draws (first 5 of filtered)
    const recentDraws = displayDraws.slice(0, 5);

    return (
        <div className="relative flex h-auto min-h-screen w-full flex-col max-w-md mx-auto festive-bg shadow-2xl bg-background-light dark:bg-background-dark">
            {/* TopAppBar */}
            <header className="flex items-center p-4 pt-6 justify-between sticky top-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md">
                <div className="text-primary flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-dark/50">
                    <span className="material-symbols-outlined text-3xl">forest</span>
                </div>
                <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center pr-12">Yılbaşı Çekilişi</h2>
            </header>

            {/* Main Content */}
            <main className="flex-1 px-4 pb-24">
                {/* HeadlineText */}
                <div className="flex flex-col items-center pt-4 pb-8">
                    <h1 className="text-slate-900 dark:text-white tracking-tight text-[32px] font-extrabold leading-tight text-center">
                        Ho Ho Ho, <span className="text-primary">{user?.displayName?.split(' ')[0] || "Kullanıcı"}!</span>
                    </h1>
                    <p className="text-slate-600 dark:text-text-secondary text-base font-normal leading-normal pt-2 text-center max-w-[280px]">
                        Arkadaşlarınla hediyeleşmeye başlamak için bir seçenek seç
                    </p>
                </div>

                {/* Create Raffle Card */}
                <div className="@container mb-6">
                    <div className="group relative flex flex-col items-stretch justify-start rounded-xl overflow-hidden bg-white dark:bg-surface-dark shadow-lg transition-transform active:scale-[0.98]">
                        {/* Decorative Image Area */}
                        <div
                            className="w-full h-32 bg-center bg-cover relative"
                            style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDJaWDQC7MOn6zAnPzYD2-dYKlmVPPXxZqXAitOBshBO0zZcGG42DSPFXd217DuUdb3yoU7w2WnVg6z3OfZTVCn9cw88ZRS-5OzMkPUSxE5sbeXwcYiQVcWVoNskRMpJ5WBgD26JvD5NZq6UdY7001QxvcSgn-NeJKZH0P72pVKNxbVaAiTYVbur7VCLIFT4H1_vL0ELRimQo-iH1YgCz2jEXVUeir8wVT-uyDHtlL4n7xrVEnthHw938qiqu_-v377pxIWF7c5DcoF")' }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-surface-dark to-transparent"></div>
                            <div className="absolute top-4 right-4 bg-primary text-background-dark rounded-full p-2 shadow-lg">
                                <span className="material-symbols-outlined block">add_circle</span>
                            </div>
                        </div>
                        <div className="flex w-full grow flex-col items-stretch justify-center gap-1 p-5 -mt-6 relative z-10">
                            <h3 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">Yeni Çekiliş Oluştur</h3>
                            <p className="text-slate-600 dark:text-text-secondary text-sm font-normal leading-normal mb-4">
                                Kendi grubunu kur, kuralları belirle ve arkadaşlarını davet et.
                            </p>
                            <button
                                onClick={() => router.push("/cekilislerim/yeni")}
                                className="flex w-full cursor-pointer items-center justify-center rounded-full h-12 px-6 bg-primary hover:bg-primary-dark transition-colors text-background-dark text-base font-bold leading-normal shadow-[0_0_15px_rgba(19,236,91,0.3)]"
                            >
                                <span className="mr-2">Oluştur</span>
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Join Raffle Card */}
                <div className="@container">
                    <div className="group relative flex flex-col items-stretch justify-start rounded-xl overflow-hidden bg-white dark:bg-surface-dark shadow-lg transition-transform active:scale-[0.98]">
                        {/* Decorative Image Area */}
                        <div
                            className="w-full h-32 bg-center bg-cover relative"
                            style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDnsZfQXRN7QG4J0JOv6gYUWTZfw_LA9sZKAL9SsuzdPIkhFHBbvIYKSkkYERx9pTX7_Mn1P6Qj3TsWonFV7_T1aK7J-G0_10hQ5ge0oB5jVnYUwOQsu-H8PLEJT0iBuTXUN-_m-LylsqCiVj34eNVG4qMywcwdKPfJcDR0i5LCIuzlRGw_VbrrUWq7EFkOEG7xGVhTRLeQeWt4X_Ic2fJt-ZO69cYQxAN8mw1R7suM5bgeJaB5v1FPcSidckD8wF9IxIO16T1mMTin")' }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-surface-dark to-transparent"></div>
                            <div className="absolute top-4 right-4 bg-white dark:bg-white/10 text-primary rounded-full p-2 shadow-lg border border-primary/20">
                                <span className="material-symbols-outlined block">confirmation_number</span>
                            </div>
                        </div>
                        <div className="flex w-full grow flex-col items-stretch justify-center gap-1 p-5 -mt-6 relative z-10">
                            <h3 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">Çekilişe Katıl</h3>
                            <p className="text-slate-600 dark:text-text-secondary text-sm font-normal leading-normal mb-4">
                                Davet kodun mu var? Kodunu gir ve eğlenceye ortak ol.
                            </p>
                            <button
                                onClick={() => {
                                    const code = prompt("Çekiliş Kodunu Girin:");
                                    if (code) router.push(`/davet/${code.trim()}`);
                                }}
                                className="flex w-full cursor-pointer items-center justify-center rounded-full h-12 px-6 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors text-slate-900 dark:text-white text-base font-bold leading-normal"
                            >
                                <span>Katıl</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick History / Sorting */}
                <div className="mt-8">
                    <div className="flex justify-between items-center px-2 mb-3">
                        <h4 className="text-slate-900 dark:text-white font-bold text-sm uppercase tracking-wider opacity-80">
                            {filter === 'all' ? 'Tüm Çekilişler' : filter === 'active' ? 'Devam Edenler' : 'Geçmiş'}
                        </h4>
                        <div className="flex gap-2">
                            <button onClick={() => setFilter('active')} className={`text-xs font-semibold ${filter === 'active' ? 'text-primary' : 'text-gray-500'}`}>Aktif</button>
                            <button onClick={() => setFilter('all')} className={`text-xs font-semibold ${filter === 'all' ? 'text-primary' : 'text-gray-500'}`}>Tümü</button>
                        </div>
                    </div>

                    {displayDraws.length > 0 ? (
                        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
                            {displayDraws.map((draw, i) => (
                                <div
                                    key={draw.id}
                                    onClick={() => router.push(`/cekilislerim/${draw.id}`)}
                                    className="flex-shrink-0 w-32 h-32 rounded-xl bg-surface-dark border border-white/5 relative overflow-hidden flex flex-col items-center justify-center p-2 text-center group cursor-pointer"
                                >
                                    <div
                                        className="absolute inset-0 bg-cover bg-center opacity-30 group-hover:opacity-40 transition-opacity"
                                        style={{ backgroundImage: i % 2 === 0 ? 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDb6M8mQ8OQpdbFh4naNs_LXcNj5TkDB-7SOZ3-mS_GO-qnuhWpfTtmA8dxzl7BnGKfBHFYgSW0ONuKeFNTgjl4ajEdNYCv7bl6hpcU-zI9Q2z7wBKwSHecvgDBetBIzHtu6l1MZKm75zW9kH13Llq_xB8nfZ4O0n84s2SyEFpxxi9cCmQzcINF58vQxAN8mw1R7suM5bgeJaB5v1FPcSidckD8wF9IxIO16T1mMTin")' : 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCAledYmCW96IjESbl7V_vwe_tYYAXC1Lsg86uewHnD7z-AcDRAeedHrTmhjwvx51fn-f0bh8c2wgK0FDCLtJ3_Jlo9sbnH_AapfJoZmpe2ZIm41Hcbbwu4N8OAUXtRixsSKZyJW-8Y5DiH4TIb7QVgaD1CsP59VHiwjReTqi818j7siBTBrYdsSX0FvRMO6UmyiV2MUkniupy7YpyTbCGyJTMjcIJtaOoVfoXkeJuuooU0Yr-poLU1c0y53vcKS_23WQPXCs_AP3Gb")' }}
                                    ></div>
                                    <div className="relative z-10">
                                        <div className={`w-10 h-10 rounded-full ${i % 2 === 0 ? 'bg-primary/20 text-primary' : 'bg-white/10 text-white'} flex items-center justify-center mb-2 mx-auto`}>
                                            <span className="material-symbols-outlined text-lg">{i % 2 === 0 ? 'groups' : 'redeem'}</span>
                                        </div>
                                        <p className="text-white text-xs font-bold truncate w-full px-1">{draw.name}</p>
                                        <p className="text-text-secondary text-[10px]">
                                            {draw.status === 'matched' ? 'Eşleşti' :
                                                draw.status === 'draft' ? 'Taslak' : draw.status}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-sm text-gray-500 py-4">Bu kategoride çekiliş yok.</div>
                    )}
                </div>
            </main>

            {/* Navigation Bar */}
            <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1A1A1A] dark:bg-[#1A1A1A] border border-white/10 shadow-2xl rounded-full px-6 py-3 flex items-center gap-8 backdrop-blur-xl z-50">
                <button className="flex flex-col items-center justify-center gap-1 text-primary">
                    <span className="material-symbols-outlined filled">home</span>
                    <span className="text-[10px] font-medium">Ana Sayfa</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-white transition-colors" onClick={() => router.push("/profil")}>
                    <span className="material-symbols-outlined">person</span>
                    <span className="text-[10px] font-medium">Profil</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-white transition-colors" onClick={() => router.push("/ayarlar")}>
                    <span className="material-symbols-outlined">settings</span>
                    <span className="text-[10px] font-medium">Ayarlar</span>
                </button>
            </nav>
        </div>
    );
}
