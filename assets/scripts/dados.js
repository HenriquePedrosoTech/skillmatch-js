const CHAVE_PERFIL = "skillmatch_perfil";

// Busca o catálogo de vagas no arquivo JSON local (caminho relativo ao index.html)
export async function buscarVagas() {
  const resposta = await fetch("./assets/data/vagas.json");

  if (!resposta.ok) {
    throw new Error(`Não foi possível carregar as vagas (erro ${resposta.status}).`);
  }

  const dados = await resposta.json();
  return dados;
}

// Salva apenas dados públicos do perfil (nunca guardar senhas ou tokens no localStorage)
export function salvarPerfil(perfil) {
  localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil));
}

// Recupera o perfil salvo e trata o caso null da primeira visita
export function carregarPerfil() {
  const textoSalvo = localStorage.getItem(CHAVE_PERFIL);

  if (!textoSalvo) {
    return null;
  }

  try {
    return JSON.parse(textoSalvo);
  } catch {
    return null;
  }
}

export function limparPerfilSalvo() {
  localStorage.removeItem(CHAVE_PERFIL);
}
