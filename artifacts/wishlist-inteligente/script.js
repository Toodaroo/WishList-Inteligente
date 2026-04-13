import { createAccount, getAuthErrorMessage, loginWithEmail, logoutUser, observeUser } from "./auth.js";
import { isFirebaseConfigured } from "./firebase.js";
import {
  addUserItem,
  deleteAllUserItems,
  deleteUserItem,
  fetchUserItems,
  updateUserItem,
} from "./wishlist-store.js";

const authScreen = document.querySelector("#auth-screen");
const wishlistApp = document.querySelector("#wishlist-app");
const authForm = document.querySelector("#auth-form");
const authEmailInput = document.querySelector("#auth-email");
const authPasswordInput = document.querySelector("#auth-password");
const authSubmitButton = document.querySelector("#auth-submit");
const authMessage = document.querySelector("#auth-message");
const loginTab = document.querySelector("#login-tab");
const signupTab = document.querySelector("#signup-tab");
const authModeLabel = document.querySelector("#auth-mode-label");
const authHeading = document.querySelector("#auth-heading");
const logoutButton = document.querySelector("#logout-button");
const userEmailElement = document.querySelector("#user-email");
const form = document.querySelector("#wishlist-form");
const nomeInput = document.querySelector("#nome");
const precoInput = document.querySelector("#preco");
const prioridadeInput = document.querySelector("#prioridade");
const categoriaInput = document.querySelector("#categoria");
const linkInput = document.querySelector("#link");
const filtroPrioridade = document.querySelector("#filtro-prioridade");
const ordenacao = document.querySelector("#ordenacao");
const limparTudoButton = document.querySelector("#limpar-tudo");
const cardsContainer = document.querySelector("#cards-container");
const emptyState = document.querySelector("#empty-state");
const feedback = document.querySelector("#feedback");
const totalGeralElement = document.querySelector("#total-geral");
const totalAltaElement = document.querySelector("#total-alta");
const quantidadeItensElement = document.querySelector("#quantidade-itens");

let produtos = [];
let currentUser = null;
let authMode = "login";
let itemRecemAdicionadoId = null;

const prioridadePeso = {
  Alta: 1,
  Média: 2,
  Baixa: 3,
};

function setLoading(element, isLoading, textWhenLoading, textWhenIdle) {
  element.disabled = isLoading;
  element.textContent = isLoading ? textWhenLoading : textWhenIdle;
}

function showAuthMessage(message, type = "info") {
  authMessage.textContent = message;
  authMessage.dataset.type = type;
  authMessage.classList.toggle("is-visible", Boolean(message));
}

function setAuthMode(mode) {
  authMode = mode;
  const isLogin = mode === "login";

  loginTab.classList.toggle("is-active", isLogin);
  signupTab.classList.toggle("is-active", !isLogin);
  authModeLabel.textContent = isLogin ? "Acessar conta" : "Criar acesso";
  authHeading.textContent = isLogin ? "Bem-vinda de volta" : "Crie sua conta";
  authSubmitButton.textContent = isLogin ? "Entrar" : "Criar conta";
  showAuthMessage("");
}

function showAuthScreen() {
  authScreen.classList.remove("is-hidden");
  wishlistApp.classList.add("is-hidden");
}

