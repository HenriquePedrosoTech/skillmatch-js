// Normaliza texto para comparar habilidades sem depender de maiúsculas/minúsculas
function normalizarTexto(texto) {
  return texto.trim().toLowerCase();
}

export class Vaga {
  constructor(id, empresa, cargo, modalidade, salario, requisitos) {
    this.id = id;
    this.empresa = empresa;
    this.cargo = cargo;
    this.modalidade = modalidade;
    this.salario = salario;
    this.requisitos = requisitos;
  }

  resumo() {
    return `${this.cargo} na ${this.empresa} (${this.modalidade})`;
  }

  habilidadesQueTem(habilidadesCandidato) {
    const listaNormalizada = habilidadesCandidato.map(normalizarTexto);
    return this.requisitos.filter((req) =>
      listaNormalizada.includes(normalizarTexto(req)),
    );
  }

  habilidadesFaltantes(habilidadesCandidato) {
    const listaNormalizada = habilidadesCandidato.map(normalizarTexto);
    return this.requisitos.filter(
      (req) => !listaNormalizada.includes(normalizarTexto(req)),
    );
  }

  calcularCompatibilidade(habilidadesCandidato) {
    if (this.requisitos.length === 0) {
      return 0;
    }

    const tem = this.habilidadesQueTem(habilidadesCandidato).length;
    return Math.round((tem / this.requisitos.length) * 100);
  }
}

export class VagaRemota extends Vaga {
  constructor(id, empresa, cargo, salario, requisitos, fusoHorario) {
    super(id, empresa, cargo, "remoto", salario, requisitos);
    this.fusoHorario = fusoHorario;
  }

  resumo() {
    return `${super.resumo()} - Fuso: ${this.fusoHorario}`;
  }
}

// Transforma cada objeto vindo do JSON em uma instância de Vaga ou VagaRemota
export function criarInstanciasVagas(dadosBrutos) {
  return dadosBrutos.map((item) => {
    if (item.modalidade === "remoto") {
      return new VagaRemota(
        item.id,
        item.empresa,
        item.cargo,
        item.salario,
        item.requisitos,
        item.fusoHorario || "UTC-3",
      );
    }

    return new Vaga(
      item.id,
      item.empresa,
      item.cargo,
      item.modalidade,
      item.salario,
      item.requisitos,
    );
  });
}

export function classificarCompatibilidade(percentual) {
  if (percentual >= 80) {
    return "Alta compatibilidade";
  } else if (percentual >= 50) {
    return "Média compatibilidade";
  } else {
    return "Baixa compatibilidade";
  }
}

// Closure: guarda o total de análises feitas nesta sessão
export function criarContador() {
  let total = 0;
  return function () {
    total++;
    return total;
  };
}

// Conta quantas vagas pedem cada habilidade faltante (usando laço for...of)
export function gerarRecomendacaoEstudo(resultados) {
  const contagem = {};

  for (const r of resultados) {
    for (const habilidade of r.faltantes) {
      contagem[habilidade] = (contagem[habilidade] || 0) + 1;
    }
  }

  return Object.entries(contagem)
    .sort((a, b) => b[1] - a[1])
    .map(([habilidade, quantidade]) => ({
      habilidade,
      quantidade,
      texto: `${habilidade} (${quantidade} vaga${quantidade > 1 ? "s" : ""})`,
    }));
}

// Executa a análise completa e chama o callback ao finalizar
export function analisarVagas(vagas, candidato, aoFinalizar) {
  const resultados = vagas.map((vaga) => {
    const percentual = vaga.calcularCompatibilidade(candidato.habilidades);
    return {
      vaga,
      percentual,
      classificacao: classificarCompatibilidade(percentual),
      encontradas: vaga.habilidadesQueTem(candidato.habilidades),
      faltantes: vaga.habilidadesFaltantes(candidato.habilidades),
    };
  });

  // Encontra a melhor vaga; em caso de empate, usa o tempo de experiência como critério
  const melhorVaga = resultados.reduce((melhorAteAgora, atual) => {
    if (atual.percentual > melhorAteAgora.percentual) {
      return atual;
    }

    if (atual.percentual === melhorAteAgora.percentual) {
      const prefereMaiorSalario = candidato.experienciaAnos >= 2;
      if (prefereMaiorSalario) {
        return atual.vaga.salario > melhorAteAgora.vaga.salario
          ? atual
          : melhorAteAgora;
      }
      return atual.vaga.salario < melhorAteAgora.vaga.salario
        ? atual
        : melhorAteAgora;
    }

    return melhorAteAgora;
  });

  const recomendacoes = gerarRecomendacaoEstudo(resultados);

  const relatorio = {
    resultados,
    melhorVaga,
    recomendacoes,
  };

  if (typeof aoFinalizar === "function") {
    aoFinalizar(relatorio);
  }

  return relatorio;
}
