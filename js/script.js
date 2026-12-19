/* ---------- 1. DADOS E REGRAS DE NEGÓCIO ---------- */

// Catálogo: array de objetos com código, nome e preço (em CVE)
const CATALOGO = [
  { codigo: "FAT01", nome: "Fato para ocasião", preco: 13200 },
  { codigo: "CAL01", nome: "Calças", preco: 1800 },
  { codigo: "BER01", nome: "Bermudas", preco: 500 },
  { codigo: "CAM01", nome: "Camisas", preco: 800 },
  { codigo: "SAP01", nome: "Air Force preto", preco: 9900 },
  { codigo: "SAP02", nome: "Air Force branco", preco: 10150 },
  { codigo: "SAP03", nome: "Cocos", preco: 6400 }
];

const QTD_MINIMA = 1;
const QTD_MAXIMA = 20;
const LIMITE_DESCONTO = 1000;      // CVE
const PERCENTAGEM_DESCONTO = 0.10; // 10 %

// Array com todas as compras (cada compra é uma linha do orçamento)
let compras = [];

/* ---------- 2. FUNÇÕES AUXILIARES ---------- */

// Escreve um valor no formato "1 800 CVE"
function formatarCVE(valor) {
  const arredondado = Math.round(valor * 100) / 100;
  const casas = Number.isInteger(arredondado) ? 0 : 2;
  const partes = arredondado.toFixed(casas).split(".");
  partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return partes.join(",") + " CVE";
}

// Procura um artigo no catálogo pelo código (devolve null se não existir)
function encontrarItem(codigo) {
  for (let i = 0; i < CATALOGO.length; i++) {
    if (CATALOGO[i].codigo === codigo) {
      return CATALOGO[i];
    }
  }
  return null;
}

// Mostra a mensagem de erro junto do campo e marca-o como inválido
function mostrarErro(idCampo, mensagem) {
  document.getElementById(idCampo).setAttribute("aria-invalid", "true");
  document.getElementById("erro-" + idCampo).textContent = mensagem;
}

// Limpa a mensagem de erro de um campo
function limparErro(idCampo) {
  document.getElementById(idCampo).removeAttribute("aria-invalid");
  document.getElementById("erro-" + idCampo).textContent = "";
}

/* Valida uma lista de campos. Cada regra tem: id do campo e função validar(valor)
   que devolve "" se estiver bem, ou o texto do erro.
   Devolve true se tudo estiver válido; senão põe o foco no primeiro campo inválido. */
function validarCampos(regras) {
  let primeiroInvalido = null;

  for (let i = 0; i < regras.length; i++) {
    const campo = document.getElementById(regras[i].id);
    const erro = regras[i].validar(campo.value);

    if (erro !== "") {
      mostrarErro(regras[i].id, erro);
      if (primeiroInvalido === null) {
        primeiroInvalido = campo;
      }
    } else {
      limparErro(regras[i].id);
    }
  }

  if (primeiroInvalido !== null) {
    primeiroInvalido.focus();
    return false;
  }
  return true;
}

// Quando o utilizador corrige um campo, a mensagem de erro desaparece
function limparErroAoCorrigir(regras) {
  regras.forEach(function (regra) {
    const campo = document.getElementById(regra.id);
    const verificar = function () {
      if (campo.hasAttribute("aria-invalid") && regra.validar(campo.value) === "") {
        limparErro(regra.id);
      }
    };
    campo.addEventListener("input", verificar);
    campo.addEventListener("change", verificar);
  });
}

/* ---------- 3. SIMULADOR DE ORÇAMENTO ---------- */

function validarItem(codigo) {
  if (codigo === "") {
    return "Escolha um artigo da lista.";
  }
  if (encontrarItem(codigo) === null) {
    return "Artigo inválido. Escolha um artigo da lista.";
  }
  return "";
}

function validarQuantidade(texto) {
  const t = texto.trim();
  if (t === "") {
    return "Indique a quantidade (número inteiro de 1 a 20).";
  }
  if (!/^\d+$/.test(t)) {
    return "Use só algarismos inteiros, sem vírgulas, pontos ou sinais (exemplo: 3).";
  }
  const n = Number(t);
  if (n < QTD_MINIMA || n > QTD_MAXIMA) {
    return "A quantidade deve estar entre " + QTD_MINIMA + " e " + QTD_MAXIMA + ".";
  }
  return "";
}

const REGRAS_ORCAMENTO = [
  { id: "item", validar: validarItem },
  { id: "quantidade", validar: validarQuantidade }
];

// Calcula total bruto, desconto e valor a pagar
function calcularTotais(lista) {
  let totalBruto = 0;
  for (let i = 0; i < lista.length; i++) {
    totalBruto += lista[i].preco * lista[i].quantidade;
  }
  let desconto = 0;
  if (totalBruto >= LIMITE_DESCONTO) {
    desconto = totalBruto * PERCENTAGEM_DESCONTO;
  }
  return {
    totalBruto: totalBruto,
    desconto: desconto,
    aPagar: totalBruto - desconto
  };
}

