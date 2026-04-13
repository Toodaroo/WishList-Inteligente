import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase.js";

function ensureStoreReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firestore ainda não foi configurado neste app.");
  }
}

function itemsCollection(userId) {
  return collection(db, "users", userId, "items");
}

export async function fetchUserItems(userId) {
  ensureStoreReady();
  const itemsQuery = query(itemsCollection(userId), orderBy("criadoEm", "desc"));
  const snapshot = await getDocs(itemsQuery);

  return snapshot.docs.map((itemDoc) => {
    const data = itemDoc.data();

    return {
      id: itemDoc.id,
      nome: data.nome || "",
      preco: Number(data.preco || 0),
      prioridade: data.prioridade || "Baixa",
      categoria: data.categoria || "",
      link: data.link || "",
      comprado: Boolean(data.comprado),
      criadoEm: data.criadoEmMillis || data.criadoEm?.toMillis?.() || Date.now(),
    };
  });
}

export async function addUserItem(userId, item) {
  ensureStoreReady();
  const createdAt = Date.now();
  const docRef = await addDoc(itemsCollection(userId), {
    ...item,
    criadoEm: serverTimestamp(),
    criadoEmMillis: createdAt,
  });

  return {
    ...item,
    id: docRef.id,
    criadoEm: createdAt,
  };
}

export async function updateUserItem(userId, itemId, updates) {
  ensureStoreReady();
  await updateDoc(doc(db, "users", userId, "items", itemId), updates);
}

export async function deleteUserItem(userId, itemId) {
  ensureStoreReady();
  await deleteDoc(doc(db, "users", userId, "items", itemId));
}

export async function deleteAllUserItems(userId, items) {
  ensureStoreReady();
  const batch = writeBatch(db);

  items.forEach((item) => {
    batch.delete(doc(db, "users", userId, "items", item.id));
  });

  await batch.commit();
}
