"use client";

import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import { useAuth } from "@/context/AuthContext";

export function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();
    const { user } = useAuth();

    // Don't show on login page if user is not logged in, or generally on "/"
    if (pathname === "/") return null;

    const tabs = [
        { name: "Çekilişler", icon: "home", path: "/cekilislerim" },
        { name: "Yeni", icon: "add_circle", path: "/cekilislerim/yeni", primary: true },
        { name: "Profil", icon: "person", path: "/profil" },
    ];

    return (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 dark:bg-[#1A1A1A]/90 border border-gray-200 dark:border-white/10 shadow-2xl rounded-full px-6 py-3 flex items-center gap-8 backdrop-blur-xl z-[100] transition-all duration-300">
            {tabs.map((tab) => {
                const isActive = pathname === tab.path;
                return (
                    <button
                        key={tab.path}
                        onClick={() => router.push(tab.path)}
                        className={clsx(
                            "flex flex-col items-center justify-center gap-1 transition-colors min-w-[50px]",
                            isActive ? "text-primary" : "text-gray-500 hover:text-gray-800 dark:hover:text-white"
                        )}
                    >
                        <span className={clsx("material-symbols-outlined", isActive && "filled", tab.primary && "text-3xl")}>
                            {tab.icon}
                        </span>
                        {!tab.primary && <span className="text-[10px] font-medium">{tab.name}</span>}
                    </button>
                );
            })}
        </nav>
    );
}
