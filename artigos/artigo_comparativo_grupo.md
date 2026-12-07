# Um Problema, Dois Agentes, Duas Arquiteturas: Estudo Comparativo do Desenvolvimento e Manutenção de um Sistema para Semana Acadêmica com Programação Agêntica

**Lorenzo Costa Schauenberg¹, Nícolas Pelizari Scopel¹**

¹Curso de Ciência da Computação — Instituto Federal Sul-rio-grandense (IFSul)  
Campus Passo Fundo — Passo Fundo, RS — Brasil  
Disciplina de Programação Agêntica — Prof. Élder F. F. Bernardi

---

## Resumo

Este artigo apresenta uma análise contextual e comparativa do experimento conduzido no trabalho final da disciplina de Programação Agêntica (IFSul — Campus Passo Fundo), fundamentado no Cenário 8 (*"Será que dá mesmo em uma semana?"*). Partindo da demanda informal de uma coordenação de curso para unificar inscrições, controle de presença e emissão de certificados em PDF de uma Semana Acadêmica — sob orçamento adicional zero e uso estrito de dados fictícios —, os dois integrantes do grupo desenvolveram, em branches independentes, duas soluções completas para o mesmo problema utilizando diferentes plataformas agênticas (*harnesses*), modelos de linguagem (LLMs), arquiteturas de software e estratégias de validação. Enquanto Lorenzo utilizou o OpenCode (v1.18.15) com o modelo DeepSeek V4.1 Flash max para construir um monólito *full-stack* em Next.js, Drizzle ORM e SQLite/Turso guiado por decomposição estrita em requisitos funcionais (RF01–RF11), Nícolas empregou o Antigravity CLI (v1.5.14–v1.5.22) combinando Gemini 4 Hydrogen, Claude Opus 5.5 e Gemini 4 Carbon sobre uma API REST em Node.js, Express 5 e PostgreSQL (Neon), seguindo ciclos de previsão e medição antes/depois e uma semana dedicada à manutenção e pagamento de dívida técnica. Os registros demonstram que, embora ambos os fluxos tenham acelerado drasticamente a codificação local e atingido alta cobertura de testes automatizados (193 e 113 testes, respectivamente), os principais gargalos convergiram na fronteira de infraestrutura e *deploy* em nuvem, na resolução de regras de negócio implícitas e na distância cognitiva entre aprovar código com testes verdes e editá-lo manualmente na etapa de manutenção.

## Abstract

*This paper presents a contextual and comparative analysis of the final project experiment conducted in the Agentic Programming course (IFSul — Passo Fundo Campus), based on Scenario 8 ("Can it really be done in one week?"). Starting from an informal request by an academic coordinator to unify event registration, attendance tracking, and PDF certificate issuance for an Academic Week—under a zero extra-cost budget and strict use of synthetic data—the two group members independently developed two full solutions on separate branches using distinct agent harnesses, large language models (LLMs), software architectures, and validation strategies. While Lorenzo used OpenCode (v1.18.15) with DeepSeek V4.1 Flash max to build a full-stack Next.js monolith with Drizzle ORM and SQLite/Turso driven by functional requirement decomposition (RF01–RF11), Nícolas used Antigravity CLI (v1.5.14–v1.5.22) combining Gemini 4 Hydrogen, Claude Opus 5.5, and Gemini 4 Carbon over a layered Node.js, Express 5, and PostgreSQL (Neon) REST API, following strict pre/post-stage estimation commits and a dedicated maintenance week. Evidence from repository logs shows that although both workflows dramatically accelerated local coding and achieved extensive automated test suites (193 and 113 tests, respectively), primary bottlenecks converged on cloud deployment and CI/CD boundaries, implicit domain modeling choices, and the cognitive gap between accepting green-tested agent code and manually modifying its internal abstractions.*

---

## 1. Introdução e Contexto Geral do Trabalho

A popularização recente dos agentes autônomos de codificação alterou profundamente a dinâmica da Engenharia de Software. Ferramentas de Inteligência Artificial que até pouco tempo atuavam apenas como "copilotos" de autocompletar passaram a operar como agentes capazes de planejar tarefas longas, especificar estruturas de dados, escrever módulos completos, executar suítes de teste e diagnosticar falhas de compilação. Conforme problematizado no enunciado da disciplina de *Programação Agêntica* do Instituto Federal Sul-rio-grandense (IFSul — Campus Passo Fundo), ministrada pelo Prof. Élder F. F. Bernardi, essa transição trouxe consigo um paradoxo evidente: embora o volume e a velocidade de produção de código tenham crescido de forma expressiva, permanecem em aberto questões críticas sobre o valor real entregue, a segurança das escolhas implícitas feitas pelos modelos, o risco de proliferação de software descartável com verniz de inovação (*AI Slop*) e o papel cognitivo do desenvolvedor humano quando precisa sustentar e evoluir aquilo que o agente gerou.

Para investigar essas questões de maneira empírica e centrada nas pessoas que desenvolvem — e não apenas no artefato final —, o trabalho da disciplina foi estruturado ao longo de quatro semanas em torno de quatro eixos norteadores: **Curiosidade** (o que se deseja descobrir sobre desenvolver com agentes), **Hipótese** (o que se espera encontrar, registrado em repositório Git antes de qualquer linha de código), **Cenário** (uma pessoa, um problema plausível e um produto que ancoram o experimento na realidade) e **Mapa** (a análise crítica documentada a partir de evidências rastreáveis no histórico de versionamento).

### 1.1. O Cenário 8, a Pergunta de Pesquisa e as Hipóteses de Partida

Dentro desse arcabouço, o grupo formado por **Lorenzo Costa Schauenberg** e **Nícolas Pelizari Scopel** escolheu o **Cenário 8 — *"Será que dá mesmo em uma semana?"***. No documento `proposta.md`, registrado na Semana 1 em **21 de novembro de 2026** (commit inicial `8d5d0de`, anterior a qualquer código em `app/`), o grupo formalizou a seguinte curiosidade norteadora:

