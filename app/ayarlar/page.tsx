"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { clsx } from "clsx";

export default function SettingsPage() {
    const router = useRouter();
    const { user } = useAuth();

    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false); // In a real app, this would toggle a global theme context
    const [emailUpdates, setEmailUpdates] = useState(true);

    return (
        <div className="bg-background-light dark:bg-background-dark font-display min-h-screen flex flex-col antialiased pb-20">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-white/5 p-4 flex items-center justify-between">
                <button
                    onClick={() => router.back()}
                    className="text-gray-900 dark:text-white flex size-12 shrink-0 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                </button>
                <h2 className="text-lg font-bold">Ayarlar</h2>
                <div className="w-12"></div>
            </div>

            <main className="flex-1 px-4 py-6 max-w-md mx-auto w-full">
                <Section title="Görünüm">
                    <ToggleItem
                        icon="dark_mode"
                        label="Karanlık Mod"
                        checked={darkMode}
                        onChange={() => {
                            setDarkMode(!darkMode);
                            document.documentElement.classList.toggle('dark');
                        }}
                    />
                </Section>

                <Section title="Bildirimler">
                    <ToggleItem
                        icon="notifications"
                        label="Anlık Bildirimler"
                        checked={notifications}
                        onChange={() => setNotifications(!notifications)}
                    />
                    <ToggleItem
                        icon="mail"
                        label="E-posta Bülteni"
                        checked={emailUpdates}
                        onChange={() => setEmailUpdates(!emailUpdates)}
                    />
                </Section>

                <Section title="Uygulama">
                    <div
                        onClick={() => alert("Çekos v1.0.2\nYılbaşı Çekiliş Uygulaması\nGeliştirici: Google Deepmind Agent")}
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined text-gray-400">info</span>
                            <span className="font-medium text-sm">Hakkında</span>
                        </div>
                        <span className="text-xs text-gray-500">v1.0.2</span>
                    </div>
                    <div
                        onClick={async () => {
                            if (confirm("Hesabınızı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")) {
                                try {
                                    if (user) await user.delete();
                                    router.push("/");
                                } catch (e: any) {
                                    alert("Hata: " + e.message + "\nGüvenlik nedeniyle önce çıkış yapıp tekrar giriş yapmalısınız.");
                                }
                            }
                        }}
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-red-500"
                    >
                        <div className="flex items-center gap-3">
                            <span className="material-symbols-outlined">delete_forever</span>
                            <span className="font-medium text-sm">Hesabı Sil</span>
                        </div>
                    </div>
                </Section>
            </main>

            {/* Navigation Bar */}
            <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1A1A1A] dark:bg-[#1A1A1A] border border-white/10 shadow-2xl rounded-full px-6 py-3 flex items-center gap-8 backdrop-blur-xl z-50">
                <button className="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-white transition-colors" onClick={() => router.push("/cekilislerim")}>
                    <span className="material-symbols-outlined">home</span>
                    <span className="text-[10px] font-medium">Ana Sayfa</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-white transition-colors" onClick={() => router.push("/profil")}>
                    <span className="material-symbols-outlined">person</span>
                    <span className="text-[10px] font-medium">Profil</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-1 text-primary">
                    <span className="material-symbols-outlined filled">settings</span>
                    <span className="text-[10px] font-medium">Ayarlar</span>
                </button>
            </nav>
        </div>
    );
}

function Section({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <div className="mb-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 px-2">{title}</h3>
            <div className="bg-white dark:bg-surface-dark rounded-2xl overflow-hidden border border-gray-100 dark:border-white/5">
                {children}
            </div>
        </div>
    )
}

function ToggleItem({ icon, label, checked, onChange }: { icon: string, label: string, checked: boolean, onChange: () => void }) {
    return (
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5 last:border-0 cursor-pointer" onClick={onChange}>
            <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-gray-400">{icon}</span>
                <span className="font-medium text-sm">{label}</span>
            </div>
            <div className={clsx("relative inline-flex h-6 w-11 items-center rounded-full transition-colors", checked ? "bg-primary" : "bg-gray-200 dark:bg-gray-700")}>
                <span className={clsx("inline-block h-4 w-4 transform rounded-full bg-white transition-transform", checked ? "translate-x-6" : "translate-x-1")} />
            </div>
        </div>
    )
}
