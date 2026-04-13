import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { app } from "./firebase.js";

const db = getFirestore(app);

function itemsCollection(userId) {
  return collection(db, "users", userId, "items");
}

export async function fetchUserItems(userId) {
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

export async function deleteUserItem(userId, itemId) {
  await deleteDoc(doc(db, "users", userId, "items", itemId));
}

export async function updateUserItem(userId, itemId, data) {
  await updateDoc(doc(db, "users", userId, "items", itemId), data);
}

export async function deleteAllUserItems(userId, items) {
  const batch = writeBatch(db);

  items.forEach((item) => {
    batch.delete(doc(db, "users", userId, "items", item.id));
  });

  await batch.commit();
}
