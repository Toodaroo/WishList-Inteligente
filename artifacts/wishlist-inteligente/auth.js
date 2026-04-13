import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "./firebase.js";

function ensureAuthReady() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase ainda não foi configurado neste app.");
  }
}

export function observeUser(callback) {
  ensureAuthReady();
  return onAuthStateChanged(auth, callback);
}

export async function loginWithEmail(email, password) {
  ensureAuthReady();
  return signInWithEmailAndPassword(auth, email, password);
}

export async function createAccount(email, password) {
  ensureAuthReady();
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function logoutUser() {
  ensureAuthReady();
  return signOut(auth);
}

export function getAuthErrorMessage(error) {
  const code = error?.code || "";

  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "Email ou senha inválidos.";
  }

  if (code.includes("email-already-in-use")) {
    return "Este email já está cadastrado. Faça login para continuar.";
  }

  if (code.includes("weak-password")) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }

  if (code.includes("invalid-email")) {
    return "Digite um email válido.";
  }

  return error?.message || "Não foi possível concluir a autenticação.";
}
