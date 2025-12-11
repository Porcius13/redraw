"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { setDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function PreferencesPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const router = useRouter();
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);

    // Note: Normally we'd need to know WHICH participant matches the current user.
    // Since we don't have a strict link table between User Auth <-> Participant yet (participants are just names/emails),
    // usually the Host is one participant, others are guests. 
    // For the USER who IS LOGGED IN, we assume they are the Owner? 
    // Or if we link invited users to Auth users.
    // The plan says: `/cekilislerim/[id]/hediye-tercihi` -> "for the current user".
    // This implies the current user IS a participant.
    // If the owner is a participant, they should be in the list.
    // For now, I will save to `draws/{id}/preferences/{userId}` assuming `userId` maps to something usable or we treat the Auth User ID as part of the participant logic.
    // Ideally, `participants` docs should store `authUserId` if they joined via account.
    // Simpler approach for MVP: Save preference under `user.uid`.
    // When viewing logic runs, we look up preference by `giver -> receiver -> preference of receiver`.
    // Receiver might be a guest (no auth id) or a user.
    // Plan: "guests open invite link... see receiver's preferences".
    // I will just save to `draws/{id}/preferences/{user.uid}`.

    const handleSave = async () => {
        if (!user) return;
        setLoading(true);
        try {
            await setDoc(doc(db, "draws", id as string, "preferences", user.uid), {
                text,
                updatedAt: new Date().toISOString()
            }, { merge: true });
            alert("Tercihlerin kaydedildi!");
            router.back();
        } catch (e) {
            console.error(e);
            alert("Hata oluştu.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background-light pb-20">
            <Navbar />
            <main className="max-w-xl mx-auto px-4 mt-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Hediye Tercihlerin</h1>
                <Card className="p-6">
                    <p className="text-gray-600 mb-4">
                        Sana hediye alacak kişiye biraz ipucu ver. Nelerden hoşlanırsın, neye ihtiyacın var?
                    </p>
                    <textarea
                        className="w-full h-32 p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                        placeholder="Örn: Klasik romanları severim, kırmızı renge bayılırım, M bedeni giyerim..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                    <div className="mt-6">
                        <Button className="w-full" onClick={handleSave} disabled={loading}>
                            {loading ? "Kaydediliyor..." : "Kaydet"}
                        </Button>
                        <Button variant="ghost" className="w-full mt-2" onClick={() => router.back()}>
                            Vazgeç
                        </Button>
                    </div>
                </Card>
            </main>
        </div>
    );
}