> *"Dá para conceber e desenvolver um produto em uma semana usando agentes de programação? E o que acontece na semana seguinte, quando precisamos viver com o que foi construído (corrigir, mudar e entender)?"*

Antes do início do desenvolvimento, ambos os estudantes registraram a mesma hipótese base em `proposta.md` (21/11/2026):

> *"Espero ter algo funcionando ao fim de uma semana (Semana 2), e que na semana seguinte (Semana 3) eu descubra partes do sistema construído pelo agente que não entendi bem durante a entrega rápida."*

O problema concreto do cenário retratava a coordenação de um curso superior responsável por organizar a Semana Acadêmica, habituada a realizar o controle de forma fragmentada e manual com formulários genéricos, planilhas eletrônicas e certificados redigidos individualmente. Na voz da solicitante — deliberadamente desprovida de especificações técnicas ou casos de borda —, o pedido resumia-se a uma única frase: **"Queria inscrição, presença e certificado num lugar só."**

### 1.2. Critérios de Entrega, Cortes Prévios e Governança Experimental

Para conter o fenômeno clássico de estender indefinidamente o prazo (*"só mais um dia"*), a proposta estabeleceu quatro critérios objetivos para considerar o Produto Mínimo Viável (MVP) como "entregue" ao término da Semana 2:
1. Formulário de inscrição operando com dados 100% fictícios;
2. Interface da coordenação para listagem de inscritos e marcação de presença;
3. Emissão de certificado em formato PDF restrita exclusivamente aos participantes com presença confirmada;
4. Aplicação implantada e acessível publicamente em serviço de hospedagem fora de `localhost`.

Simultaneamente, três funcionalidades foram preventivamente excluídas do escopo inicial da Semana 2: envio automático de certificados por e-mail real, leitura de QR Code para presença e editor visual de layout do certificado. Além disso, quatro diretrizes inegociáveis de governança e segurança regeram o repositório compartilhado (`diario_grupo.md` e `README.md`): (i) proibição absoluta de versionar senhas, tokens ou arquivos `.env` reais; (ii) proibição de submeter dados pessoais reais (nomes, CPFs ou e-mails de pessoas reais) aos modelos de IA ou aos bancos de dados, utilizando exclusivamente registros sintéticos/fictícios; (iii) isolamento de código de terceiros; e (iv) definição prévia de um **teto de gasto financeiro de R$ 0,00 / US$ 0,00 extras**, restringindo o uso às cotas já incluídas nas assinaturas e plataformas disponíveis aos estudantes.

### 1.3. De um Cenário Único a um Experimento Comparativo Natural

Um aspecto decisivo emergiu da própria organização prática do grupo. Embora compartilhassem o mesmo repositório base, a mesma proposta de pesquisa e o mesmo objetivo funcional, Lorenzo e Nícolas conduziram o desenvolvimento em **branches independentes (`lorenzo` e `nicolas`)**, cada qual operando seu próprio *harness* agêntico, selecionando diferentes modelos de linguagem, aprovando arquiteturas distintas junto aos seus respectivos agentes e adotando ritos próprios de validação e manutenção (`diario_grupo.md`, Seção Semana 2).

Essa bifurcação converteu o trabalho em um **experimento comparativo natural de alta riqueza analítica**. Em vez de observar apenas uma única curva de aprendizado, os registros do grupo (`diario_grupo.md`, `registro_lorenzo.md` e `registro_nicolas.md`) permitem confrontar diretamente como dois estudantes de Ciência da Computação, submetidos exatamente ao mesmo enunciado vago, ao mesmo limite orçamentário e à mesma janela de tempo, tomaram decisões divergentes de arquitetura, segurança, banco de dados, testes e governança humana perante agentes autônomos.

---

## 2. Ecossistema de Agentes: Harnesses, Modelos e Consumo

A primeira diferença estrutural entre os dois estudantes reside na escolha da ferramenta orquestradora do agente (*harness*) e da família de modelos de linguagem (LLMs) utilizada ao longo das semanas de projeto. A Tabela 1 sintetiza o ferramental agêntico, as versões documentadas, o consumo de tokens e a sistemática de medição adotada por cada integrante.

**Tabela 1. Comparação de harnesses, modelos de IA, consumo de tokens e controle de tempo.**

| Dimensão Agêntica | Lorenzo Costa Schauenberg | Nícolas Pelizari Scopel |
| :--- | :--- | :--- |
| **Harness (Plataforma CLI/IDE)** | **OpenCode** (`v1.18.15`) | **Antigravity CLI (`agy`)** (`v1.5.14`, `v1.5.15`, `v1.5.21` e `v1.5.22`) |
| **Estratégia de Modelos** | Monomodelo constante durante as etapas registradas | Multimodelo adaptado à natureza cognitiva de cada fase |
| **Modelos Utilizados** | **DeepSeek V4.1 Flash max** | **Gemini 4 Hydrogen** (`Xhigh`/`XHigh`), **Claude Opus 5.5** (`High`) e **Gemini 4 Carbon** (`Medium`) |
| **Consumo de Tokens Registrado** | **521k tokens** explicitados nas Etapas 2 a 5 (`150k + 127k + 160k + 84k`); demais etapas sem medição registrada | **1.114,7k tokens** auditados integralmente nas Etapas 1 a 8 (`92,3k` Sem. 1 + `546,4k` Sem. 2 + `476,0k` Sem. 3) + teto da cota Opus 5.5 |
| **Custo Financeiro Adicional** | Não mensurado nas etapas finais (dentro do uso da ferramenta; sem relato de gasto extra) | **R$ 0,00 / US$ 0,00 extras** registrados em 100% das sessões (uso integral dentro da cota inclusa) |
| **Controle Temporal** | Horários pontuais nas Etapas 1 a 6 (ex.: Etapa 1 em `21min`: `6min` modelo + `15min` revisão); duração total final não mensurada | Cronometragem completa com previsão prévia commitada: **`6h42min` reais** contra **`9h45min`–`10h00min` previstos** |

