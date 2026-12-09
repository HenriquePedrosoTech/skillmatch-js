import {
  analisarVagas,
  criarContador,
  criarInstanciasVagas,
} from "./motor.js";
import {
  buscarVagas,
  carregarPerfil,
  limparPerfilSalvo,
  salvarPerfil,
} from "./dados.js";
import {
  limparErroFormulario,
  limparFormulario,
  mostrarAvisoInicial,
  mostrarErroFormulario,
  mostrarEstadoCarregando,
  mostrarEstadoErro,
  mostrarEstadoVazio,
  ocultarResultados,
  preencherFormulario,
  renderizarDestaque,
  renderizarResumoPerfil,
  renderizarVagas,
} from "./ui.js";

const formPerfil = document.getElementById("form-perfil");
const btnLimpar = document.getElementById("btn-limpar");

const contarAnalise = criarContador();
let catalogoVagas = [];

function lerDadosDoFormulario() {
  const nome = document.getElementById("nome").value.trim();
  const areaInteresse = document.getElementById("area-interesse").value.trim();
  const experienciaTexto = document.getElementById("experiencia").value.trim();
  const habilidadesTexto = document.getElementById("habilidades").value.trim();

  const habilidades = habilidadesTexto
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return {
    nome,
    areaInteresse,
    experienciaTexto,
    experienciaAnos: Number(experienciaTexto),
    habilidades,
  };
}

function validarPerfil(dados) {
  if (!dados.nome) {
    return "Informe seu nome completo.";
  }

  if (!dados.areaInteresse) {
    return "Informe sua área de interesse.";
  }

  if (
    dados.experienciaTexto === "" ||
    Number.isNaN(dados.experienciaAnos) ||
    dados.experienciaAnos < 0
  ) {
    return "Informe um tempo de experiência válido (0 ou mais anos).";
  }

  if (dados.habilidades.length === 0) {
    return "Informe pelo menos uma habilidade separada por vírgula.";
  }

  return null;
}

function executarAnalise(candidato) {
  if (catalogoVagas.length === 0) {
    mostrarEstadoVazio("Nenhuma vaga disponível para análise.");
    return;
  }

  // Passa um callback para atualizar a interface assim que o motor terminar o cálculo
  analisarVagas(catalogoVagas, candidato, (relatorio) => {
    const numeroAnalise = contarAnalise();
    renderizarResumoPerfil(candidato, numeroAnalise);
    renderizarDestaque(relatorio.melhorVaga, relatorio.recomendacoes);
    renderizarVagas(relatorio.resultados);
  });
}

async function iniciarAplicacao() {
  mostrarEstadoCarregando();

  try {
    const dadosBrutos = await buscarVagas();

    if (!Array.isArray(dadosBrutos) || dadosBrutos.length === 0) {
      catalogoVagas = [];
      mostrarEstadoVazio("Nenhuma vaga encontrada no catálogo.");
      return;
    }

    catalogoVagas = criarInstanciasVagas(dadosBrutos);

    const perfilSalvo = carregarPerfil();

    if (perfilSalvo) {
      preencherFormulario(perfilSalvo);
      executarAnalise(perfilSalvo);
    } else {
      mostrarAvisoInicial(catalogoVagas.length);
    }
  } catch (erro) {
    catalogoVagas = [];
    mostrarEstadoErro(
      `Erro ao carregar as vagas: ${erro.message}`,
      iniciarAplicacao,
    );
  }
}

formPerfil.addEventListener("submit", (event) => {
  event.preventDefault();

  const dados = lerDadosDoFormulario();
  const erro = validarPerfil(dados);

  if (erro) {
    mostrarErroFormulario(erro);
    return;
  }

  limparErroFormulario();

  const candidato = {
    nome: dados.nome,
    areaInteresse: dados.areaInteresse,
    experienciaAnos: dados.experienciaAnos,
    habilidades: dados.habilidades,
  };

  salvarPerfil(candidato);
  executarAnalise(candidato);
});

btnLimpar.addEventListener("click", () => {
  limparPerfilSalvo();
  limparFormulario();
  ocultarResultados();

  if (catalogoVagas.length > 0) {
    mostrarAvisoInicial(catalogoVagas.length);
  } else {
    mostrarEstadoVazio("Nenhuma vaga encontrada no catálogo.");
  }
});

iniciarAplicacao();
