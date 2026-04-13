const STORAGE_KEY = "wishlist-inteligente-produtos";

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

let produtos = carregarProdutos();
let itemRecemAdicionadoId = null;

const prioridadePeso = {
  Alta: 1,
  Média: 2,
  Baixa: 3,
};

function carregarProdutos() {
  const dadosSalvos = localStorage.getItem(STORAGE_KEY);

  if (!dadosSalvos) {
    return [];
  }

  try {
    return JSON.parse(dadosSalvos);
  } catch {
    return [];
  }
}

function salvarProdutos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(produtos));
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

function adicionarProduto(event) {
  event.preventDefault();

  const nome = nomeInput.value.trim();
  const preco = Number(precoInput.value);

  if (!nome || Number.isNaN(preco) || preco < 0) {
    mostrarFeedback("Preencha nome e preço corretamente.");
    return;
  }

  const novoProduto = {
    id: crypto.randomUUID(),
    nome,
    preco,
    prioridade: prioridadeInput.value,
    categoria: categoriaInput.value.trim(),
    link: normalizarLink(linkInput.value),
    comprado: false,
    criadoEm: Date.now(),
  };

  itemRecemAdicionadoId = novoProduto.id;
  produtos.unshift(novoProduto);
  salvarProdutos();
  renderizarTudo();
  form.reset();
  prioridadeInput.value = "Alta";
  nomeInput.focus();
  mostrarFeedback("Produto adicionado com sucesso à sua wishlist.");

  window.setTimeout(() => {
    itemRecemAdicionadoId = null;
  }, 700);
}

function removerProduto(id) {
  const card = document.querySelector(`[data-id="${id}"]`);

  if (card) {
    card.classList.add("is-removing");
  }

  window.setTimeout(() => {
    produtos = produtos.filter((produto) => produto.id !== id);
    salvarProdutos();
    renderizarTudo();
    mostrarFeedback("Produto removido com sucesso.");
  }, 250);
}

function alternarComprado(id) {
  const produtoAtual = produtos.find((produto) => produto.id === id);

  produtos = produtos.map((produto) => {
    if (produto.id !== id) {
      return produto;
    }

    return {
      ...produto,
      comprado: !produto.comprado,
    };
  });

  salvarProdutos();
  renderizarTudo();
  mostrarFeedback(produtoAtual?.comprado ? "Item voltou para a lista de desejos." : "Item marcado como comprado.");
}

function limparTudo() {
  if (produtos.length === 0) {
    mostrarFeedback("Sua wishlist já está vazia.");
    return;
  }

  const confirmar = window.confirm("Deseja remover todos os produtos da wishlist?");

  if (!confirmar) {
    return;
  }

  produtos = [];
  salvarProdutos();
  renderizarTudo();
  mostrarFeedback("Todos os produtos foram removidos.");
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

form.addEventListener("submit", adicionarProduto);
filtroPrioridade.addEventListener("change", renderizarCards);
ordenacao.addEventListener("change", renderizarCards);
limparTudoButton.addEventListener("click", limparTudo);

renderizarTudo();