### 2.1. O Ambiente de Lorenzo: OpenCode + DeepSeek V4.1 Flash max

Lorenzo adotou o **OpenCode na versão 1.18.15**, acoplado de maneira uniforme ao modelo **DeepSeek V4.1 Flash max**. Na Etapa 1 (23/11/2026, das 15:01 às 15:22), observa-se nitidamente a proporção temporal do trabalho inicial assistido por IA: o modelo levou apenas **6 minutos** para inspecionar o repositório, diagnosticar pendências de estrutura (como ajustes no `.gitignore` e diretórios de teste), propor um monólito *full-stack* e elencar 15 requisitos funcionais priorizados, enquanto o estudante dedicou **15 minutos** (mais que o dobro do tempo de geração) para revisar e aprovar conceitualmente a proposta.

Nas etapas subsequentes de fundação e autenticação (23 e 24/11/2026), Lorenzo registrou lotes enxutos de contexto por tarefa: `150k tokens` até o início da Etapa 2, `127k tokens` na Etapa 3 (sessão administrativa), `160k tokens` na Etapa 4 (rotas e tela de login/logout) e `84k tokens` na Etapa 5 (proteção dupla com `proxy.ts` e validação de *open redirect*). Um traço importante do registro de Lorenzo é a honestidade documental quanto às lacunas de telemetria: a partir da etapa de sincronização entre GitHub e Vercel e ao longo da implementação dos requisitos RF01 a RF11, o estudante anotou explicitamente que a duração total e o consumo exato de tokens deixaram de ser mensurados, concentrando o diário nos artefatos técnicos modificados, nas decisões arquiteturais e nas baterias de verificação.

### 2.2. O Ambiente de Nícolas: Antigravity CLI e Alternância Multimodelo

Nícolas utilizou o **Antigravity CLI (`agy`)**, acompanhando a evolução contínua da própria ferramenta durante o experimento (`v1.5.14` em 21/11, `v1.5.15` em 23/11, `v1.5.21` em 01/12 e `v1.5.22` em 02/12). Diferentemente da abordagem monomodelo de Lorenzo, Nícolas operou com **três modelos distintos**, refletindo tanto limites de cota quanto adequação ao perfil de cada semana (`diario_grupo.md`, Log de Gastos):

1. **Gemini 4 Hydrogen (`Xhigh` / `XHigh`):** atuou como espinha dorsal na Semana 1 (Etapa 1: levantamento comparativo de tecnologias e modelagem de concorrência/privacidade, consumindo `92,3k tokens` em `38min`) e em toda a Semana 2 (Etapas 2 a 5: autenticação, inscrições concorrentes, geração de PDF e *deploy* na Vercel, somando `546,4k tokens`).
2. **Claude Opus 5.5 (`High`):** empregado na Etapa 2 (23/11/2026) especificamente para a geração estrutural pesada do esqueleto do projeto, entidades ricas de domínio e *schema* inicial no PostgreSQL, até atingir o limite da cota disponível do plano, momento em que a sessão prosseguiu com o Gemini 4 Hydrogen.
3. **Gemini 4 Carbon (`Medium`):** adotado integralmente na Semana 3 (Etapas 6, 7 e 8, em 01 e 02/12/2026, totalizando `476k tokens` ao longo de `1h15min`), quando o foco deixou de ser a criação massiva de arquivos novos e passou a exigir leitura cirúrgica do código legado ("arqueologia do código"), pagamento de dívida técnica, adição incremental de regras e testes de carga/auditoria.

Ao final das três semanas, Nícolas contabilizou **1.114,7 mil tokens** consumidos sem incorrer em nenhum centavo além da franquia disponível (**R$ 0,00 / US$ 0,00 extras**), comprovando a viabilidade econômica de construir, publicar e manter um sistema web transacional completo dentro de cotas estudantis/padrão de ferramentas CLI modernas.

---

## 3. Plataformas, Arquiteturas e Stacks Tecnológicas

Embora ambos os integrantes tenham escolhido **TypeScript** sobre **Node.js 22** como linguagem base, **Vitest** como executor de testes e **Vercel** como plataforma de hospedagem em nuvem, todas as demais decisões arquiteturais divergiram substancialmente. Cada agente recomendou — e cada estudante aprovou — uma pilha coerente com prioridades distintas: **simplicidade operacional integrada** no caso de Lorenzo versus **controle explícito de camadas, concorrência SQL e privacidade criptográfica** no caso de Nícolas. A Tabela 2 apresenta o comparativo completo das duas arquiteturas.

**Tabela 2. Comparação camada a camada das plataformas e stacks tecnológicas.**

