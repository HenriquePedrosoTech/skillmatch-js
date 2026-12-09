# SkillMatch

Aplicação web (Single Page) em HTML, CSS e JavaScript puro para comparar o perfil de um candidato com vagas de tecnologia, calcular a compatibilidade, destacar a melhor oportunidade e sugerir prioridades de estudo.

**Autor:** Henrique Pedroso

## Qual problema ele resolve

Quem está buscando a primeira vaga em tecnologia muitas vezes olha dezenas de anúncios sem saber em quais tem mais chance ou qual ferramenta estudar primeiro. O **SkillMatch** evolui o protótipo de console da Semana 06 para uma interface web real e responsiva: o candidato preenche o próprio perfil, o sistema salva os dados no navegador (`localStorage`), carrega as vagas via `fetch` de um arquivo JSON e mostra automaticamente:

- O percentual de compatibilidade e a classificação (**Alta**, **Média** ou **Baixa**) de cada vaga;
- Quais habilidades o candidato já possui e quais ainda faltam;
- A **vaga mais compatível** (usando o tempo de experiência como critério de desempate);
- Uma **lista de recomendação de estudo** ordenada pelas habilidades mais pedidas.

## Como executar

Como o projeto utiliza **Módulos ES (`type="module"`)** e **`fetch`**, ele precisa ser aberto através de um servidor local (não funciona abrindo o `index.html` direto via `file://`).

1. Clone o repositório:
   ```bash
   git clone https://github.com/HenriquePedrosoTech/skillmatch-js.git
   ```
2. Abra a pasta `skillmatch-js` no **VS Code**.
3. Instale a extensão **Live Server** (caso ainda não tenha).
4. Clique com o botão direito no arquivo `index.html` e escolha **"Open with Live Server"** (ou clique em **Go Live** no canto inferior direito).
5. O navegador abrirá automaticamente a aplicação em `http://127.0.0.1:5500` (ou porta similar).

## Estrutura do projeto

```text
skillmatch-js/
├── index.html                    # Estrutura HTML semântica, acessível e com SEO
├── README.md                     # Documentação do projeto
└── assets/
    ├── styles/
    │   └── index.style.css       # Estilos externos, Flexbox e responsividade mobile-first
    ├── scripts/
    │   ├── main.js               # Ponto de entrada: eventos, validação e fluxo geral
    │   ├── motor.js              # Regras de negócio: POO, compatibilidade, callback e closure
    │   ├── ui.js                 # Manipulação do DOM: cards dinâmicos e estados da tela
    │   └── dados.js              # Consumo do JSON com fetch e persistência no localStorage
    ├── data/
    │   └── vagas.json            # Catálogo de vagas carregado via fetch
    └── img/
        ├── logo.svg              # Logo do cabeçalho (imagem informativa com alt)
        └── icone-estrela.svg     # Ícone decorativo (alt="")
```

## Regra de compatibilidade e prioridade de estudo

```text
compatibilidade = (habilidades que o candidato tem ÷ total de requisitos da vaga) × 100
```

| Percentual | Classificação |
| --- | --- |
| 80% a 100% | Alta compatibilidade |
| 50% a 79% | Média compatibilidade |
| 0% a 49% | Baixa compatibilidade |

- **Uso do tempo de experiência:** exibido no resumo do perfil e usado como critério de desempate no `reduce` quando duas vagas têm a mesma compatibilidade.
- **Prioridade de estudo:** o sistema percorre as habilidades faltantes com `for...of`, conta em quantas vagas cada uma aparece e ordena da mais pedida para a menos pedida.

## Tecnologias e conceitos aplicados (Módulo 01)

| Conceito | Onde foi aplicado |
| --- | --- |
| HTML semântico, acessibilidade e SEO | `index.html` (`header`, `nav`, `main`, `section`, `article`, `footer`, um único `h1`, `label`/`for`, `alt` informativo e `alt=""` decorativo, `lang="pt-BR"`, `title` e `meta description`) |
| CSS externo, Flexbox e Mobile-First | `assets/styles/index.style.css` (`box-sizing`, unidades relativas `rem`/`%`/`clamp()`, foco visível e `@media` para tablet e desktop, sem CSS Grid) |
| DOM, eventos e validação | `ui.js` e `main.js` (`addEventListener`, `preventDefault`, `createElement`, `innerHTML`, `classList` e erro acessível com `role="alert"`) |
| POO (classe, construtor, `this`, herança) | `motor.js`: classe `Vaga` e subclasse `VagaRemota extends Vaga` (adiciona `fusoHorario` e sobrescreve `resumo()`) |
| Métodos de array e laços | `map`, `filter`, `reduce` e `for...of` em `motor.js`, `ui.js` e `main.js` |
| Callback e closure | `analisarVagas(..., aoFinalizar)` (callback) e `criarContador()` (closure que conta as análises na sessão) |
| `fetch` com 3 estados (`async/await`) | `dados.js` e `main.js`: `try/catch`, verificação de `resposta.ok` e tratamento de carregando, vazio e erro |
| Persistência com `localStorage` | `dados.js`: `JSON.stringify`/`JSON.parse`, tratamento de `null` na primeira visita e sem armazenamento de dados sensíveis |
| Módulos ES (`import`/`export`) | Divisão em `motor.js`, `dados.js`, `ui.js` e `main.js` com `<script type="module">` |

## Organização do projeto

- **Kanban (Trello):** https://trello.com/b/AbYpRdWY/skillmatch-js

### Branches utilizadas

- `main`: versão final estável do projeto
- `develop`: branch de integração das funcionalidades da versão web
- `feat/estrutura-html`: criação do `index.html` semântico e imagens SVG
- `feat/estilos-responsivos`: criação do CSS mobile-first com Flexbox
- `feat/dados-e-storage`: criação do `vagas.json` e do módulo `dados.js` (`fetch` + `localStorage`)
- `feat/motor-web`: evolução do antigo `skillmatch.js` para o módulo `motor.js`
- `feat/interface-dom`: criação de `ui.js` e `main.js` com validação e renderização dinâmica
- `feat/acessibilidade-seo`: favicon SVG, atalho de teclado (`skip-link`) e `aria-describedby` no formulário
- `docs/readme-web`: atualização da documentação no `README.md`

*(As branches anteriores do mini-projeto de console — `feat/dados`, `feat/classes`, `feat/calculo`, `melhor-vaga`, `feat/async` e `docs/readme` — também foram mantidas no histórico.)*

## Melhorias futuras

- Adicionar filtro de vagas por modalidade (presencial, híbrido e remoto) e ordenação por salário ou compatibilidade.
- Adicionar alternância entre tema claro e tema escuro salva no `localStorage`.
- Integrar com uma API pública real de vagas e publicar a aplicação no GitHub Pages.

## Vídeo de apresentação

*(Inserir aqui o link do vídeo no Google Drive após a gravação)*
