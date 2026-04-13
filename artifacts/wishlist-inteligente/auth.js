import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { app } from "./firebase.js";

const auth = getAuth(app);

export function observeUser(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loginWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function createAccount(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function logoutUser() {
  return signOut(auth);
}

export function getAuthErrorMessage(error) {
  const code = error?.code || "";

  if (code.includes("invalid-email")) {
    return "Digite um email válido.";
  }

  if (code.includes("email-already-in-use")) {
    return "Este email já está cadastrado. Faça login para continuar.";
  }

  if (code.includes("weak-password")) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }

  if (
    code.includes("invalid-credential") ||
    code.includes("wrong-password") ||
    code.includes("user-not-found")
  ) {
    return "Email ou senha inválidos.";
  }

  if (code.includes("too-many-requests")) {
    return "Muitas tentativas. Aguarde um pouco e tente novamente.";
  }

  if (code.includes("network-request-failed")) {
    return "Falha de conexão. Verifique sua internet e tente novamente.";
  }

  if (code.includes("operation-not-allowed")) {
    return "Ative o login por email e senha no Firebase Authentication.";
  }

  return "Não foi possível concluir a autenticação. Tente novamente.";
}