| Camada / Componente | Arquitetura de Lorenzo (Branch `lorenzo`) | Arquitetura de Nícolas (Branch `nicolas`) |
| :--- | :--- | :--- |
| **Padrão Arquitetural** | Monólito *full-stack* unificado (Next.js App Router: *Server Components* + *Server Actions* + *Route Handlers*) | Arquitetura em camadas (`domain`, `repositories`, `security`, `services`, `http`) com API REST desacoplada |
| **Framework Backend / Web** | **Next.js + React** (`engines.node >= 22.13.0`) | **Express 5 (`^5.3.0`)** sobre Node.js `v22.22.1` (`createApp` separado de `listen`) |
| **Frontend (Interface)** | Componentes React (SSR/CSR) estilizados com **Tailwind CSS** | Páginas estáticas em **HTML5, CSS3 e JavaScript Vanilla** (`public/index.html`, `coordenacao.html`, `app.js`, `coordenacao.js`) |
| **Banco de Dados** | **SQLite / libSQL** local (instâncias temporárias em testes) e **Turso** (libSQL gerenciado na nuvem) em produção | **PostgreSQL** gerenciado na **Neon** (com branch isolada `teste` para integração e instância principal para produção) |
| **Camada de Persistência** | **Drizzle ORM** + `drizzle-kit` para migrações versionadas | **SQL puro parametrizado** via driver **`pg` (`^8.23.1`)** com `pg.Pool` (`max = 5`) e executor próprio de migrações idempotentes |
| **Validação de Entrada** | Esquemas declarativos com **Zod** (cliente + servidor) e constraints SQLite | Objetos de valor no domínio (`Cpf.ts`, `Email.ts`), validadores HTTP dedicados e `CHECK` constraints no PostgreSQL |
| **Autenticação e Sessão** | Apenas administrativa (`ADMIN_PASSWORD`), cookie criptografado *stateless* via **`iron-session`** (`admin_session`, TTL ~8h) + proteção dupla (`proxy.ts` e servidor) | Dois papéis (`participante` e `coordenacao`), senha com **`scrypt` + salt**, CPF minimizado com **`HMAC-SHA256` + *pepper***, token de e-mail SHA-256 e cookie *stateless* assinado `sa_sessao` (`node:crypto`) |
| **Motor de PDF e Fontes** | **`pdf-lib`** em memória (A4 paisagem, fonte padrão Helvetica com codificação WinAnsi) | **`PDFKit`** em memória (`Buffer`, A4 paisagem) com fontes TrueType **`Liberation` (SIL OFL)** empacotadas em `assets/fonts/` |
| **Topologia de Deploy** | **Vercel** alimentada por clone privado sincronizado via workflow de **GitHub Actions** (`lorenzo` → `main`) | **Vercel *Serverless*** (`api/index.ts` + `vercel.json` servindo `public/` via CDN e empacotando fontes com `includeFiles`) direto da branch `nicolas` |

### 3.1. A Escolha pelo Monólito Next.js + Turso (Lorenzo)

Na Etapa 1 do registro de Lorenzo, a justificativa para adotar um monólito *full-stack* em **Next.js** foi explicitamente conectada à pergunta do Cenário 8: concentrar frontend, backend, autenticação, regras de negócio e emissão de certificados em uma única aplicação eliminaria a necessidade de manter uma API REST separada, reduziria o número de peças de infraestrutura e diminuiria o volume de componentes que o agente precisaria coordenar — facilitando, em tese, a compreensão na Semana 3.

A combinação de **SQLite/libSQL** com **Turso** e **Drizzle ORM** mostrou-se particularmente vantajosa para a estratégia de testes adotada por Lorenzo: durante quase todo o ciclo de construção (RF01 a RF11), o agente pôde criar bancos SQLite temporários locais para executar testes unitários, *smoke tests* ponta a ponta e checagens de integridade (`PRAGMA integrity_check` e `PRAGMA foreign_key_check`) com isolamento total, sem tocar nos dados remotos de produção nem depender de latência de rede a cada bateria de validação.

### 3.2. A Escolha por Express 5 + SQL Puro + Neon PostgreSQL (Nícolas)

Nícolas seguiu a filosofia oposta no tocante a abstrações de terceiros. Em seu registro prévio da Etapa 2 (`registro_nicolas.md`), anotou expressamente o receio de que *"o agente introduzisse complexidade desnecessária (ORM, camadas demais, bibliotecas que não conheço) e eu aceitasse por pressa"*, manifestando preferência explícita por **`pg` + SQL puro** para compreender exatamente quais consultas e bloqueios rodavam no banco. O resultado foi um `package.json` de produção minimalista contendo inicialmente apenas `express` e `pg` (acrescido depois apenas de `pdfkit`), recorrendo ao módulo nativo `node:crypto` do Node.js 22 para toda a camada de segurança (`HMAC-SHA256`, `scrypt` e tokens aleatórios).

Essa decisão esteve diretamente atrelada às metas não funcionais estipuladas por Nícolas já na Etapa 1: suportar **30 solicitações simultâneas** sem *overbooking* de vagas, *deadlocks* ou erros `5xx` — resolvida via transações explícitas com `SELECT ... FOR UPDATE` no **PostgreSQL da Neon** — e assegurar **minimização radical de dados sensíveis** inspirada na LGPD. Como o CPF servia apenas como credencial única de login e não deveria constar no certificado, o sistema jamais persistiu o CPF em texto claro ou criptografia reversível, armazenando unicamente `cpf_hash` calculado via `HMAC-SHA256` com segredo de servidor (`CPF_PEPPER`).

---

## 4. Comparação Metodológica e de Modelagem de Domínio

Mais do que diferentes bibliotecas, os registros revelam **duas maneiras distintas de organizar o pensamento de engenharia** ao trabalhar com agentes de IA e de traduzir um requisito humano ambíguo em regras formais de software.

### 4.1. Decomposição Funcional (MoSCoW/RF) vs. Sprints Empíricos (ANTES/DEPOIS)

**Lorenzo** adotou um fluxo clássico de **Engenharia de Requisitos Incremental**. Logo na Etapa 1, o agente derivou 15 Requisitos Funcionais e os classificou segundo a técnica MoSCoW: 11 obrigatórios (*Must*: RF01 a RF11), 2 desejáveis (*Should*: RF12 contadores e RF13 busca de participantes) e 2 explicitamente fora do escopo (*Out*: **RF14 corrigir nome de participante** e **RF15 excluir ou arquivar evento**). A partir daí, cada interação com o OpenCode teve um contorno cirúrgico de escopo: na implementação do RF01 (criação/edição de eventos), os botões de publicar/despublicar ficaram estritamente retidos para o RF02; no RF04 (inscrição pública), foi criada a migração `0001` tornando `codigo_certificado` anulável (`NULL`) exclusivamente para não antecipar a lógica do RF06; e no RF08 (listagem administrativa de inscritos), o painel foi mantido 100% *read-only*, postergando a mutação de presença para o RF09. Essa disciplina evitou que o agente alterasse subsistemas inteiros de uma só vez, fazendo a suíte crescer de forma monotônica e previsível: `20 → 27 → 40 → 41 → 59 → 70 → 78 → 103 → 111 → 121 → 138 → 152 → 173 → 193` testes aprovados.

