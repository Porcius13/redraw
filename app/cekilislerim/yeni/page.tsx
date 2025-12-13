"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createDraw } from "@/lib/db";
import { clsx } from "clsx";

export default function CreateDrawPage() {
    const router = useRouter();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        date: "",
        time: "12:00", // Default time
        minBudget: 0,
        maxBudget: 0,
        notes: ""
    });
    const [loading, setLoading] = useState(false);

    // Helper to handle budget pills
    const handleBudgetSelect = (min: number, max: number) => {
        setFormData(prev => ({ ...prev, minBudget: min, maxBudget: max }));
    };

    const handleSubmit = async () => {
        if (!user) return;
        if (!formData.name) return alert("Lütfen etkinlik adını girin.");
        if (!formData.date) return alert("Lütfen bir tarih seçin.");

        setLoading(true);
        try {
            const drawData = { ...formData };
            const drawId = await createDraw(user.uid, drawData);

            // Auto-join the creator
            try {
                // Dynamic import to ensure Firebase is loaded (or use standard if imports are top-level)
                const { db } = await import("@/lib/firebase");
                const { collection, addDoc } = await import("firebase/firestore");

                await addDoc(collection(db, "draws", drawId, "participants"), {
                    name: user.displayName || user.email?.split('@')[0] || "İsimsiz",
                    email: user.email,
                    userId: user.uid,
                    joinedAt: new Date().toISOString(),
                    status: 'accepted', // Auto-accept creator
                    photoURL: user.photoURL || null
                });
            } catch (err) {
                console.error("Creator auto-join failed", err);
                // Non-blocking error, user can join later manually if needed, but ideally shouldn't fail
            }

            router.push(`/cekilislerim/${drawId}`);
        } catch (error) {
            console.error(error);
            alert("Bir hata oluştu.");
        } finally {
            setLoading(false);
        }
    };

    const budgetOptions = [
        { label: "100₺ - 250₺", min: 100, max: 250 },
        { label: "250₺ - 500₺", min: 250, max: 500 },
        { label: "500₺ +", min: 500, max: 5000 },
        { label: "Serbest", min: 0, max: 0 },
    ];

    return (
        <div className="bg-background-light dark:bg-background-dark font-display min-h-screen flex flex-col antialiased selection:bg-primary selection:text-white pb-24">
            {/* Top App Bar */}
            <div className="sticky top-0 z-50 flex items-center bg-background-light dark:bg-background-dark px-4 py-3 justify-between border-b border-gray-200 dark:border-white/10 backdrop-blur-md bg-opacity-90 dark:bg-opacity-90">
                <div
                    onClick={() => router.back()}
                    className="text-black dark:text-white flex size-12 shrink-0 items-center justify-center -ml-2 rounded-full active:bg-gray-200 dark:active:bg-surface-dark/50 transition-colors cursor-pointer"
                >
                    <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                </div>
                <h2 className="text-black dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center pr-2">Çekiliş Oluştur</h2>
                <div className="flex w-12 items-center justify-end">
                    <button
                        onClick={() => router.push("/cekilislerim")}
                        className="text-primary dark:text-[#cb9090] text-base font-bold leading-normal tracking-wide hover:text-primary transition-colors"
                    >
                        İptal
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative w-full max-w-md mx-auto overflow-x-hidden">
                {/* Header Section */}
                <div className="flex items-center px-4 pt-6 pb-2">
                    <div className="bg-primary/20 p-2 rounded-full mr-3 text-primary">
                        <span className="material-symbols-outlined text-[28px]">celebration</span>
                    </div>
                    <h2 className="text-slate-900 dark:text-white tracking-tight text-[28px] font-bold leading-tight">Etkinlik Detayları</h2>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-base font-normal leading-normal px-4 pb-6">
                    Arkadaşlarınızla yapacağınız bu yılbaşı çekilişi için gerekli bilgileri girin.
                </p>

                {/* Form Fields */}
                <div className="flex flex-col gap-6 px-4">
                    {/* Event Name */}
                    <label className="flex flex-col gap-2 group">
                        <p className="text-black dark:text-white text-sm font-semibold leading-normal pl-1">Etkinlik Adı</p>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#cb9090]">
                                <span className="material-symbols-outlined text-[20px]">edit</span>
                            </span>
                            <input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="flex w-full rounded-2xl text-black dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-200 dark:border-[#683131] bg-white dark:bg-surface-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-[#cb9090] pl-11 pr-4 text-base font-medium transition-all"
                                placeholder="Örn: Ofis Yılbaşı Partisi"
                                type="text"
                            />
                        </div>
                    </label>

                    {/* Budget Selection */}
                    <div className="flex flex-col gap-3">
                        <div className="flex justify-between items-center pl-1">
                            <p className="text-black dark:text-white text-sm font-semibold leading-normal">Bütçe Aralığı</p>
                            <span className="text-xs font-medium text-primary">Tahmini</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {budgetOptions.map((opt, i) => {
                                const isSelected = formData.minBudget === opt.min && formData.maxBudget === opt.max;
                                return (
                                    <label key={i} className="cursor-pointer relative" onClick={() => handleBudgetSelect(opt.min, opt.max)}>
                                        <input type="radio" name="budget" className="peer sr-only" checked={isSelected} readOnly />
                                        <div className={clsx(
                                            "h-12 flex items-center justify-center rounded-xl border font-medium transition-all hover:bg-gray-50 dark:hover:bg-surface-dark/80",
                                            isSelected
                                                ? "bg-primary border-primary text-white"
                                                : "border-gray-200 dark:border-[#683131] bg-white dark:bg-surface-dark text-gray-600 dark:text-[#cb9090]"
                                        )}>
                                            {opt.label}
                                        </div>
                                    </label>
                                )
                            })}
                        </div>
                    </div>

                    {/* Date Picker */}
                    <label className="flex flex-col gap-2">
                        <p className="text-black dark:text-white text-sm font-semibold leading-normal pl-1">Son Katılım Tarihi</p>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#cb9090]">
                                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                            </span>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="flex w-full rounded-2xl text-black dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-200 dark:border-[#683131] bg-white dark:bg-surface-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-[#cb9090] pl-11 pr-4 text-base font-medium appearance-none"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                <span className="material-symbols-outlined text-[20px]">expand_more</span>
                            </span>
                        </div>
                    </label>

                    {/* Notes Area */}
                    <label className="flex flex-col gap-2">
                        <div className="flex justify-between items-end pl-1">
                            <p className="text-black dark:text-white text-sm font-semibold leading-normal">Etkinlik Notu</p>
                            <span className="text-xs text-gray-400">Opsiyonel</span>
                        </div>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            className="flex w-full min-h-[100px] rounded-2xl text-black dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-200 dark:border-[#683131] bg-white dark:bg-surface-dark focus:border-primary p-4 text-base font-medium resize-none placeholder:text-gray-400 dark:placeholder:text-[#cb9090]"
                            placeholder="Katılımcılar için özel bir mesaj veya kural ekleyin..."
                        ></textarea>
                    </label>

                    {/* Decoration Card */}
                    <div className="relative w-full h-32 rounded-2xl overflow-hidden mt-2 group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40 z-10"></div>
                        <div
                            className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
                            style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAdLU8H9kHl4cUMEByvpodtCPCqYJvCt32jpsbG9TJLXpzKwmUE8mN4BX6z2YeyiCY6hWvD_jQ6DwOnkpf727TInErfJy5jweAGNVXY5q585yh_J2Of8x9RI5BiveSfD4KL0H7J0ep0rfsBziMIh7e3e0SzHPBai2rzs9MhMhTM7orNxYxeJwzvXkCUGorWD4gSnxB7lRjtS2NT0OZrOHoxUmEyJkj3eQqyD7CQs9Ue51i_qUq4yypZl-KXhFpx97IJBDJ51Z1AuOxx")' }}
                        ></div>
                        <div className="absolute inset-0 z-20 flex items-center justify-between px-6">
                            <div className="text-white font-bold text-lg max-w-[60%]">
                                Çekiliş kurallarını okudunuz mu?
                            </div>
                            <button className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white rounded-full p-2">
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Floating Action Button */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background-light dark:from-background-dark via-background-light/90 dark:via-background-dark/90 to-transparent z-40 max-w-md mx-auto">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full h-14 bg-primary hover:bg-red-700 active:scale-[0.98] transition-all text-white text-lg font-bold rounded-full shadow-lg shadow-primary/30 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                    <span className="material-symbols-outlined">send</span>
                    {loading ? "Oluşturuluyor..." : "Etkinliği Oluştur"}
                </button>
            </div>
        </div>
    );
}
