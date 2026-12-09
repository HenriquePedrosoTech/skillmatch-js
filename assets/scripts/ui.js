const erroFormularioEl = document.getElementById("erro-formulario");
const resumoPerfilEl = document.getElementById("resumo-perfil");
const secaoDestaqueEl = document.getElementById("secao-destaque");
const containerDestaqueEl = document.getElementById("container-destaque");
const estadoVagasEl = document.getElementById("estado-vagas");
const listaVagasEl = document.getElementById("lista-vagas");

const inputNome = document.getElementById("nome");
const inputArea = document.getElementById("area-interesse");
const inputExperiencia = document.getElementById("experiencia");
const inputHabilidades = document.getElementById("habilidades");

function escaparHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatarSalario(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

function classeBadge(percentual) {
  if (percentual >= 80) {
    return "badge-alta";
  } else if (percentual >= 50) {
    return "badge-media";
  }
  return "badge-baixa";
}

export function mostrarErroFormulario(mensagem) {
  erroFormularioEl.textContent = mensagem;
  erroFormularioEl.classList.remove("oculto");
}

export function limparErroFormulario() {
  erroFormularioEl.textContent = "";
  erroFormularioEl.classList.add("oculto");
}

export function preencherFormulario(perfil) {
  inputNome.value = perfil.nome;
  inputArea.value = perfil.areaInteresse;
  inputExperiencia.value = perfil.experienciaAnos;
  inputHabilidades.value = perfil.habilidades.join(", ");
}

export function limparFormulario() {
  inputNome.value = "";
  inputArea.value = "";
  inputExperiencia.value = "";
  inputHabilidades.value = "";
  limparErroFormulario();
}

export function mostrarEstadoCarregando() {
  listaVagasEl.innerHTML = "";
  estadoVagasEl.innerHTML = `
    <div class="mensagem-estado">
      <p>Carregando vagas...</p>
    </div>
  `;
}

export function mostrarEstadoVazio(mensagem = "Nenhuma vaga encontrada.") {
  listaVagasEl.innerHTML = "";
  estadoVagasEl.innerHTML = `
    <div class="mensagem-estado">
      <p>${escaparHtml(mensagem)}</p>
    </div>
  `;
}

export function mostrarEstadoErro(mensagem, aoTentarNovamente) {
  listaVagasEl.innerHTML = "";
  estadoVagasEl.innerHTML = "";

  const caixa = document.createElement("div");
  caixa.classList.add("mensagem-estado", "estado-erro");
  caixa.setAttribute("role", "alert");

  const texto = document.createElement("p");
  texto.textContent = mensagem;
  caixa.appendChild(texto);

  if (typeof aoTentarNovamente === "function") {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.classList.add("btn", "btn-secundario");
    botao.textContent = "Tentar novamente";
    botao.addEventListener("click", aoTentarNovamente);
    caixa.appendChild(botao);
  }

  estadoVagasEl.appendChild(caixa);
}

export function mostrarAvisoInicial(totalVagas) {
  listaVagasEl.innerHTML = "";
  estadoVagasEl.innerHTML = `
    <div class="mensagem-estado">
      <p>${totalVagas} vagas carregadas. Preencha seu perfil acima e clique em <strong>Analisar compatibilidade</strong> para ver seus resultados.</p>
    </div>
  `;
}

export function limparEstadoVagas() {
  estadoVagasEl.innerHTML = "";
}

export function renderizarResumoPerfil(candidato, numeroAnalise) {
  const textoExperiencia =
    candidato.experienciaAnos === 1
      ? "1 ano de experiência"
      : `${candidato.experienciaAnos} anos de experiência`;

  resumoPerfilEl.innerHTML = `
    <p><strong>Perfil ativo:</strong> ${escaparHtml(candidato.nome)} — ${escaparHtml(candidato.areaInteresse)}</p>
    <p><strong>Experiência:</strong> ${escaparHtml(textoExperiencia)} · <strong>Habilidades:</strong> ${candidato.habilidades.length}</p>
    <p class="contador-sessao">Análise nº ${numeroAnalise} realizada nesta sessão (perfil salvo no navegador).</p>
  `;
  resumoPerfilEl.classList.remove("oculto");
}

export function renderizarDestaque(melhorVaga, recomendacoes) {
  const itensRecomendacao =
    recomendacoes.length > 0
      ? recomendacoes
          .map((item) => `<li>${escaparHtml(item.texto)}</li>`)
          .join("")
      : "<li>Parabéns! Você já possui todas as habilidades exigidas nas vagas.</li>";

  containerDestaqueEl.innerHTML = `
    <article class="card-destaque card-destaque-principal">
      <h3>Vaga mais compatível</h3>
      <p><strong>${escaparHtml(melhorVaga.vaga.resumo())}</strong></p>
      <p>Compatibilidade: <strong>${melhorVaga.percentual}%</strong> (${escaparHtml(melhorVaga.classificacao)})</p>
      <p>Salário estimado: ${formatarSalario(melhorVaga.vaga.salario)}</p>
    </article>

    <article class="card-destaque">
      <h3>Recomendação de estudo (por prioridade)</h3>
      <ol class="lista-recomendacoes">
        ${itensRecomendacao}
      </ol>
    </article>
  `;

  secaoDestaqueEl.classList.remove("oculto");
}

export function renderizarVagas(resultados) {
  limparEstadoVagas();
  listaVagasEl.innerHTML = "";

  for (const item of resultados) {
    const card = document.createElement("article");
    card.classList.add("card-vaga");

    const tagsEncontradas =
      item.encontradas.length > 0
        ? item.encontradas
            .map((h) => `<span class="tag tag-encontrada">${escaparHtml(h)}</span>`)
            .join("")
        : `<span class="tag tag-faltante">Nenhuma</span>`;

    const tagsFaltantes =
      item.faltantes.length > 0
        ? item.faltantes
            .map((h) => `<span class="tag tag-faltante">${escaparHtml(h)}</span>`)
            .join("")
        : `<span class="tag tag-encontrada">Nenhuma — você tem todas!</span>`;

    const classeDaBadge = classeBadge(item.percentual);

    card.innerHTML = `
      <div class="card-vaga-topo">
        <div>
          <h3>${escaparHtml(item.vaga.cargo)}</h3>
          <p class="empresa-info">${escaparHtml(item.vaga.resumo())}</p>
        </div>
        <span class="badge ${classeDaBadge}">${escaparHtml(item.classificacao)}</span>
      </div>

      <p class="compatibilidade-destaque">${item.percentual}% de compatibilidade</p>

      <div class="detalhes-vaga">
        <span><strong>Empresa:</strong> ${escaparHtml(item.vaga.empresa)}</span>
        <span><strong>Salário:</strong> ${formatarSalario(item.vaga.salario)}</span>
      </div>

      <div class="bloco-habilidades">
        <strong>Você já tem:</strong>
        <div class="tags-habilidades">${tagsEncontradas}</div>
      </div>

      <div class="bloco-habilidades">
        <strong>Faltam estudar:</strong>
        <div class="tags-habilidades">${tagsFaltantes}</div>
      </div>
    `;

    listaVagasEl.appendChild(card);
  }
}

export function ocultarResultados() {
  resumoPerfilEl.classList.add("oculto");
  resumoPerfilEl.innerHTML = "";
  secaoDestaqueEl.classList.add("oculto");
  containerDestaqueEl.innerHTML = "";
  listaVagasEl.innerHTML = "";
}