**Nícolas**, por sua vez, estruturou seu trabalho como um **protocolo experimental de observação em primeira pessoa**, seguindo rigorosamente a "regra de ouro" do Cenário 8: antes de iniciar cada uma das 8 etapas, redigia e fazia *commit* no Git da seção **`ANTES da etapa`** (contendo estimativa de tempo, o que delegaria ao agente, o que faria manualmente sem delegar e onde previa problemas) e só ao concluir registrava a seção **`DEPOIS da etapa`**. Na Semana 2 (23 a 25/11/2026), construiu e publicou o MVP completo em quatro fatias verticais (Etapas 2 a 5), encerrando pontualmente no prazo com a tag Git `fim-semana-2` (`444ba21`). Isso lhe permitiu reservar toda a **Semana 3 (01 e 02/12/2026, Etapas 6 a 8)** para vivenciar o pós-entrega: inspecionar manualmente o código legado, pagar dívidas técnicas contraídas na pressa do *deploy* e implementar mudanças realistas de requisitos.

Um contraste particularmente curioso aparece no cruzamento entre os escopos dos dois estudantes: os dois itens que a modelagem inicial de Lorenzo descartou como *Out of Scope* (**RF14 — corrigir nome de participante** e **RF15 — excluir evento**) foram exatamente implementados por Nícolas! A exclusão segura de atividades sem inscrições ativas (`DELETE /api/coordenacao/atividades/:id`) entrou já na Etapa 3 por solicitação direta de Nícolas ao agente, enquanto a correção de nome pelo próprio participante (`PATCH /api/auth/me`) e pela coordenação (`PATCH /api/coordenacao/usuarios/:id/nome`), preservando presenças confirmadas e atualizando instantaneamente os PDFs, protagonizou o cenário central de manutenção da Semana 3 (Etapa 7).

### 4.2. Como Cada Estudante Preencheu os "Silêncios" da Coordenação

O pedido original (*"Queria inscrição, presença e certificado num lugar só"*) silenciava sobre quase todas as regras críticas de negócio. A Tabela 3 mostra como cada participante (em conjunto com seu agente) preencheu essas lacunas de maneira divergente, porém internamente consistente.

**Tabela 3. Resolução comparativa das ambiguidades de domínio não especificadas no pedido original.**

| Questão Implícita de Domínio | Solução de Lorenzo | Solução de Nícolas |
| :--- | :--- | :--- |
| **O participante precisa criar conta e senha?** | **Não.** Inscrição pública aberta informando apenas nome, e-mail e instituição opcional (`/eventos/[id]`). | **Sim.** Cadastro com nome, e-mail, CPF e senha, exigindo verificação prévia de e-mail (*sandbox*) antes de se inscrever. |
| **Como evitar inscrições duplicadas?** | Normalização `trim().toLowerCase()` + índice único `(evento_id, lower(email))` com tratamento de corrida na inserção (RF05). | Índice único parcial `WHERE status = 'ativa'` por `(usuario_id, atividade_id)`, permitindo reinscrição caso a anterior tenha sido cancelada. |
| **Estrutura temporal e limite de vagas** | Eventos independentes com controle editorial (`publicado: boolean`), sem teto numérico de vagas nem checagem de conflito de horário. | Múltiplas palestras/atividades com `vagas` limitadas e janela `[inicio, fim)`, bloqueando *overbooking* e choque de horário na transação. |
| **Cancelamento e reversão de presença** | Sem cancelamento pelo inscrito; o admin pode marcar e remover presença (`presente` + timestamp UTC `presente_em`), bloqueando/restaurando o PDF dinamicamente. | Participante pode cancelar inscrição para devolver vaga, mas é **proibido cancelar se `presente = true`**; coordenação marca/desmarca presença por atividade. |
| **Quem emite e como se valida o certificado?** | Admin baixa o PDF (`RF10`) e qualquer pessoa valida autenticidade/consulta publicamente pelo código `CERT-<32 hex>` de 128 bits (`RF11`). | Próprio participante autenticado baixa seu PDF individual ou **certificado consolidado** (soma de horas), com proteção anti-IDOR (`404` para terceiros, `403` sem presença). |

---

## 5. Previsão vs. Realidade, Infraestrutura e Manutenção

A análise cruzada dos diários evidencia descobertas fundamentais sobre onde os agentes de programação realmente economizam tempo, onde falham silenciosamente e o que acontece quando o desenvolvedor precisa assumir o controle manual.

### 5.1. Velocidade de Codificação Local vs. Atrito na Fronteira de Deploy

Os dados cronometrados por Nícolas na Semana 2 (`registro_nicolas.md`, Passo 2.5) ilustram com precisão matemática um fenômeno central da programação agêntica, detalhado na Tabela 4.

**Tabela 4. Previsão vs. tempo real nas etapas de Nícolas (Semanas 1, 2 e 3).**

