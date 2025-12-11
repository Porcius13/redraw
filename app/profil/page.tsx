"use client";

import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUserWishlist, addToWishlist } from "@/lib/db";
import { updateProfile } from "firebase/auth";

export default function ProfilePage() {
    const { user } = useAuth();
    const router = useRouter();

    /* Wishlist Data Logic */
    const [wishlistItems, setWishlistItems] = useState<string[]>([]);
    const [newItem, setNewItem] = useState("");
    const [addingItem, setAddingItem] = useState(false);

    useEffect(() => {
        if (user) {
            getUserWishlist(user.uid).then(setWishlistItems);
        }
    }, [user]);

    const handleEditProfile = async () => {
        const newName = prompt("Yeni isminizi girin:", user?.displayName || "");
        if (newName && newName !== user?.displayName) {
            try {
                if (auth.currentUser) {
                    await updateProfile(auth.currentUser, { displayName: newName });
                    window.location.reload(); // Simple reload to reflect changes
                }
            } catch (e) {
                alert("Güncellenemedi");
            }
        }
    };

    const handleAddItem = async () => {
        if (!newItem.trim() || !user) return;
        setAddingItem(true);
        try {
            await addToWishlist(user.uid, newItem);
            setWishlistItems([...wishlistItems, newItem]);
            setNewItem("");
        } catch (e) {
            console.error(e);
            alert("Hata");
        } finally {
            setAddingItem(false);
        }
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
            router.push("/");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const [showAvatarModal, setShowAvatarModal] = useState(false);

    // Festive Avatars (Flaticon/Freepik licensed or public domain placeholders)
    // Using high quality placeholders or reliable icons. 
    // For now, using standard appealing random avatars or specific themed ones if available.
    // Let's use UI Avatars or similar services with specific styles, or just some hardcoded nice image URLs.
    // I'll use some generic Christmas-y themed placeholders if I can, otherwise just colorful ones.
    const PRESET_AVATARS = [
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Santa",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Elf",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Reindeer",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Snowman",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Gingerbread",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Felix",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Aneka",
        "https://api.dicebear.com/9.x/adventurer/svg?seed=Willow"
    ];

    const handleUpdateAvatar = async (url: string) => {
        if (!user) return;
        try {
            await updateProfile(user, { photoURL: url });
            // Also update Firestore 'users' doc if we want strict sync
            // await updateDoc(doc(db, "users", user.uid), { photoURL: url });
            setShowAvatarModal(false);
            window.location.reload();
        } catch (e) {
            console.error(e);
            alert("Avatar güncellenemedi");
        }
    };

    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setUploading(true);
        try {
            // Dynamic import to avoid SSR issues with some firebase parts if needed, though usually standard import works
            const { storage } = await import("@/lib/firebase");
            const { ref, uploadBytes, getDownloadURL } = await import("firebase/storage");

            const storageRef = ref(storage, `avatars/${user.uid}/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(storageRef);

            await handleUpdateAvatar(downloadURL);
        } catch (err: any) {
            console.error(err);
            alert("Hata: " + (err.message || "Bilinmeyen hata"));
        } finally {
            setUploading(false);
        }
    };

    if (!user) return null; // Or loading spinner

    return (
        <div className="relative flex flex-col min-h-screen w-full max-w-md mx-auto overflow-x-hidden bg-background-light dark:bg-background-dark pb-32 font-display">
            {/* Avatar Selection Modal */}
            {showAvatarModal && (
                <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-surface-dark border border-white/10 w-full max-w-sm rounded-3xl p-6 relative">
                        <button
                            onClick={() => setShowAvatarModal(false)}
                            className="absolute top-4 right-4 bg-white/10 p-2 rounded-full text-white hover:bg-white/20"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>
                        <h3 className="text-xl font-bold text-white mb-4">Avatar Seç</h3>

                        {/* Custom Upload */}
                        <div className="mb-6 bg-white/5 rounded-xl p-4 text-center border-2 border-dashed border-white/10 hover:border-primary/50 transition-colors">
                            <label className="cursor-pointer block">
                                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                                        {uploading ? (
                                            <span className="material-symbols-outlined animate-spin">sync</span>
                                        ) : (
                                            <span className="material-symbols-outlined">cloud_upload</span>
                                        )}
                                    </div>
                                    <span className="text-white font-medium text-sm">
                                        {uploading ? "Yükleniyor..." : "Galeriden Seç"}
                                    </span>
                                    <span className="text-white/40 text-xs">Cihazınızdan bir fotoğraf yükleyin</span>
                                </div>
                            </label>
                        </div>

                        <div className="text-white/60 text-xs mb-3 font-bold uppercase tracking-widest">Hazır Avatarlar</div>
                        <div className="grid grid-cols-4 gap-3 mb-6">
                            {PRESET_AVATARS.map((url, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleUpdateAvatar(url)}
                                    className="aspect-square rounded-full overflow-hidden border-2 border-transparent hover:border-primary hover:scale-105 transition-all bg-white/5 active:scale-95"
                                >
                                    <img src={url} alt="Avatar" className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>

                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="material-symbols-outlined text-gray-500 text-lg">link</span>
                            </div>
                            <input
                                type="text"
                                placeholder="Veya resim linki yapıştır..."
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-12 text-sm text-white focus:outline-none focus:border-primary"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleUpdateAvatar(e.currentTarget.value);
                                }}
                            />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary/20 text-primary p-1.5 rounded-lg hover:bg-primary/30">
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Top Navigation */}
            <header className="flex items-center justify-between px-4 py-4 sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md">
                <div className="w-10"></div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Profilim</h2>
                <button
                    onClick={() => router.push("/ayarlar")}
                    className="w-10 h-10 flex items-center justify-center text-slate-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                    <span className="material-symbols-outlined">settings</span>
                </button>
            </header>

            {/* Profile Header (Restored Design) */}
            <section className="flex flex-col items-center px-6 pt-2 pb-8">
                <div
                    className="relative group cursor-pointer mb-4"
                    onClick={() => setShowAvatarModal(true)}
                >
                    <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-primary via-purple-500 to-primary/40">
                        <div className="w-full h-full rounded-full border-4 border-background-light dark:border-background-dark overflow-hidden bg-gray-200 dark:bg-gray-800 relative">
                            {/* Avatar Placeholder */}
                            {user.photoURL ? (
                                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-cover bg-center flex items-center justify-center text-4xl font-bold text-gray-400 bg-gray-100 dark:bg-black/20">
                                    {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>
                    <button className="absolute bottom-1 right-1 bg-primary text-white p-2 rounded-full border-4 border-background-light dark:border-background-dark flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[16px]">camera_alt</span>
                    </button>
                </div>
                <h1 className="text-2xl font-bold text-center mb-1 text-slate-900 dark:text-white">{user.displayName || "Kullanıcı"}</h1>
                <p className="text-primary/80 font-medium text-sm mb-5 text-center">{user.email}</p>
                <button
                    onClick={handleEditProfile}
                    className="w-full max-w-[200px] h-10 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-full transition-all active:scale-95 shadow-lg shadow-primary/20"
                >
                    Profili Düzenle
                </button>
            </section>

            {/* Wishlist Section (New Functionality with Matching Style) */}
            <section className="px-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">İstek Listem</h3>
                    <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-lg">
                        {wishlistItems.length} Öğe
                    </span>
                </div>

                <div className="bg-white dark:bg-white/5 rounded-2xl p-4 border border-gray-100 dark:border-white/5 space-y-3">
                    {wishlistItems.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5">
                            <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                            <span className="text-sm font-medium text-slate-700 dark:text-gray-200 flex-1">{item}</span>
                        </div>
                    ))}

                    {/* Add Item */}
                    <div className="flex gap-2 pt-1">
                        <input
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                            placeholder="Yeni hediye ekle..."
                            className="flex-1 bg-transparent border-b border-gray-200 dark:border-white/10 py-2 px-1 text-sm focus:outline-none focus:border-primary transition-colors text-slate-900 dark:text-white placeholder:text-gray-400"
                        />
                        <button
                            onClick={handleAddItem}
                            disabled={addingItem}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary text-white hover:scale-105 active:scale-95 transition-all"
                        >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* Preferences (Restored Design) */}
            <section className="px-6 mb-8">
                <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Tercihler</h3>
                <div className="bg-white dark:bg-white/5 rounded-2xl overflow-hidden border border-gray-100 dark:border-white/5">
                    {/* Toggle Item */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-white/5">
                        <div className="flex items-center gap-3">
                            <div className="text-gray-500 dark:text-gray-400">
                                <span className="material-symbols-outlined">notifications</span>
                            </div>
                            <span className="font-medium text-sm text-slate-900 dark:text-gray-200">Bildirimler</span>
                        </div>
                        <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary cursor-pointer">
                            <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition"></span>
                        </div>
                    </div>
                    {/* Toggle Item */}
                    <div className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <div className="text-gray-500 dark:text-gray-400">
                                <span className="material-symbols-outlined">visibility_off</span>
                            </div>
                            <span className="font-medium text-sm text-slate-900 dark:text-gray-200">Anonim Modu</span>
                        </div>
                        <div className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-700 cursor-pointer">
                            <span className="translate-x-1 inline-block h-4 w-4 transform rounded-full bg-white transition"></span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Logout Button */}
            <div className="px-6 mb-6">
                <button
                    onClick={handleLogout}
                    className="w-full py-4 text-center text-red-500 font-bold text-sm bg-red-500/5 dark:bg-red-500/10 rounded-2xl hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-colors"
                >
                    Çıkış Yap
                </button>
                <p className="text-center text-xs text-gray-400 mt-4">Version 1.0.2</p>
            </div>

            {/* Navigation Bar */}
            <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1A1A1A] dark:bg-[#1A1A1A] border border-white/10 shadow-2xl rounded-full px-6 py-3 flex items-center gap-8 backdrop-blur-xl z-50">
                <button className="flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-white transition-colors" onClick={() => router.push("/cekilislerim")}>
                    <span className="material-symbols-outlined">home</span>
                    <span className="text-[10px] font-medium">Ana Sayfa</span>
                </button>
                <button className="flex flex-col items-center justify-center gap-1 text-primary">
                    <span className="material-symbols-outlined filled">person</span>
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