function criarCelula(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

// Desenha a tabela do orçamento a partir do array "compras"
function desenharOrcamento() {
  const corpo = document.getElementById("linhas-orcamento");
  corpo.textContent = "";

  if (compras.length === 0) {
    const linhaVazia = document.createElement("tr");
    const celula = criarCelula("Ainda não adicionou nenhum artigo.");
    celula.colSpan = 5;
    linhaVazia.appendChild(celula);
    corpo.appendChild(linhaVazia);
  } else {
    compras.forEach(function (compra) {
      const linha = document.createElement("tr");
      linha.appendChild(criarCelula(compra.codigo));
      linha.appendChild(criarCelula(compra.nome));
      linha.appendChild(criarCelula(formatarCVE(compra.preco)));
      linha.appendChild(criarCelula(String(compra.quantidade)));
      linha.appendChild(criarCelula(formatarCVE(compra.preco * compra.quantidade)));
      corpo.appendChild(linha);
    });
  }

  const totais = calcularTotais(compras);
  document.getElementById("total-bruto").textContent = formatarCVE(totais.totalBruto);
  document.getElementById("desconto").textContent = "- " + formatarCVE(totais.desconto);
  document.getElementById("a-pagar").textContent = formatarCVE(totais.aPagar);
}

function aoSubmeterOrcamento(evento) {
  evento.preventDefault(); // não recarrega a página

  // Se houver erros, o array "compras" não é alterado
  if (!validarCampos(REGRAS_ORCAMENTO)) {
    document.getElementById("estado-orcamento").textContent = "";
    return;
  }

  const artigo = encontrarItem(document.getElementById("item").value);
  const quantidade = Number(document.getElementById("quantidade").value.trim());

  compras.push({
    codigo: artigo.codigo,
    nome: artigo.nome,
    preco: artigo.preco,
    quantidade: quantidade
  });

  desenharOrcamento();
  document.getElementById("estado-orcamento").textContent =
    "Adicionado: " + quantidade + " × " + artigo.nome + ".";

  document.getElementById("item").value = "";
  document.getElementById("quantidade").value = "1";
  document.getElementById("item").focus();
}

function limparOrcamento() {
  compras = [];
  desenharOrcamento();
  document.getElementById("estado-orcamento").textContent = "Orçamento limpo.";
}

function preencherSelect() {
  const select = document.getElementById("item");
  CATALOGO.forEach(function (artigo) {
    const opcao = document.createElement("option");
    opcao.value = artigo.codigo;
    opcao.textContent = artigo.nome + " (" + formatarCVE(artigo.preco) + ")";
    select.appendChild(opcao);
  });
}

function iniciarSimulador() {
  const formulario = document.getElementById("form-orcamento");
  if (formulario === null) {
    return; // esta página não tem simulador
  }
  preencherSelect();
  desenharOrcamento();
  formulario.addEventListener("submit", aoSubmeterOrcamento);
  document.getElementById("limpar-orcamento").addEventListener("click", limparOrcamento);
  limparErroAoCorrigir(REGRAS_ORCAMENTO);
}

/* ---------- 4. VALIDAÇÃO DO FORMULÁRIO DE CONTACTO ---------- */

function validarNome(texto) {
  const t = texto.trim();
  if (t === "") {
    return "Escreva o seu nome.";
  }
  if (t.length < 2) {
    return "O nome deve ter pelo menos 2 letras.";
  }
  return "";
}

function validarEmail(texto) {
  const t = texto.trim();
  if (t === "") {
    return "Escreva o seu e-mail.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) {
    return "E-mail inválido. Use o formato nome@exemplo.cv.";
  }
  return "";
}

function validarProduto(valor) {
  return valor === "" ? "Escolha o produto que quer reservar." : "";
}

function validarMensagem(texto) {
  const t = texto.trim();
  if (t === "") {
    return "Escreva uma mensagem.";
  }
  if (t.length < 10) {
    return "A mensagem deve ter pelo menos 10 caracteres.";
  }
  return "";
}

const REGRAS_CONTACTO = [
  { id: "nome", validar: validarNome },
  { id: "email", validar: validarEmail },
  { id: "produto", validar: validarProduto },
  { id: "mensagem", validar: validarMensagem }
];

function aoSubmeterContacto(evento) {
  evento.preventDefault();
  const estado = document.getElementById("estado-contacto");

  if (!validarCampos(REGRAS_CONTACTO)) {
    estado.textContent = "";
    return;
  }

  // Não se envia nada para o servidor (não é exigido neste marco)
  estado.textContent = "Pedido validado com sucesso. (Simulação: nenhum dado foi enviado.)";
  document.getElementById("form-contacto").reset();
}

function iniciarContacto() {
  const formulario = document.getElementById("form-contacto");
  if (formulario === null) {
    return; // esta página não tem formulário de contacto
  }
  formulario.addEventListener("submit", aoSubmeterContacto);
  limparErroAoCorrigir(REGRAS_CONTACTO);
}

/* ---------- 5. ARRANQUE ---------- */
// O script é carregado com "defer", por isso o HTML já existe quando isto corre
iniciarSimulador();
iniciarContacto();