| Fase / Etapa | Previsão (`ANTES`) | Tempo Real (`DEPOIS`) | Saldo | Tokens na Etapa |
| :--- | :---: | :---: | :---: | :---: |
| **Sem. 1 — Etapa 1:** Arquitetura, fluxo e critérios | 45min–1h00 | **38min** | -7min a -22min | 92,3k |
| **Sem. 2 — Etapa 2:** Esqueleto, domínio e Neon SQL | 1h30min | **58min** | -32min | 113,4k + limite Opus 5.5 |
| **Sem. 2 — Etapa 3:** Auth, inscrição atômica e painel | 2h00min | **44min** | -1h16min | 176,0k |
| **Sem. 2 — Etapa 4:** Geração de certificado em PDF | 1h30min | **18min** | -1h12min | 159,0k |
| **Sem. 2 — Etapa 5:** Deploy Vercel e teste E2E real | 1h30min | **2h49min** | **+1h19min** | 98,0k |
| *Subtotal do Sprint da Semana 2 (Etapas 2 a 5)* | *6h30min* | ***4h49min*** | *-1h41min* | *546,4k + Opus 5.5* |
| **Sem. 3 — Etapa 6:** Dívida técnica do CPF + gerador UI | 1h00min | **27min** | -33min | 152,0k |
| **Sem. 3 — Etapa 7:** Edição de nome + PDF consolidado | 1h00min | **38min** | -22min | 259,0k |
| **Sem. 3 — Etapa 8:** Carga HTTP (30 reqs) + auditoria | 30min | **10min** | -20min | 65,0k |
| **Total Geral Acumulado (Etapas 1 a 8)** | **9h45min–10h00** | **6h42min** | **~ -3h03min** | **1.114,7k + Opus 5.5** |

Enquanto todas as etapas de codificação local na Semana 2 terminaram drasticamente abaixo do estimado — com destaque para a geração de PDF na Etapa 4, concluída em apenas **18 minutos** frente a `1h30min` previstos —, a **Etapa 5 (Deploy na Vercel e teste ponta a ponta)** consumiu **2h49min**, quase o dobro do previsto (`+1h19min`), respondendo sozinha por **58,5% de todo o tempo da Semana 2**. Isso ocorreu porque o ambiente local unificado (`app.listen()` servindo estáticos e lendo fontes do disco em `NODE_ENV=development`) mascarava quatro incompatibilidades com a nuvem *serverless*: (1) ausência de *entrypoint* `api/index.ts`, `vercel.json`, `outputDirectory: "public"`, `includeFiles: "assets/fonts/**"` e `trust proxy`; (2) bloqueio automático do link *sandbox* de verificação de e-mail em `NODE_ENV=production`, exigindo criar a variável *fail-closed* `EXPOR_SANDBOX_VERIFICACAO=true` para validar os 5 cadastros fictícios; (3) um bug assíncrono no navegador na tela da coordenação; e (4) o atrito manual de digitar CPFs matematicamente válidos nos testes em produção.

Notavelmente, **Lorenzo enfrentou exatamente a mesma classe de atrito operacional na fronteira entre repositório, nuvem e banco remoto**, ainda que com outra stack:
- **Configuração inicial na Vercel (24/11/2026):** o primeiro *deploy* retornava erros HTTP `404` porque as opções de *Framework Preset* (Next.js) e *Root Directory* (`app/`) não haviam sido persistidas corretamente no painel da Vercel, exigindo diagnóstico e reconfiguração manual;
- **Divergência de repositórios e permissões de CI/CD (24–25/11/2026):** a Vercel fora conectada a um clone privado na conta pessoal de Lorenzo (branch `main`), cujo histórico divergia da branch `lorenzo` do repositório do grupo. O *push* direto foi recusado por *non-fast-forward*, exigindo inspeção manual de hashes, `git push --force-with-lease`, *redeploy* manual na Vercel (que inicialmente insistia em compilar o commit antigo) e construção de um workflow de **GitHub Actions** para espelhamento automático. Na primeira execução, a própria automação gerada falhou porque o token pessoal (`VERCEL_CLONE_TOKEN`) não possuía o escopo `Workflows: Read and write`, demandando leitura humana dos logs de erro e ajuste manual de credenciais no GitHub;
- **Migração de banco remoto em produção (Fase 2 final):** antes de aplicar a migração pendente `0001_omniscient_mysterio.sql` no banco **Turso**, foi necessário extrair um backup lógico completo, restaurá-lo em instância SQLite temporária submetida a 25 verificações de integridade e, após os 25 *smoke tests* funcionais em produção, higienizar os dados sintéticos (analisando inclusive por que o avanço residual da tabela interna `sqlite_sequence` para 7 eventos e 3 inscrições era comportamento normal de `AUTOINCREMENT`, e não corrupção de dados).

Como sintetizou o próprio registro de Lorenzo, *"a geração de um workflow funcional não garante, por si só, que a integração esteja operacional"*. Da mesma forma, na Semana 3 (Etapa 6), o único bloqueio técnico de Nícolas não veio do código TypeScript, mas da expiração/desatualização da credencial `TEST_DATABASE_URL` da branch `teste` no painel da Neon após uma semana sem uso. Em ambos os participantes, **credenciais, permissões, topologia de branches, variáveis de ambiente e estado de bancos em produção provaram ser território intransferivelmente humano**.

### 5.2. Cobertura de Testes Automatizados vs. Bugs Invisíveis

