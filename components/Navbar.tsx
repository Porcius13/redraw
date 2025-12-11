"use client";

import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button } from "./ui/Button";

export function Navbar() {
    const { user } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await signOut(auth);
        router.push("/");
    };

    return (
        <nav className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
            <div className="text-xl font-bold text-primary cursor-pointer" onClick={() => router.push("/cekilislerim")}>
                Çekiliş<span className="text-gray-900">App</span>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-600 hidden md:block">
                    {user?.displayName || user?.email}
                </span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                    Çıkış Yap
                </Button>
            </div>
        </nav>
    );
}
