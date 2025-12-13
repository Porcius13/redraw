import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    where,
    serverTimestamp,
    orderBy,
    runTransaction,
    writeBatch,
    setDoc
} from "firebase/firestore";
import { db } from "./firebase";

// Helper for unique codes
const generateDrawCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

// Types
export interface Draw {
    id: string;
    name: string;
    date: string;
    time: string;
    minBudget: number;
    maxBudget: number;
    notes?: string;
    ownerId: string;
    createdAt: string;
    drawCode: string;
    status: 'draft' | 'matched' | 'completed';
    imageURL?: string;
}

export interface Participant {
    id: string; // Internal firestore id of the subcollection doc
    name: string;
    email?: string; // Optional if registered user
    userId?: string; // Link to registered user if matched
    joinedAt: string;
    photoURL?: string; // New: Avatar
    status?: 'pending' | 'accepted' | 'declined'; // New: RSVP
    exclusions?: string[]; // New: List of participant IDs this person CANNOT match with
    preference?: string; // New: Gift hint
}

export interface Assignment {
    giverParticipantId: string;
    receiverParticipantId: string;
    giverName: string;
    receiverName: string;
}

export interface UserProfile {
    name?: string;
    email?: string;
    photoURL?: string; // New
    wishlist?: string[];
    fcmToken?: string; // New: For Push Notifications
    createdAt?: string;
}

// Draw Functions
export const createDraw = async (ownerId: string, drawData: any) => {
    const drawCode = generateDrawCode(); // Simple code
    const docRef = await addDoc(collection(db, "draws"), {
        ...drawData,
        ownerId,
        drawCode,
        status: "draft",
        createdAt: new Date().toISOString()
    });
    return docRef.id;
};

export const listDrawsForUser = async (userId: string) => {
    // Simple query for now. 
    // Ideally should query draws where user is owner OR participant.
    // For MVP: only owner draws.
    // Requires index for compound query with orderBy, but let's try simple first
    const q = query(
        collection(db, "draws"),
        where("ownerId", "==", userId),
        orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Draw));
};

export const getDrawById = async (id: string) => {
    const docRef = await getDoc(doc(db, "draws", id));
    if (docRef.exists()) return { id: docRef.id, ...docRef.data() } as Draw;
    return null;
};

// Participant Functions
export const addParticipant = async (drawId: string, name: string) => {
    if (!drawId) throw new Error("Draw ID is required");
    await addDoc(collection(db, "draws", drawId, "participants"), {
        name,
        joinedAt: new Date().toISOString()
    });
};

export const removeParticipant = async (drawId: string, participantId: string) => {
    await deleteDoc(doc(db, "draws", drawId, "participants", participantId));
};

export const getParticipants = async (drawId: string) => {
    const q = query(collection(db, "draws", drawId, "participants"), orderBy("joinedAt"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Participant));
};

// Matching Logic with Exclusions (Simple Retry Approach)
export const runMatching = async (drawId: string) => {
    const participants = await getParticipants(drawId);
    if (participants.length < 3) throw new Error("Yeterli katılımcı yok (En az 3)");

    let shuffled = [...participants];
    let valid = false;
    let attempts = 0;
    const maxAttempts = 100;

    // Retry checking constraints
    while (!valid && attempts < maxAttempts) {
        attempts++;
        // Shuffle
        shuffled = shuffled.sort(() => Math.random() - 0.5);

        // Check cycle
        let possible = true;
        for (let i = 0; i < shuffled.length; i++) {
            const giver = shuffled[i];
            const receiver = shuffled[(i + 1) % shuffled.length];

            // Check exclusion rule
            if (giver.exclusions?.includes(receiver.id)) {
                possible = false;
                break;
            }

            // Prevent self-match (covered by logic unless length=1, but safe to check)
            if (giver.id === receiver.id) {
                possible = false;
                break;
            }
        }

        if (possible) valid = true;
    }

    if (!valid) {
        throw new Error("Kurallara uygun eşleşme yapılamadı! Lütfen kuralları gevşetin.");
    }

    const batch = writeBatch(db);
    const assignmentsRef = collection(db, "draws", drawId, "assignments");

    // Circular assignment: 0->1, 1->2, ..., last->0
    for (let i = 0; i < shuffled.length; i++) {
        const giver = shuffled[i];
        const receiver = shuffled[(i + 1) % shuffled.length];

        // Create new assignment document
        const newAssignRef = doc(assignmentsRef);
        batch.set(newAssignRef, {
            giverParticipantId: giver.id,
            receiverParticipantId: receiver.id,
            giverName: giver.name,
            receiverName: receiver.name
        });
    }

    // Update draw status
    const drawRef = doc(db, "draws", drawId);
    batch.update(drawRef, { status: "matched" });

    await batch.commit();
};

// Preferences & Wishlist
export const getUserWishlist = async (userId: string) => {
    const docRef = await getDoc(doc(db, "users", userId));
    if (docRef.exists()) {
        return (docRef.data() as UserProfile).wishlist || [];
    }
    return [];
};

export const addToWishlist = async (userId: string, item: string) => {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
        const currentList = (userDoc.data() as UserProfile).wishlist || [];
        await updateDoc(userRef, {
            wishlist: [...currentList, item]
        });
    } else {
        // Should exist if created on signup, but safeguard
        await setDoc(userRef, { wishlist: [item] }, { merge: true });
    }
};

export const getDrawPreferences = async (drawId: string, participantId: string) => {
    // This is tricky. In this simple model, "Preferences" were stored by UserID in previous steps
    // but participants are just names in subcollection.
    // Ideally, we need to link Participant -> User to fetch preferences easily.
    // OR, for this MVP, we can assume we might not easily get preferences for "Guest" participants
    // unless we add a flow for them to input it.
    // Let's implement a 'getReceiverPreferences' that tries to look up if the receiver matches a known user?
    // Or simpler: Let's store preferences in the 'participants' doc itself!
    return null;
};

// Revised Preference Logic: Store preference on the Participant Document
export const saveParticipantPreference = async (drawId: string, participantId: string, text: string) => {
    const partRef = doc(db, "draws", drawId, "participants", participantId);
    await updateDoc(partRef, { preference: text });
};

export const getParticipantPreference = async (drawId: string, participantId: string) => {
    const partRef = doc(db, "draws", drawId, "participants", participantId);
    const snap = await getDoc(partRef);
    return snap.exists() ? snap.data().preference : null;
};