function showWishlistApp() {
  wishlistApp.classList.remove("is-hidden");
  authScreen.classList.add("is-hidden");
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function normalizarLink(link) {
  if (!link.trim()) {
    return "";
  }

  if (link.startsWith("http://") || link.startsWith("https://")) {
    return link.trim();
  }

  return `https://${link.trim()}`;
}

function atualizarTextoComAnimacao(elemento, texto) {
  if (elemento.textContent === texto) {
    return;
  }

  elemento.textContent = texto;
  elemento.classList.remove("value-bump");
  void elemento.offsetWidth;
  elemento.classList.add("value-bump");
}

function mostrarFeedback(mensagem) {
  feedback.textContent = mensagem;
  feedback.classList.add("is-visible");

  window.clearTimeout(mostrarFeedback.timeoutId);
  mostrarFeedback.timeoutId = window.setTimeout(() => {
    feedback.classList.remove("is-visible");
  }, 2400);
}

async function carregarProdutosDoUsuario(user) {
  currentUser = user;
  userEmailElement.textContent = user.email || "Usuário";
  showWishlistApp();

  try {
    produtos = await fetchUserItems(user.uid);
    renderizarTudo();
  } catch (error) {
    produtos = [];
    renderizarTudo();
    mostrarFeedback(error.message || "Não foi possível carregar seus itens.");
  }
}

async function adicionarProduto(event) {
  event.preventDefault();

  if (!currentUser) {
    mostrarFeedback("Faça login para adicionar produtos.");
    return;
  }

  const nome = nomeInput.value.trim();
  const preco = Number(precoInput.value);

  if (!nome || Number.isNaN(preco) || preco < 0) {
    mostrarFeedback("Preencha nome e preço corretamente.");
    return;
  }

  const novoProduto = {
    nome,
    preco,
    prioridade: prioridadeInput.value,
    categoria: categoriaInput.value.trim(),
    link: normalizarLink(linkInput.value),
    comprado: false,
  };

  const submitButton = form.querySelector("button[type='submit']");
  setLoading(submitButton, true, "Salvando...", "Adicionar à wishlist");

  try {
    const produtoSalvo = await addUserItem(currentUser.uid, novoProduto);
    itemRecemAdicionadoId = produtoSalvo.id;
    produtos.unshift(produtoSalvo);
    renderizarTudo();
    form.reset();
    prioridadeInput.value = "Alta";
    nomeInput.focus();
    mostrarFeedback("Produto salvo na sua wishlist em nuvem.");

    window.setTimeout(() => {
      itemRecemAdicionadoId = null;
    }, 700);
  } catch (error) {
    mostrarFeedback(error.message || "Não foi possível salvar o produto.");
  } finally {
    setLoading(submitButton, false, "Salvando...", "Adicionar à wishlist");
  }
}

async function removerProduto(id) {
  if (!currentUser) {
    return;
  }

  const card = document.querySelector(`[data-id="${id}"]`);

  if (card) {
    card.classList.add("is-removing");
  }

  try {
    await deleteUserItem(currentUser.uid, id);

    window.setTimeout(() => {
      produtos = produtos.filter((produto) => produto.id !== id);
      renderizarTudo();
      mostrarFeedback("Produto removido do Firestore.");
    }, 250);
  } catch (error) {
    if (card) {
      card.classList.remove("is-removing");
    }

    mostrarFeedback(error.message || "Não foi possível remover o produto.");
  }
}

async function alternarComprado(id) {
  if (!currentUser) {
    return;
  }

  const produtoAtual = produtos.find((produto) => produto.id === id);

  if (!produtoAtual) {
    return;
  }

  const novoStatus = !produtoAtual.comprado;

  try {
    await updateUserItem(currentUser.uid, id, { comprado: novoStatus });
    produtos = produtos.map((produto) => {
      if (produto.id !== id) {
        return produto;
      }

      return {
        ...produto,
        comprado: novoStatus,
      };
    });

    renderizarTudo();
    mostrarFeedback(novoStatus ? "Item marcado como comprado." : "Item voltou para a lista de desejos.");
  } catch (error) {
    mostrarFeedback(error.message || "Não foi possível atualizar o item.");
  }
}

async function limparTudo() {
  if (!currentUser) {
    return;
  }

  if (produtos.length === 0) {
    mostrarFeedback("Sua wishlist já está vazia.");
    return;
  }

  const confirmar = window.confirm("Deseja remover todos os produtos da wishlist?");

  if (!confirmar) {
    return;
  }

  try {
    await deleteAllUserItems(currentUser.uid, produtos);
    produtos = [];
    renderizarTudo();
    mostrarFeedback("Todos os produtos foram removidos da nuvem.");
  } catch (error) {
    mostrarFeedback(error.message || "Não foi possível limpar a wishlist.");
  }
}

function obterProdutosVisiveis() {
  const filtro = filtroPrioridade.value;
  const modoOrdenacao = ordenacao.value;

  let visiveis = [...produtos];

  if (filtro !== "Todas") {
    visiveis = visiveis.filter((produto) => produto.prioridade === filtro);
  }

  visiveis.sort((a, b) => {
    if (modoOrdenacao === "preco-maior") {
      return b.preco - a.preco;
    }

    if (modoOrdenacao === "preco-menor") {
      return a.preco - b.preco;
    }

    if (modoOrdenacao === "prioridade") {
      return prioridadePeso[a.prioridade] - prioridadePeso[b.prioridade];
    }

    return b.criadoEm - a.criadoEm;
  });

  return visiveis;
}

function criarCardProduto(produto) {
  const card = document.createElement("article");
  card.className = `wish-card ${produto.comprado ? "comprado" : ""} ${produto.id === itemRecemAdicionadoId ? "is-new" : ""}`;
  card.dataset.id = produto.id;

  const prioridadeClasse = produto.prioridade.toLowerCase().replace("é", "e");
  const categoria = produto.categoria || "Sem categoria";
  const textoBotaoComprado = produto.comprado ? "Desmarcar" : "Comprado";
  const classeBotaoComprado = produto.comprado ? "card-button--undo" : "card-button--buy";

  card.innerHTML = `
    <div class="wish-card__top">
      <h3 class="wish-card__title"></h3>
      <span class="priority-tag ${prioridadeClasse}">${produto.prioridade}</span>
    </div>
    <p class="wish-card__price">${formatarMoeda(produto.preco)}</p>
    <div class="wish-card__meta">
      <span class="meta-pill"></span>
      ${produto.link ? `<a class="link-pill" href="${produto.link}" target="_blank" rel="noopener noreferrer">Ver produto</a>` : ""}
    </div>
    <div class="wish-card__actions">
      <button class="card-button ${classeBotaoComprado}" type="button" data-action="comprado">${textoBotaoComprado}</button>
      <button class="card-button card-button--remove" type="button" data-action="remover">Remover</button>
    </div>
  `;

  card.querySelector(".wish-card__title").textContent = produto.nome;
  card.querySelector(".meta-pill").textContent = categoria;
  card.querySelector('[data-action="comprado"]').addEventListener("click", () => alternarComprado(produto.id));
  card.querySelector('[data-action="remover"]').addEventListener("click", () => removerProduto(produto.id));

  return card;
}

function renderizarCards() {
  const produtosVisiveis = obterProdutosVisiveis();
  cardsContainer.innerHTML = "";

  produtosVisiveis.forEach((produto) => {
    cardsContainer.appendChild(criarCardProduto(produto));
  });

  emptyState.classList.toggle("is-visible", produtosVisiveis.length === 0);
}

function calcularResumo() {
  const totalGeral = produtos.reduce((total, produto) => total + produto.preco, 0);
  const totalAlta = produtos
    .filter((produto) => produto.prioridade === "Alta")
    .reduce((total, produto) => total + produto.preco, 0);

  atualizarTextoComAnimacao(totalGeralElement, formatarMoeda(totalGeral));
  atualizarTextoComAnimacao(totalAltaElement, formatarMoeda(totalAlta));
  atualizarTextoComAnimacao(quantidadeItensElement, String(produtos.length));
}

function renderizarTudo() {
  calcularResumo();
  renderizarCards();
}

async function handleAuthSubmit(event) {
  event.preventDefault();

  const email = authEmailInput.value.trim();
  const password = authPasswordInput.value;
  const idleText = authMode === "login" ? "Entrar" : "Criar conta";

  setLoading(authSubmitButton, true, "Aguarde...", idleText);
  showAuthMessage("");

  try {
    if (authMode === "login") {
      await loginWithEmail(email, password);
    } else {
      await createAccount(email, password);
    }

    authForm.reset();
  } catch (error) {
    showAuthMessage(getAuthErrorMessage(error), "error");
  } finally {
    setLoading(authSubmitButton, false, "Aguarde...", idleText);
  }
}

async function handleLogout() {
  try {
    await logoutUser();
  } catch (error) {
    mostrarFeedback(error.message || "Não foi possível sair da conta.");
  }
}

form.addEventListener("submit", adicionarProduto);
filtroPrioridade.addEventListener("change", renderizarCards);
ordenacao.addEventListener("change", renderizarCards);
limparTudoButton.addEventListener("click", limparTudo);
authForm.addEventListener("submit", handleAuthSubmit);
loginTab.addEventListener("click", () => setAuthMode("login"));
signupTab.addEventListener("click", () => setAuthMode("signup"));
logoutButton.addEventListener("click", handleLogout);

setAuthMode("login");
showAuthScreen();
renderizarTudo();

if (isFirebaseConfigured) {
  observeUser((user) => {
    if (user) {
      carregarProdutosDoUsuario(user);
      return;
    }

    currentUser = null;
    produtos = [];
    renderizarTudo();
    showAuthScreen();
  });
} else {
  showAuthMessage("Configure o Firebase para ativar login e dados em nuvem.", "error");
}