Ambos os projetos atingiram patamares expressivos de verificação automatizada raramente vistos em projetos estudantis de uma semana:
- **Lorenzo** encerrou com **193 testes automatizados aprovados em 22 arquivos** (`npm test`), além de `typecheck`, `lint`, `build`, um *harness* em Python (`validar_mvp.py`) que executou **190 verificações integradas** ponta a ponta localmente (cobrindo inclusive revogação e restauração de presença sobre a consulta pública de certificados), **25 checagens de restauração de backup** e **25 testes funcionais em produção** (`SMOKE_PROD_20261203_173021`).
- **Nícolas** encerrou com **113 testes automatizados em 16 arquivos** (evoluindo de 74 na Etapa 2 para 94 no fim da Semana 2 e 113 na Semana 3), somando testes unitários de domínio/criptografia, rotas HTTP, **auditoria de segurança/*sandbox*** (`auditoriaSandbox.test.ts`) e um **teste de carga HTTP real contra o PostgreSQL da Neon** (`cargaHttp.test.ts` com `poolMax = 5`): **30 `POST /api/inscricoes` simultâneos disputando 10 vagas** finalizaram em **`1.200ms`** (`p50 = 733ms`, `p95 = 1.126ms`) com exatas `10` respostas `201 Created`, `20` respostas `409 Conflict`, zero *overbooking* e zero erros `5xx`; já **30 downloads simultâneos de certificados em PDF** finalizaram em **`4.890ms`** (`30/30` `200 OK`), comprovando empiricamente que renderizar PDFs com fontes `.ttf` em memória consome cerca de **4 vezes mais tempo** que transações SQL com bloqueio `FOR UPDATE`.

Contudo, o experimento de Nícolas revelou uma armadilha crucial sobre confiar cegamente em suítes verdes: na Etapa 5 (commit `211aff2`), com 94 testes passando localmente, o login da coordenação quebrava no navegador real em produção! A causa era `ev.currentTarget.reset()` invocado *após* `await api(...)` em `coordenacao.js`. Como no DOM dos navegadores `ev.currentTarget` torna-se `null` após a retomada assíncrona do evento, um `TypeError` interrompia a tela logo depois de o cookie já ter sido gravado. Os testes da Etapa 3 jamais capturaram a falha porque o `supertest` exercita diretamente as rotas HTTP do Express no Node.js, sem executar eventos de DOM de um navegador real (e em `app.js` o agente havia usado `formLogin.reset()`, evitando o erro na aba do participante).

### 5.3. Dívidas Técnicas, *Trade-offs* de Segurança e "Arqueologia do Código"

A vivência com os sistemas construídos trouxe à tona três contrastes técnicos profundos entre os dois trabalhos:

1. **Dívida técnica deliberada e causa raiz (CPF fictício vs. vulnerabilidades dev):** Durante o aperto da Etapa 5 (commit `ff7d705`), para conseguir cadastrar rapidamente 5 participantes fictícios em produção sem calcular dígitos verificadores manualmente, Nícolas aceitou comentar a validação de módulo 11 e de sequências repetidas (`00000000000`) em `Cpf.ehValido`. Só ao praticar a "arqueologia do código" na Semana 3 (Etapa 6) percebeu que havia atacado o sintoma errado: tanto `Cpf.calcularDigito` quanto o utilitário `cpfFicticio` já existiam prontos desde a Etapa 2, e bastaram **27 minutos** para restaurar o rigor matemático do domínio e adicionar um botão *"Gerar fictício"* de um clique no formulário de cadastro (além de remover um *cast* `{ digitos: ... } as never` deixado pelo agente em `fluxo.test.ts`). De modo análogo, Lorenzo exercitou julgamento explícito de dívida técnica ao rodar `npm audit`: confirmou zero vulnerabilidades em produção (`--omit=dev`) e optou conscientemente por não atualizar às pressas 5 vulnerabilidades restritas a ferramentas de desenvolvimento (`cross-spawn`, `esbuild` e `drizzle-kit`) para não quebrar compatibilidade de *build* às vésperas da validação final.
2. **Efeitos colaterais opostos das sessões *stateless*:** Ambos escolheram cookies *stateless* compatíveis com *serverless*, mas esbarraram em faces opostas dessa escolha. Lorenzo detectou nos testes de produção da Etapa 6 (RF07) uma limitação de segurança do `iron-session`: como não há estado no servidor, `sessao.destroy()` instrui o navegador a apagar o cookie (`Max-Age=0`), porém **qualquer cópia do cookie capturada antes do logout continua concedendo acesso HTTP 200 a `/admin` até vencer o TTL de 8 horas** — limitação avaliada e formalmente aceita para o escopo do MVP. Já Nícolas descobriu na Semana 3 (Etapa 7) um benefício arquitetural inesperado do cookie minimalista `sa_sessao` (`{ sub, papel, exp }`): por não embutir o nome do participante no token assinado, corrigir `usuarios.nome` no banco refletiu instantaneamente na interface e nos certificados emitidos sem obrigar o usuário a refazer login.
3. **Tipografia e layout de PDF (`pdf-lib` vs. `PDFKit`):** Lorenzo gerou certificados com `pdf-lib` e fonte padrão Helvetica (codificação WinAnsi), validando acentos comuns do português via `pdftotext`, mas documentou que glifos fora de WinAnsi viram `?` e nomes extensos aproximam-se da margem inferior. Nícolas evitou o limite de codificação empacotando fontes TrueType `Liberation` no `PDFKit`, mas descobriu na Etapa 7 que o layout criado em 18 minutos na Semana 2 trazia o rodapé de assinatura fixado rigidamente em `altura - 140`, exigindo limitar a listagem do certificado consolidado a 5 atividades (com resumo das excedentes e fonte adaptativa) para não invadir a assinatura nem estourar para duas páginas.

Por fim, a descoberta humana mais contundente sobre a hipótese inicial apareceu quando Nícolas tentou cumprir o Passo 3.2 na Etapa 7 — **editar manualmente o código sem assistência do agente** para implementar a alteração de nome em `Usuario.ts` e `UsuarioRepository.ts`. Embora houvesse aprovado aquele código na Semana 2 com 74 testes verdes, travou de imediato nas convenções internas geradas pelo agente (`private constructor` exigindo reconstrução imutável via `Usuario.restaurar`, somado ao mapeamento genérico `LinhaUsuario` com `RETURNING ${COLUNAS_USUARIO}`). Esse episódio confirmou integralmente a hipótese de partida do grupo: **aceitar código funcional com suíte de testes verde não equivale a possuir modelo mental imediato de suas abstrações internas**. Enquanto Nícolas sentiu esse atrito ao tentar codificar manualmente sobre abstrações geradas, Lorenzo manteve fluidez operacional tratando o agente consistentemente como implementador supervisionado de fatias pequenas, reservando para si a governança de escopo, a auditoria de segurança/banco e a orquestração de infraestrutura.

---

## 6. Síntese Comparativa, Limitações e Considerações Finais

### 6.1. O Que a Comparação Ensina: Delegar, Supervisionar e Não Delegar

Respondendo diretamente à pergunta do Cenário 8, a experiência conjunta de Lorenzo e Nícolas demonstra que **sim, é plenamente viável conceber, testar e publicar em uma semana um sistema web completo para uma Semana Acadêmica com agentes de programação — e a custo extra zero**, mas a semana seguinte cobra o preço exato daquilo que foi aceito sem inspeção ou simplificado sob pressão de *deploy*. Cruzando os dois registros, emergem três diretrizes práticas ("o mapa") para estudantes e engenheiros:

- **O que vale delegar novamente aos agentes:** comparação inicial de pilhas tecnológicas; *scaffolding* de projetos e migrações SQL; implementação de CRUDs, validações de formulário, consultas parametrizadas e geração programática de PDFs em memória; escrita massiva de testes unitários, de integração e *scripts* de carga/fumaça; e diagnóstico rápido de erros de compilação ou compatibilidade ESM.
- **O que exige revisão humana linha a linha (nunca aceitar no escuro):** regras de negócio implícitas não ditas pelo cliente (política de duplicidade, cancelamento pós-presença, revogação de certificado); ordem de bloqueios transacionais (`FOR UPDATE`) e limites de *pool* em ambiente *serverless*; semântica real de segurança (não revogação de cookies *stateless*, proteção anti-IDOR, modo *fail-closed* de recursos de *sandbox*); e abstrações de domínio excessivamente rígidas que dificultarão futuras edições manuais.
- **O que permanece intransferivelmente humano:** gestão de segredos e variáveis de ambiente reais (`.env`, `SESSION_SECRET`, `CPF_PEPPER`, tokens de CI/CD); configuração de provedores externos (painéis da Vercel, Turso, Neon e permissões de GitHub Actions); procedimentos de backup lógico antes de migrar bancos em produção; e testes exploratórios reais no navegador, capazes de capturar falhas de eventos de DOM que testes de API (`supertest`) não enxergam.

### 6.2. Limitações da Evidência (Ameaças à Validade)

Em conformidade com o rigor metodológico exigido pela disciplina, cumpre explicitar o que os dados coletados **não sustentam**:
1. **Amostra reduzida e confundimento entre variáveis (*n* = 2):** como cada estudante escolheu simultaneamente um *harness*, modelo(s) e stack tecnológica diferentes, não é possível isolar estatisticamente quanto das diferenças observadas decorre do modelo (DeepSeek V4.1 Flash max vs. família Gemini 4 / Claude Opus 5.5), do *harness* (OpenCode vs. Antigravity CLI), da stack (Next.js/Turso vs. Express/Neon) ou do estilo individual de cada aluno.
2. **Assimetria na granularidade de telemetria:** enquanto o diário de Nícolas cronometrou previsões e tempos reais em todas as 8 etapas e contabilizou 100% dos tokens (`1.114,7k`), o registro de Lorenzo detalhou métricas de tempo/tokens nas etapas iniciais e priorizou relatórios técnicos de verificação nas etapas finais (RF01–RF11 e produção), impedindo uma comparação direta de horas totais trabalhadas entre os dois participantes.
3. **Ausência de validação com usuários reais:** todas as validações em produção (os 5 participantes fictícios e 30 requisições simultâneas em Nícolas; os 25 *smoke tests* sintéticos em Lorenzo) utilizaram dados sintéticos operados pelos próprios desenvolvedores, sem submeter as interfaces à coordenação ou a estudantes reais durante uma Semana Acadêmica efetiva.
4. **Dependência temporal do ferramental:** os resultados refletem o estado específico dos agentes e modelos disponíveis entre novembro e dezembro de 2026.

### 6.3. Declaração sobre Uso de Inteligência Artificial na Escrita deste Artigo

Em atendimento aos critérios de transparência da disciplina, declara-se que este artigo foi estruturado e redigido com o auxílio do agente **Antigravity CLI** utilizando o modelo **Gemini 4 Carbon (Medium)**. O modelo foi instruído a ler integralmente os documentos primários versionados no repositório do grupo (`proposta.md`, `registro/diario_grupo.md`, `registro/registro_lorenzo.md`, `registro/registro_nicolas.md`, `enunciado.pdf` e `cenarios.pdf`), extrair exclusivamente fatos, datas, commits e métricas neles documentados — sem inventar dados de memória — e organizá-los em formato acadêmico comparativo de até dez páginas sob orientação e revisão direta do usuário.

---

## Referências

BERNARDI, Élder F. F. **Trabalho Final — Disciplina de Programação Agêntica: Prelúdio, Enunciado e Cenários para Inspirar**. Passo Fundo: Instituto Federal Sul-rio-grandense (IFSul), Campus Passo Fundo, Curso de Ciência da Computação, 2026. Documentos `enunciado.pdf` e `cenarios.pdf` do repositório do projeto.

DRIZZLE TEAM. **Drizzle ORM Documentation — SQLite & Turso (libSQL)**. 2026. Disponível em: https://orm.drizzle.team/. Acesso em: nov. 2026.

EXPRESSJS. **Express 5.x API Reference**. OpenJS Foundation, 2026. Disponível em: https://expressjs.com/. Acesso em: nov. 2026.

NEON. **Neon Serverless Postgres Documentation — Connection Pooling and Branching**. 2026. Disponível em: https://neon.tech/docs. Acesso em: nov. 2026.

SCHAUENBERG, Lorenzo Costa; SCOPEL, Nícolas Pelizari. **Repositório do Trabalho Final — Cenário 8 (*Será que dá mesmo em uma semana?*)**: `proposta.md`, `registro/diario_grupo.md`, `registro/registro_lorenzo.md` e `registro/registro_nicolas.md`. Passo Fundo: IFSul, nov.–dez. 2026.

VERCEL INC. **Next.js App Router & Vercel Serverless Functions Documentation**. 2026. Disponível em: https://vercel.com/docs. Acesso em: nov. 2026.
