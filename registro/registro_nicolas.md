# Registro Individual — Nícolas Pelizari Scopel

> **Regra de ouro:** Sempre faça o commit da seção **ANTES da etapa** antes de começar a implementar ou rodar o agente. A data do commit comprova que a previsão veio antes do resultado.

---

## Modelo para Novas Etapas (copie e cole abaixo)

```markdown
## Etapa [N] — [Nome da etapa]
**Data:** AAAA-MM-DD  
**Hora inicial:** HH:MM (-03:00)  
**Hora final:** HH:MM (-03:00)  
**Harness / Modelo / Versão:** [ex.: Antigravity CLI / Modelo Z]

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** [ex.: 1h30min]
- **O que vou delegar ao agente:** [...]
- **O que NÃO vou delegar:** [...]
- **Onde acho que vai dar problema:** [...]

### DEPOIS da etapa
- **Hora de encerramento da etapa:** HH:MM (-03:00)
- **Tempo real gasto:** [...]
- **Gasto com modelo:** [ex.: Xk tokens — R$ 0,00 / US$ 0,00 extras]
- **O que o agente fez e eu aceitei direto:** [...]
- **O que eu tive de refazer ou corrigir:** [...]
- **Onde travei / o que precisei aprender:** [...]
- **O que surpreendeu:** [...]
- **O que só entendi depois (preencher na Semana 3, se aplicável):** [...]
```

---

## Semana 1 — Setup inicial
- **2026-11-21:** Criação do repositório Git e estrutura inicial de registro antes de qualquer código.

---

## Etapa 1 — Estruturação das ideias e seleção de ferramentas
**Data:** 2026-11-21  
**Hora inicial:** 15:42 (-03:00)  
**Hora final:** 16:20 (-03:00)  
**Harness / Modelo / Versão:** Antigravity CLI (`agy` v1.5.14) / Gemini 4 Hydrogen (Xhigh)

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 45min a 1h (estimativa para estruturar os critérios de carga/privacidade e decidir stack, banco, geração de PDF, deploy e ferramentas de teste em diálogo)
- **O que vou delegar ao agente:** Levantamento comparativo (prós e contras) de stacks, bancos de dados, bibliotecas de PDF, plataformas de deploy e ferramentas de teste de carga adequadas ao cenário de 1 semana com foco em confiabilidade sob solicitação intensa e privacidade de dados; redação e atualização deste registro individual.
- **O que NÃO vou delegar:** A escolha final das ferramentas do projeto, a definição do que conta como "nível desejado" de confiabilidade/privacidade, nem alterações em `proposta.md` ou `registro/diario_grupo.md` (que ficam para revisão/decisão manual).
- **Onde acho que vai dar problema:** Equilibrar simplicidade para entregar em 1 semana (e manter na Semana 3) com requisitos de alta concorrência (locks de banco, geração pesada de PDF) e privacidade (controle de acesso, proteção contra IDOR e vazamento de dados); possíveis limitações do ambiente local (sem Docker ou `pip` pré-instalado) e limites de planos gratuitos de hospedagem.

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 16:20 (-03:00) *(commit `a7f3213` em 16:25:20)*
- **Tempo real gasto:** 38min (15:42 às 16:20 — diálogo de estruturação, seleção de ferramentas e fechamento do fluxo e critérios)
- **Gasto com modelo:** 92.3k tokens — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **Ferramentas e critérios escolhidos na etapa:**
  - **Stack Web:** Node.js + TypeScript + **Express** (ambiente local verificado: `node v22.22.1`, `npm 9.2.0`)
  - **Banco de Dados:** PostgreSQL gerenciado na **Neon**
  - **Geração de PDF:** `PDFKit` (opção 1 — geração programática leve em memória/`Buffer`, sem Chromium, embutindo fonte `.ttf` para acentuação)
  - **Deploy / Hospedagem:** Vercel (*serverless*)
  - **Fluxo definido pelo usuário:** participante cria conta com CPF, nome, e-mail e senha (dados 100% fictícios nos testes) e precisa verificar o e-mail (via **Opção A**: token criptográfico real no backend com hash SHA-256/expiração/uso único + adaptador de envio em modo *sandbox* controlado para dados fictícios, sem caixa pública vazando dados); faz login preferencialmente por CPF + senha; pode se inscrever em múltiplas atividades sem conflito de horário e cancelar inscrições para liberar vaga; coordenação registra presença e certificado em PDF é liberado apenas com presença confirmada (sem exibir CPF no certificado).
  - **Meta de confiabilidade sob carga:** suportar **30 solicitações simultâneas** sem erros `5xx`, locks ou *deadlocks*, com transação atômica no Postgres (bloqueio consistente de usuário + atividade) para impedir *overbooking* de vagas **e** impedir inscrições simultâneas com choque de horário; cancelamento transacional devolvendo a vaga.
  - **Meta de privacidade e proteção de dados:** zero vazamento em rotas públicas, respostas de erro ou logs; como o CPF não é exibido no certificado, armazenar **apenas `cpf_hash` (HMAC-SHA256 com *pepper* em `.env`)** sem guardar CPF recuperável no banco; senha com hash unidirecional (`scrypt`/`argon2` com salt); e-mail com acesso restrito/protegido e token de verificação salvo como hash SHA-256 de uso único e expirável; resposta genérica no login; sessão `HttpOnly`/`Secure`/`SameSite` e checagem de dono + `presente === true` no PDF.
- **O que o agente fez e eu aceitei direto:** Comparativo de prós e contras por camada, refinamento do modelo de dados/concorrência (choque de horário + liberação de vaga no cancelamento + minimização do CPF via HMAC sem armazenamento reversível + verificação de e-mail em modo *sandbox* para dados fictícios) e registro estruturado da Etapa 1 neste arquivo.
- **O que eu tive de refazer ou corrigir:** Conversei com o agente para entender quais seriam as estruturas de ferramentas disponíveis para uso e solicitei opções viáveis dentro do prazo disponível que entregassem o escopo combinado.
- **Onde travei / o que precisei aprender:** Precisei compreender pontos técnicos levantados para atenção: *pooling* de conexões no Neon em ambiente *serverless*, empacotamento de fontes `.ttf` para o `PDFKit` na Vercel, distinção entre hash de senha e criptografia/minimização de CPF, e limites de *rate limit* em funções *serverless*.
- **O que surpreendeu:** A estruturação geral do projeto, os comparativos apresentados e a visão do agente para funcionalidades e cuidados que eu não havia informado inicialmente.
- **O que só entendi depois (preencher na Semana 3, se aplicável):** _Reservado para preenchimento durante as tarefas práticas da Semana 3._

---

## Semana 2 — Sprint de 1 semana (início em 2026-11-23)
- **2026-11-23:** Início da Semana 2. Registro da previsão da Etapa 2 commitado **antes** de rodar o agente e antes de qualquer código em `app/`.
- **Stack herdada da Etapa 1:** Node.js + TypeScript + Express · PostgreSQL (Neon) · PDFKit · Vercel (*serverless*).

---

## Etapa 2 — Esqueleto do projeto e modelagem mínima do banco (Dia 1 / Passo 2.1)
**Data:** 2026-11-23  
**Hora inicial:** 08:24 (-03:00)  
**Hora final:** 09:22 (-03:00)  
**Harness / Modelo / Versão:** Antigravity CLI (`agy` v1.5.15) / Claude Opus 5.5 (High) + Gemini 4 Hydrogen (Xhigh)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 1h30min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Projeto em `app/` inicializado com Node.js + TypeScript + Express (`package.json`, `tsconfig.json`, scripts `dev`/`build`/`start`);
  2. Rota `GET /health` respondendo localmente;
  3. Conexão com o Postgres (Neon) via variável de ambiente (`DATABASE_URL`) lida de `.env` — com `.env.example` versionado **sem valores reais**;
  4. Script SQL de criação do schema mínimo aplicado no banco (migração inicial);
  5. Nenhum segredo, `.env` ou dado pessoal real no `git status`.
- **Entidades mínimas previstas (a confirmar com o Lorenzo):**
  - `usuarios` — `id`, `nome`, `email` (único), `cpf_hash` (HMAC-SHA256, único), `senha_hash`, `email_verificado`, `papel` (`participante` | `coordenacao`), `criado_em`;
  - `atividades` — `id`, `titulo`, `inicio`, `fim`, `carga_horaria`, `vagas`, `vagas_ocupadas` (ou contagem por inscrição);
  - `inscricoes` — `id`, `usuario_id`, `atividade_id`, `status` (`ativa` | `cancelada`), `presente` (`boolean`, padrão `false`), `criado_em`; restrição de unicidade para inscrição ativa por usuário + atividade;
  - `tokens_verificacao_email` — `id`, `usuario_id`, `token_hash` (SHA-256), `expira_em`, `usado_em`.
- **O que vou delegar ao agente:** Criação do esqueleto do projeto (estrutura de pastas, configuração do TypeScript, Express, scripts npm), módulo de conexão com o Postgres usando *pool*, rota de *healthcheck*, rascunho do SQL de criação das tabelas/constraints a partir das entidades acima, `.env.example` e atualização deste registro.
- **O que NÃO vou delegar:**
  - Criação da conta/projeto no Neon e geração da `DATABASE_URL` e do *pepper* do CPF — feitos por mim, direto no `.env`, **sem colar credenciais no chat do agente**;
  - Decisão final das entidades e da divisão de trabalho com o Lorenzo (decisão do grupo, registrada em `registro/diario_grupo.md`);
  - Revisão linha a linha do SQL (constraints de unicidade, `CHECK` de vagas e de `inicio < fim`, chaves estrangeiras) antes de aplicar no banco;
  - Escolha de adicionar ORM ou frameworks extras — se o agente propuser, preciso aprovar explicitamente (preferência por `pg` + SQL puro para entender o que roda).
- **Onde acho que vai dar problema:**
  - Configuração do TypeScript (ESM vs. CommonJS, `ts-node`/`tsx`) e compatibilidade entre `npm 9` e `node 22`;
  - Conexão com o Neon: SSL obrigatório, string de conexão *pooled* vs. direta e comportamento do *pool* em ambiente *serverless* (Vercel) — risco de funcionar local e falhar no deploy;
  - Estruturar o Express já pensando na Vercel (exportar o `app` separado do `listen`) sem superdimensionar a arquitetura;
  - O agente introduzir complexidade desnecessária (ORM, camadas demais, bibliotecas que não conheço) e eu aceitar por pressa;
  - Definir como contar vagas (coluna `vagas_ocupadas` vs. `COUNT` com *lock*) já impacta a meta de 30 solicitações simultâneas da Etapa 1.

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 09:22 (-03:00) *(commit `cdee506` em 09:24:33)*
- **Tempo real gasto:** 58min (08:24 às 09:22 — diferença de -32min em relação à previsão de 1h30min)
- **Gasto com modelo:** 113.4k tokens + limite da cota do Claude Opus 5.5 (usado na criação geral dos arquivos) — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **Bibliotecas e arquitetura geradas (fatos da sessão):**
  - Produção: apenas `express` (`^5.3.0`) e `pg` (`^8.23.1`), sem ORM; criptografia/hash (`HMAC-SHA256`, `scrypt`, tokens) usando `node:crypto` nativo;
  - Desenvolvimento: `typescript` (`^7.0.2`), `tsx`, `vitest`, `supertest` e `@types/*`;
  - Estrutura em `app/`: separação `domain/` (entidades `Usuario`, `Atividade`, `Inscricao`, `Cpf`, `Email` e erros), `security/`, `config/`, `db/` (pool + executor de migrações) e `http/` (`createApp` desacoplado do `listen` + `/health` e `/health/db`);
  - Schema aplicado (`001_schema_inicial.sql`): tabelas `usuarios`, `atividades` (com `vagas_ocupadas` + `CHECK`), `inscricoes` e `tokens_verificacao_email`, com validação confirmada via `npm run db:migrate` (idempotente) e `npm test` (**74/74 testes passando**, incluindo os 5 testes de integração contra o branch `teste` no Neon).
- **O agente escolheu bibliotecas que eu conheço ou introduziu complexidade desnecessária?** Conhecia algumas, mas grande parte não sabia da existência, como o banco de dados Neon.
- **Tempo para subir o ambiente local:** ~45min, visto que foi necessária a criação e configuração do banco no Neon.
- **O que o agente fez e eu aceitei direto:** Praticamente toda a estruturação inicial foi aceita.
- **O que eu tive de refazer ou corrigir:** Preenchi localmente o `.env` com minhas chaves e verifiquei a estrutura gerada.
- **Onde travei / o que precisei aprender:** O mais complicado foi a integração necessária com o Neon, mas após o agente gerar uma explicação e passo a passo consegui compreender.
- **O que surpreendeu:** A capacidade de criação e estruturação do agente.
- **O que só entendi depois (preencher na Semana 3, se aplicável):** _Reservado para preenchimento durante as tarefas práticas da Semana 3._

---

## Etapa 3 — Inscrição, autenticação e painel de presença (Dia 2 / Passo 2.2)
**Data:** 2026-11-23  
**Hora inicial:** 10:09 (-03:00)  
**Hora final:** 10:53 (-03:00)  
**Harness / Modelo / Versão:** Antigravity CLI / Gemini 4 Hydrogen (Xhigh)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 2h00min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Cadastro de participante (nome, e-mail, CPF, senha com dados 100% fictícios), verificação de e-mail com token SHA-256 em modo *sandbox* controlado (sem rota pública vazando dados nem segredos em logs) e login por CPF + senha com cookie de sessão (`HttpOnly`, `SameSite`, `Secure` em produção);
  2. Listagem de atividades, inscrição transacional atômica no Postgres (bloqueio contra *overbooking* e choque de horário) e cancelamento devolvendo a vaga;
  3. Painel da coordenação (acesso restrito ao papel `coordenacao`) para cadastrar atividades, listar inscritos por atividade e marcar/desmarcar presença (`presente`);
  4. Interface web simples (`app/public/`) cobrindo inscrição e painel da coordenação + testes unitários, HTTP e integração/concorrência.
- **O que vou delegar ao agente:** Implementação do serviço de sessão assinada (HMAC-SHA256), adaptador de e-mail *sandbox*, repositórios SQL em `pg` com transações e *locks*, rotas Express (`/api/auth`, `/api/atividades`, `/api/inscricoes`, `/api/coordenacao`), páginas HTML/JS estáticas e suíte de testes da etapa.
- **O que NÃO vou delegar:** Definição dos valores reais no `.env` (`SESSION_SECRET`, credenciais do Neon), revisão das transações SQL e da ordem dos *locks* (`FOR UPDATE`) contra *deadlock*/condição de corrida, auditoria da política de privacidade (nenhum CPF, senha, e-mail ou token em logs/rotas públicas) e definição da divisão de tarefas com o Lorenzo no `diario_grupo.md`.
- **Onde acho que vai dar problema:**
  - Garantir ordem consistente de *locks* no Postgres entre inscrição simultânea e cancelamento para atingir a meta de 30 solicitações simultâneas sem *deadlocks* ou `5xx`;
  - Manter sessão *stateless* compatível com a Vercel (*serverless*) sem deixar de validar `email_verificado` em tempo real antes de permitir inscrições;
  - Expor a verificação de e-mail em *sandbox* de forma testável localmente na interface sem criar vazamento público de e-mails/tokens nem expor links em produção;
  - Configurar o cookie (`Secure` apenas em produção/HTTPS) para funcionar tanto localmente via HTTP (`localhost`) quanto em produção;
  - Proteger rotas contra *IDOR* no cancelamento e no acesso ao painel da coordenação.

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 10:53 (-03:00) *(commit `bf4fb5b` em 10:51:57; registro `340d8cc` em 11:02:32)*
- **Tempo real gasto:** 44min (10:09 às 10:53 — diferença de -1h16min em relação à previsão de 2h00min)
- **Gasto com modelo:** 176k tokens — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **Decisões implícitas que o pedido original não especificava (e o que assumimos no código):**
  1. **Presença por atividade:** a presença é registrada individualmente em cada atividade (`inscricoes.presente`), e não uma única presença para toda a semana acadêmica;
  2. **Inscrição duplicada vs. reinscrição após cancelamento:** bloqueada mais de uma inscrição ativa na mesma atividade, mas permitida reinscrição caso a anterior tenha sido cancelada (índice único parcial `WHERE status = 'ativa'`);
  3. **Choque de horário:** bloqueada nova inscrição quando o intervalo `[inicio, fim)` conflita com outra atividade ativa do mesmo participante;
  4. **Cancelamento com presença já confirmada:** proibido cancelar uma inscrição que já tenha `presente = true` (`Inscricao.cancelar`), evitando apagar direito a certificado já registrado;
  5. **Verificação de e-mail obrigatória antes da inscrição:** conta recém-criada só consegue se inscrever após validar o token de e-mail;
  6. **Exclusão de atividades pela coordenação:** adicionada rota `DELETE /api/coordenacao/atividades/:atividadeId`, permitindo excluir apenas atividades sem inscrições ativas.
- **O que o agente fez e eu aceitei direto:** Layout e criação das páginas estáticas (`app/public/`), rotas de autenticação/inscrição/coordenação e testes automatizados.
- **O que eu tive de refazer ou corrigir:** Solicitei ajustes e correção de funcionalidades durante a etapa (como a inclusão da exclusão de atividades no painel da coordenação).
- **Onde travei / o que precisei aprender:** Percebi na prática que é mais difícil corrigir ou alterar algo quando o código não foi criado com domínio próprio de cada detalhe.
- **O que surpreendeu:** A qualidade geral da aplicação gerada em pouco tempo.
- **O que só entendi depois (preencher na Semana 3, se aplicável):** _Reservado para preenchimento durante as tarefas práticas da Semana 3._

---

## Etapa 4 — Geração de certificado em PDF (Dia 3 / Passo 2.3)
**Data:** 2026-11-25  
**Hora inicial:** 14:40 (-03:00)  
**Hora final:** 14:58 (-03:00)  
**Harness / Modelo / Versão:** Antigravity CLI / Gemini 4 Hydrogen (XHigh)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 1h30min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Serviço de geração de certificado em PDF em memória (`Buffer`) usando `PDFKit`, com fontes `.ttf` embutidas no repositório (`app/assets/fonts/`) para garantir acentuação em português (`ç`, `ã`, `é`) sem depender de fontes instaladas no sistema operacional;
  2. Layout em paisagem (A4) contendo: nome do participante, título da atividade, data/período, carga horária, código de registro (ID da inscrição) e aviso discreto de ambiente de testes/dados fictícios — **sem exibir CPF, e-mail ou dados sensíveis**;
  3. Endpoint protegido `GET /api/inscricoes/:id/certificado` exigindo sessão autenticada, checando posse da inscrição (anti-IDOR: `404` para inscrição inexistente ou de outro usuário) e liberando o PDF **apenas** quando `podeEmitirCertificado === true` (`status === 'ativa' && presente === true`, retornando `403` caso contrário);
  4. Botão para baixar o certificado em PDF na interface do participante (`app/public/app.js`) quando `podeEmitirCertificado` for verdadeiro + testes unitários, HTTP e de integração contra o Postgres (Neon).
- **O que vou delegar ao agente:** Instalação de `pdfkit` e `@types/pdfkit`, cópia/empacotamento das fontes `.ttf` (SIL OFL) em `app/assets/fonts/`, implementação do `CertificadoService`, consulta SQL de dados do certificado no `InscricaoRepository`, rota `GET /api/inscricoes/:id/certificado`, atualização do botão no frontend (`app/public/app.js`) e criação dos testes da etapa.
- **O que NÃO vou delegar:** Inspeção visual do PDF gerado em leitor local (acentuação, alinhamento, nomes/títulos longos e conferência de que não há CPF), revisão da licença das fontes `.ttf` incluídas no projeto e preenchimento posterior da seção **DEPOIS** e do gasto em `registro/diario_grupo.md`.
- **Onde acho que vai dar problema:**
  - Resolução de caminho das fontes `.ttf` entre `src/` (`tsx`/Vitest) e `dist/` (`tsc` / futuro deploy na Vercel);
  - Quebra de linha ou sobreposição de textos no `PDFKit` quando o nome do participante ou o título da atividade forem longos;
  - Acentuação quebrada se alguma parte do documento usar fonte padrão do `PDFKit` em vez da `.ttf` embutida;
  - Tratamento de erros assíncronos dentro dos *streams* do `PDFKit` sem derrubar o servidor nem vazar dados em logs;
  - Proteção direta da rota contra IDOR e emissão sem presença confirmada.

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 14:58 (-03:00) *(commit `485cb10` em 15:03:03)*
- **Tempo real gasto:** 18min (14:40 às 14:58 — diferença de -1h12min em relação à previsão de 1h30min)
- **Gasto com modelo:** 159k tokens — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **Decisões implícitas que o pedido original não especificava (e o que assumimos):** Nenhuma nova regra de negócio além das já assumidas nas etapas anteriores (adotado layout único em A4 paisagem com código identificador da inscrição e sem exibição de CPF/e-mail).
- **O que o agente fez e eu aceitei direto:** Gerou o serviço de certificado (`CertificadoService`), o empacotamento das fontes `Liberation` (`.ttf`, licença SIL OFL), a rota protegida e o botão de download corretamente de primeira.
- **O que eu tive de refazer ou corrigir:** Nada no código gerado; apenas conferência do PDF emitido.
- **Onde travei / o que precisei aprender:** Não houve travamento técnico nesta etapa; a geração em memória com `PDFKit` e acentuação via fontes `.ttf` funcionou sem exigir retrabalho local.
- **O que surpreendeu:** A capacidade de tomada de decisão do agente na composição do certificado e empacotamento das fontes.
- **O que só entendi depois (preencher na Semana 3, se aplicável):** _Reservado para preenchimento durante as tarefas práticas da Semana 3._

---

## Etapa 5 — Hospedagem (Deploy) na Vercel e Teste Ponta a Ponta (Dia 4 / Passo 2.4)
**Data:** 2026-11-25  
**Hora inicial:** 15:06 (-03:00)  
**Hora final:** 17:55 (-03:00)  
**Harness / Modelo / Versão:** Antigravity CLI / Gemini 4 Hydrogen (XHigh)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 1h30min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Preparar `app/` para execução *serverless* na Vercel (`api/index.ts`, `vercel.json` com `includeFiles` para `assets/fonts/**`, compartilhamento de inicialização via `bootstrap.ts`, *fallback* de `VERCEL_URL`/`VERCEL_PROJECT_PRODUCTION_URL` em `APP_BASE_URL` e flag explícita `EXPOR_SANDBOX_VERIFICACAO` para permitir testar verificação de e-mail em produção com dados 100% fictícios);
  2. Publicar a aplicação na Vercel conectada ao repositório Git (`Root Directory` = `app`) e ao PostgreSQL na Neon via variáveis de ambiente cadastradas no painel da Vercel (sem commitar `.env` nem segredos);
  3. Validar na URL pública da Vercel (fora de `localhost`): `GET /health` e `GET /health/db` retornando `ok`, fluxo completo com **5 participantes fictícios** (cadastro, verificação de e-mail, login, inscrição, marcação de presença para **3 deles** pela coordenação, download de certificado em PDF válido para quem veio e bloqueio para quem faltou).
- **O que vou delegar ao agente:** Criação do *entrypoint* `app/api/index.ts`, configuração `app/vercel.json`, extração de `criarAppDeConfig` / `criarAppDeAmbiente` em `app/src/bootstrap.ts`, ajustes em `env.ts`/`CertificadoService.ts`/`auth.ts`/`.env.example`, testes automatizados de configuração e *entrypoint* *serverless*, além do passo a passo completo para configurar e publicar na Vercel.
- **O que NÃO vou delegar:** Criação da conta/projeto na Vercel, configuração das variáveis de ambiente reais (`DATABASE_URL`, `CPF_PEPPER`, `SESSION_SECRET`, `EXPOR_SANDBOX_VERIFICACAO`) no painel da Vercel, conferência de migrações/seed no banco alvo, execução do teste ponta a ponta na URL pública e preenchimento posterior da seção **DEPOIS** e do gasto no `registro/diario_grupo.md`.
- **Onde acho que vai dar problema:**
  - Nunca utilizei a Vercel antes: risco de errar a configuração de *Root Directory* (`app`), *Output Directory* (`public`) ou conflito com detecção automática do framework Express;
  - Caminhos dos arquivos estáticos (`public/`) vs função *serverless* (`api/index.ts`) e empacotamento das fontes `.ttf` (`assets/fonts/`) no ambiente *serverless*;
  - Fluxo de verificação de e-mail em produção usando dados fictícios (já que `NODE_ENV=production` ocultava o link *sandbox* por padrão);
  - Diferenças entre o ambiente local e a Vercel (*cold start*, pool de conexões no Neon com `-pooler`, `trust proxy` e cookies `Secure` em HTTPS).

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 17:55 (-03:00)
- **Tempo real gasto:** 2h49min (15:06 às 17:55 — diferença de +1h19min em relação à previsão de 1h30min)
- **Gasto com modelo:** 98k tokens nesta etapa (`257k acumulados na janela - 159k da Etapa 4`) — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **Resultado do teste ponta a ponta em produção:** Concluído na Vercel com a aplicação publicada, autenticação da coordenação, cadastro de 5 participantes fictícios, marcação de presença para 3 deles e validação da emissão/bloqueio de certificados em PDF.
- **Commits da etapa (evidência cronológica no Git):**
  - `9e51b96` — Previsão (**ANTES**) da Etapa 5 em `registro/registro_nicolas.md`;
  - `9b9b29e` — Configuração *serverless* da Vercel (`api/index.ts`, `vercel.json`, `bootstrap.ts`, `env.ts`, `CertificadoService.ts`);
  - `211aff2` — Correção do reset após `await` no formulário da coordenação (`app/public/coordenacao.js`);
  - `ff7d705` — Flexibilização comentada da validação de CPF para testes fictícios (`Cpf.ts` e `Cpf.test.ts` — apesar de a mensagem do commit repetir menção ao formulário, o diff altera apenas a validação de CPF).
- **Problemas encontrados durante o desenvolvimento da etapa (e soluções aplicadas):**
  1. **Ausência de adaptação *serverless* e empacotamento para a Vercel (`9b9b29e`):** o projeto possuía apenas `src/server.ts` com `app.listen()`. Foi necessário criar `app/api/index.ts`, configurar `app/vercel.json` (`"framework": null`, `"outputDirectory": "public"` para o CDN servir os arquivos estáticos, `rewrites` de `/(.*)` para `/api` e `includeFiles: "assets/fonts/**"` para incluir as fontes `.ttf` na função *serverless*), extrair a inicialização compartilhada em `app/src/bootstrap.ts`, adicionar `app.set('trust proxy', 1)` em `app.ts`, adicionar *fallback* via `process.cwd()` em `CertificadoService.ts` e fallback automático de `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` em `APP_BASE_URL` (`env.ts`).
  2. **Verificação de e-mail em produção com dados 100% fictícios (`9b9b29e`):** como `NODE_ENV=production` ocultava o retorno do link *sandbox* e não há envio real de e-mail para endereços fictícios, foi preciso criar a variável explícita `EXPOR_SANDBOX_VERIFICACAO=true` no ambiente para conseguir validar os 5 cadastros fictícios no deploy.
  3. **Bug oculto da Etapa 3 na aba da Coordenação (`211aff2`):** o login da conta `"Coordenação Fictícia"` (`papel: "coordenacao"` no Neon) funcionava na aba Participante (`/`), mas falhava na aba Coordenação (`/coordenacao.html`). A causa era `ev.currentTarget.reset()` chamado **após** `await api(...)` nos formulários `form-coord-login` e `form-nova-atividade` em `app/public/coordenacao.js`: no navegador, `ev.currentTarget` se torna `null` depois do `await`, lançando `TypeError` logo após o cookie de sessão já ter sido gravado. Esse bug de frontend não havia sido coberto pelos testes HTTP da Etapa 3. Foi corrigido salvando `const form = ev.currentTarget` antes do `await` e tratando erros ao carregar atividades/inscritos.
  4. **Validação matemática de CPF dificultando testes manuais (`ff7d705`):** embora o sistema não consulte CPFs reais na Receita, `Cpf.ehValido` em `app/src/domain/Cpf.ts` exigia dígitos verificadores válidos (módulo 11) e bloqueava sequências como `00000000000`. Para agilizar o cadastro dos 5 participantes fictícios do teste, a checagem de dígitos repetidos e verificadores foi comentada em `Cpf.ehValido` (mantendo apenas o formato de 11 dígitos numéricos e atualizando `Cpf.test.ts`), preservando a restrição de unicidade de `cpf_hash` no banco (exigindo 5 números distintos, como `00000000000` a `00000000004`).
- **Diferenças observadas entre ambiente local e deploy:** No ambiente local tudo rodava em um único processo Express (`server.ts` servindo `public/` via `express.static` e `assets/fonts/` via `import.meta.dirname` com `NODE_ENV=development` expondo o *sandbox* automaticamente); na Vercel foi preciso separar estáticos (`outputDirectory: "public"`) da função *serverless* (`api/index.ts`), declarar explicitamente `includeFiles` para as fontes do PDF, considerar `trust proxy` para cookies `Secure` em HTTPS, configurar `Root Directory = app` / branch `nicolas` e habilitar `EXPOR_SANDBOX_VERIFICACAO=true`.
- **O que o agente fez e eu aceitei direto:** Configuração *serverless* inicial (`api/index.ts`, `vercel.json`, `bootstrap.ts`, ajustes em `env.ts` e `CertificadoService.ts`), diagnóstico e correção de `coordenacao.js`, flexibilização comentada de `Cpf.ehValido` + atualização dos testes (`94/94` passando) e guia passo a passo da Vercel.
- **O que eu tive de fazer manualmente / configurar na etapa:** Criação do projeto na Vercel, ajuste de branch (`nicolas`) e *Root Directory* (`app`), preenchimento das variáveis de ambiente no painel e execução do teste ponta a ponta dos 5 participantes fictícios.
- **Onde travei / o que precisei aprender (primeira vez usando Vercel):** No uso real após publicar, comecei a encontrar problemas na aplicação que havia sido criada (validação estrita de CPF nos testes manuais, comportamento dos menus/formulários e erro de lógica assíncrona no frontend da coordenação).
- **O que surpreendeu:** A capacidade geral do agente de diagnosticar rapidamente os problemas encontrados em produção, encontrar soluções e ajustar as funcionalidades.
- **O que só entendi depois (preencher na Semana 3, se aplicável):** _Reservado para preenchimento durante as tarefas práticas da Semana 3._

---

## Fechamento da Semana 2 — Consolidado (Passo 2.5)
**Data:** 2026-11-25 | **Tag de fechamento:** `fim-semana-2`

| Etapa (Semana 2) | Previsão | Tempo real | Diferença | Gasto de tokens | Custo extra |
| --- | --- | --- | --- | --- | --- |
| Etapa 2 — Esqueleto e schema Neon | 1h30min | 58min | -32min | 113.4k + limite Opus 5.5 | R$ 0,00 / US$ 0,00 |
| Etapa 3 — Inscrição, auth e painel | 2h00min | 44min | -1h16min | 176k | R$ 0,00 / US$ 0,00 |
| Etapa 4 — Certificado em PDF | 1h30min | 18min | -1h12min | 159k | R$ 0,00 / US$ 0,00 |
| Etapa 5 — Deploy Vercel e teste E2E | 1h30min | 2h49min | +1h19min | 98k | R$ 0,00 / US$ 0,00 |
| **Total da Semana 2** | **6h30min** | **4h49min** | **-1h41min** | **546.4k + limite Opus 5.5** | **R$ 0,00 / US$ 0,00** |

- **Total acumulado desde a Etapa 1 (Semana 1 + Semana 2):** `638.7k tokens` (+ limite da cota do Claude Opus 5.5 na Etapa 2) — **R$ 0,00 / US$ 0,00 extras** (cota inclusa no Antigravity CLI).
- **Síntese para a Semana 3:** as etapas de construção local terminaram bem abaixo da estimativa, mas a integração em ambiente real (deploy *serverless* na Vercel + teste ponta a ponta no navegador) trouxe à tona problemas que não apareceram nos testes locais (bug de `ev.currentTarget.reset()` em `coordenacao.js`, empacotamento de fontes `.ttf`, flag `EXPOR_SANDBOX_VERIFICACAO` para testes fictícios e flexibilização da regra de CPF).

---

## Semana 3 — Viver com o Sistema (Manutenção, Compreensão e Dívida Técnica)

- **2026-12-01:** Início da Semana 3. Método definido: ler e inspecionar previamente o código gerado na Semana 2 ("arqueologia do código") antes de cada alteração com apoio do agente.
- **Plano de Etapas da Semana 3:**
  1. **Etapa 6:** Pagamento da dívida técnica do CPF (`Cpf.ts` + testes unitários + facilitador de CPF fictício válido para não travar testes manuais);
  2. **Etapa 7:** Manutenção e mudança de regra da coordenação (correção de nome cadastrado sem perder presença confirmada + evolução na emissão de certificados);
  3. **Etapa 8:** Teste de carga HTTP com 30 solicitações simultâneas, auditoria da exposição *sandbox*, preenchimento dos campos `"O que só entendi depois"` (Etapas 1 a 5) e consolidação do Checkpoint da Semana 3.

---

## Etapa 6 — Pagamento da dívida técnica de validação de CPF (Semana 3 — Parte 1)
**Data:** 2026-12-01  
**Hora inicial:** 18:44 (-03:00)  
**Hora final:** 19:11 (-03:00)  
**Harness / Modelo / Versão:** Antigravity CLI (`agy` v1.5.21) / Gemini 4 Carbon (Medium)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 1h00min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Inspecionar previamente `app/src/domain/Cpf.ts`, `app/tests/unit/domain/Cpf.test.ts`, `app/tests/helpers/cpfFicticio.ts`, `app/src/db/seed.ts` e o fluxo de login/cadastro para mapear todos os impactos antes de alterar código;
  2. Reativar em `Cpf.ehValido` o bloqueio de sequências repetidas (`00000000000`, `11111111111`, etc.) e o cálculo dos dígitos verificadores (módulo 11) que haviam sido comentados no commit `ff7d705` (Etapa 5);
  3. Restaurar/ampliar os testes unitários em `app/tests/unit/domain/Cpf.test.ts` cobrindo CPFs fictícios matematicamente válidos e rejeição de dígitos verificadores inválidos ou repetidos, garantindo que toda a suíte (`npm test`) continue passando;
  4. Adicionar na tela de cadastro (`app/public/`) um botão auxiliar para gerar um CPF fictício matematicamente válido com 1 clique, resolvendo a causa raiz que levou a comentar a regra durante os testes manuais da Etapa 5.
- **O que vou delegar ao agente:** Apoio no levantamento de impactos em rotas/seed/testes, reativação da validação em `Cpf.ts`, atualização de `Cpf.test.ts`, adição do gerador de CPF fictício válido na tela de cadastro e execução da suíte de testes.
- **O que NÃO vou delegar:** Leitura prévia de `Cpf.ts` e `Cpf.test.ts` antes das edições, conferência manual da regra de dígitos verificadores e verificação do impacto sobre contas de teste/coordenação já existentes no banco (ex.: CPFs como `00000000000` criados na Etapa 5).
- **Onde acho que vai dar problema:**
  - Como o login (`POST /api/auth/login`) também passa por `Cpf.parse`, reativar a validação matemática pode bloquear o login de contas fictícias antigas criadas na Etapa 5 com CPFs inválidos (como `00000000000`) ou eventual CPF fixo do `seed.ts`;
  - Algum teste HTTP ou de integração criado/ajustado depois da Etapa 2 pode estar usando uma string de 11 dígitos sem dígito verificador válido e quebrar ao rodar `npm test`;
  - Garantir que o gerador de CPF fictício no frontend nunca gere sequências repetidas e deixe claro que os números são apenas para testes fictícios.

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 19:11 (-03:00)
- **Tempo real gasto:** 27min (18:44 às 19:11 — diferença de -33min em relação à previsão de 1h00min, já incluindo a atualização de credencial da branch `teste` no Neon)
- **Gasto com modelo:** 152k tokens na sessão (incluindo análise/limpeza prévia dos registros + Etapa 6) — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **O que descobri ao reler o código da Semana 2 antes de mexer:**
  - `Cpf.calcularDigito` continuava pronto em `app/src/domain/Cpf.ts`; apenas as 4 linhas dentro de `Cpf.ehValido` haviam sido comentadas no commit `ff7d705`;
  - O `seed.ts` já gerava um CPF matematicamente válido para a conta padrão da coordenação (`gerarCpfFicticio('900000001')` = `90000000109`), enquanto `autenticarPorCpfSenha` em `auth.ts` chama `Cpf.parse` tanto no cadastro quanto no login — barrando apenas contas de teste antigas sem dígito verificador (`00000000000`–`00000000004`);
  - Em `app/tests/integration/fluxo.test.ts`, o código gerado na Etapa 3 contornava `Cpf.parse` usando `{ digitos: ... } as never`;
  - Na comparação entre `app.js` e `coordenacao.js`, ficou claro por que apenas a coordenação falhara na Etapa 5 (`211aff2`): `app.js` chamava `formLogin.reset()` pela referência global do elemento, enquanto `coordenacao.js` usava `ev.currentTarget.reset()` depois de `await`.
- **O que o agente fez e eu aceitei direto:** Reativação do módulo 11 e bloqueio de dígitos repetidos em `Cpf.ts`, restauração/ampliação de `Cpf.test.ts` e `api.test.ts`, remoção do *cast* `as never` em `fluxo.test.ts` e inclusão do botão *"Gerar fictício"* (com cópia automática, pré-preenchimento do login e abertura do link *sandbox* em nova aba) em `index.html` e `app.js` (`13/13` suítes e `100/100` testes aprovados).
- **O que eu tive de refazer ou corrigir:** Atualizar manualmente a `TEST_DATABASE_URL` no arquivo local `app/.env` no painel do Neon, pois a credencial da branch `teste` configurada na Semana 2 não autenticava mais.
- **Onde travei / o que precisei aprender:** O único bloqueio foi a credencial expirada/desatualizada do `TEST_DATABASE_URL` na branch `teste` do Neon (`password authentication failed for user 'neondb_owner'`) ao rodar `npm test` após uma semana sem tocar no ambiente local.
- **O que surpreendeu:** Como `Cpf.calcularDigito` e o helper `cpfFicticio` já estavam bem isolados desde a Etapa 2, pagar a dívida técnica levou menos da metade do tempo estimado sem quebrar nenhuma regra existente.

---

## Etapa 7 — Correção de nome cadastrado e certificado consolidado (Semana 3 — Parte 2)
**Data:** 2026-12-02  
**Hora inicial:** 08:41 (-03:00)  
**Hora final:** 19:48 (-03:00) *(08:41–09:07 + retomada 19:36–19:48)*  
**Harness / Modelo / Versão:** Antigravity CLI (`agy` v1.5.22) / Gemini 4 Carbon (Medium)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 1h00min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Inspecionar previamente ("arqueologia do código") `Usuario.ts`, `UsuarioRepository.ts`, `InscricaoRepository.ts`, `CertificadoService.ts`, rotas (`auth.ts`, `coordenacao.ts`, `inscricoes.ts`) e páginas em `app/public/` antes de alterar o código;
  2. Permitir corrigir o nome cadastrado (`usuarios.nome`) tanto pelo próprio participante na área autenticada quanto pela coordenação no painel de inscritos — preservando inscrições ativas e `presente = true`, e refletindo o novo nome imediatamente nos certificados emitidos;
  3. Realizar ao menos um ajuste pontual **na mão (sem agente)** conforme o Passo 3.2 do guia, delegando o restante da implementação ao agente;
  4. Evoluir a emissão de certificados para oferecer também o **certificado consolidado da Semana Acadêmica**, somando a carga horária de todas as atividades ativas com `presente = true` do participante (retornando `403` se não houver nenhuma presença confirmada), além de manter os certificados individuais por atividade e sem exibir CPF ou e-mail;
  5. Cobrir as novas regras e controles de acesso com testes automatizados, mantendo toda a suíte (`npm test`) aprovada.
- **O que vou delegar ao agente:** Apoio no mapeamento dos arquivos impactados, implementação das rotas HTTP, queries SQL nos repositórios, geração do PDF consolidado em `CertificadoService.ts`, controles de interface em `index.html`/`app.js` e `coordenacao.html`/`coordenacao.js`, e ampliação da suíte de testes.
- **O que NÃO vou delegar:** Leitura prévia dos módulos afetados antes das mudanças, execução de uma alteração pontual feita manualmente (sem agente) para comparar a fluidez de manutenção, conferência de que a edição de nome não afeta `presente` nem abre brecha de autorização (IDOR) e inspeção do certificado consolidado gerado.
- **Onde acho que vai dar problema:**
  - Verificar se o nome do usuário fica armazenado apenas no banco ou também dentro do token/cookie de sessão assinada (`SessionService`), o que poderia deixar a UI desatualizada após editar o nome sem relogar;
  - Na tela da coordenação (`coordenacao.js`), adicionar a edição de nome por inscrito sem quebrar o filtro de busca nem perder o estado da atividade selecionada;
  - No `CertificadoService.ts`, diagramar o certificado consolidado listando múltiplas atividades e somando a carga horária em página única A4 paisagem sem estourar margens ou sobrepor textos;
  - Garantir que a coordenação só edite nomes de participantes válidos e que um participante comum só consiga alterar o próprio nome e emitir o próprio certificado consolidado.

### DEPOIS da etapa
- **Hora de encerramento da etapa:** 19:48 (-03:00)
- **Tempo real gasto:** 38min efetivos (26min pela manhã das 08:41 às 09:07 + 12min na retomada das 19:36 às 19:48 — diferença de -22min em relação à previsão de 1h00min)
- **Gasto com modelo:** ~259k tokens acumulados nas duas janelas (`~134k` na sessão da manhã + `~125k` na retomada à noite) — R$ 0,00 / US$ 0,00 extras (uso dentro da cota inclusa no Antigravity CLI)
- **O que descobri ao reler o código da Semana 2 antes de mexer:**
  - O cookie assinado `sa_sessao` (`SessionService.ts`) guarda apenas `{ sub: usuario.id, papel, exp }` — não armazena o nome. Como `GET /api/auth/me` e as queries de certificado leem `usuarios.nome` direto no banco, alterar o nome reflete imediatamente na UI e nos PDFs sem precisar refazer login;
  - `usuarios.nome` é totalmente independente de `inscricoes.presente` (ligados apenas por `usuario_id`), garantindo que corrigir o nome preserva todas as inscrições ativas e presenças já confirmadas;
  - Em `CertificadoService.ts`, o rodapé de assinatura fica em posição vertical fixa (`altura - 140` no A4 paisagem), exigindo limitar/resumir a listagem de atividades no certificado consolidado (máximo de 5 itens listados com resumo das excedentes e fonte adaptativa) para manter página única sem sobrepor texto;
  - `rotasCoordenacao` (`coordenacao.ts` e `app.ts`) recebia apenas `atividadeRepo` e `inscricaoRepo`, sendo necessário injetar também `usuarioRepo` para permitir a correção de nome pelo painel da coordenação (restrita a contas com `papel === 'participante'`).
- **O que o agente fez e eu aceitei direto:** Implementação de `Usuario.alterarNome`, `UsuarioRepository.atualizarNome`, `InscricaoRepository.buscarDadosCertificadoConsolidado`, geração de PDF consolidado em `CertificadoService.ts`, rotas `PATCH /api/auth/me`, `PATCH /api/coordenacao/usuarios/:usuarioId/nome` e `GET /api/inscricoes/certificado-consolidado`, controles inline em `index.html`/`app.js` e `coordenacao.js`, e ampliação da suíte para `14/14` arquivos e `109/109` testes aprovados.
- **O que eu tive de refazer ou corrigir:** Retomar a sessão à noite após ter fechado o terminal acidentalmente às 09:07 enquanto o agente ainda editava `app.js` e os arquivos de teste (`api.test.ts` havia ficado sem os métodos novos no repositório em memória e `app.js` sem os `addEventListener`s finais).
- **Onde travei / o que precisei aprender:** Na tentativa de fazer a alteração manual do Passo 3.2 em `Usuario.ts` e `UsuarioRepository.ts`, travei nas convenções criadas pelo agente na Semana 2 (construtor privado em `Usuario` exigindo instanciar via `new Usuario({ ...this.props, ... })` ou `Usuario.restaurar`, além da tipagem genérica `this.db.query<LinhaUsuario>` com `RETURNING ${COLUNAS_USUARIO}` e `mapearUsuario`), precisando pedir que o agente implementasse essa parte explicando cada conexão.
- **O que surpreendeu:** Apesar de ter sido rápido para o agente estender o sistema em 12 arquivos, tentar editar manualmente um código que eu mesmo havia aceitado na Semana 2 evidenciou na prática a diferença entre *ver os testes passando* e *ter fluência imediata nas abstrações internas* para alterar o código sem assistência.

---

## Etapa 8 — Teste de carga HTTP (30 requisições simultâneas), auditoria sandbox e consolidação da Semana 3 (Semana 3 — Parte 3)
**Data:** 2026-12-02  
**Hora inicial:** 20:01 (-03:00)  
**Hora final:** _Em andamento_  
**Harness / Modelo / Versão:** Antigravity CLI (`agy` v1.5.22) / Gemini 4 Carbon (Medium)  
**Ambiente local:** `node v22.22.1`, `npm 9.2.0`

### ANTES da etapa (commitar antes de rodar!)
- **Previsão de tempo:** 30min
- **Escopo da etapa (o que conta como "concluída"):**
  1. Inspecionar a implementação atual do modo *sandbox* (`env.ts`, `bootstrap.ts`, `auth.ts`, `EmailService.ts`), do *pool* de conexões (`Database.ts`) e das proteções de segurança/anti-IDOR nas rotas HTTP;
  2. Criar e executar um **teste de carga HTTP real com 30 solicitações simultâneas** contra o Express conectado ao PostgreSQL da Neon (validando disputa concorrente por vagas via HTTP `POST /api/inscricoes`, choques simultâneos de horário e emissão concorrente de certificados em PDF, sem erros `5xx`, *deadlocks* ou *overbooking*);
  3. Criar e executar testes de auditoria para `EXPOR_SANDBOX_VERIFICACAO` em produção (`false` por padrão ocultando tokens/URLs no cadastro e no reenvio; `true` expondo apenas na resposta imediata de quem detém os dados do cadastro ou CPF + senha, sem listagem pública) e garantias anti-IDOR/privacidade;
  4. Preencher os 5 campos `"O que só entendi depois"` reservados nas Etapas 1 a 5 deste registro individual;
  5. Consolidar o fechamento da Semana 3 em `registro/registro_nicolas.md` e `registro/diario_grupo.md`, mantendo toda a suíte (`npm test`) aprovada.
- **O que vou delegar ao agente:** Execução integral da inspeção de código, criação e execução dos testes automatizados de carga HTTP (30 requisições simultâneas no Postgres) e de auditoria de segurança/*sandbox*, coleta das métricas reais e atualização estruturada dos registros individuais e do grupo.
- **O que NÃO vou delegar:** Revisão final dos resultados e números consolidados da Semana 3 antes do `git push` e conferência das conclusões pessoais registradas nos campos `"O que só entendi depois"`.
- **Onde acho que vai dar problema:**
  - Diferença entre o limite do `pg.Pool` (`max`) e 30 requisições HTTP simultâneas batendo no Neon via rede: risco de fila/latência maior ou *timeout* do Vitest se o *pool* estiver subdimensionado ou se o `scrypt` consumir muita CPU durante a preparação das sessões;
  - No reenvio de link de verificação (`POST /api/auth/reenviar-verificacao`), conferir se um terceiro sem a senha do usuário conseguiria extrair um link `sandboxVerificacao` quando `EXPOR_SANDBOX_VERIFICACAO=true`;
  - Emissão simultânea de 30 PDFs em memória (`PDFKit`) podendo elevar tempo de resposta sob carga.

### DEPOIS da etapa
_Em andamento — será preenchido ao encerrar a etapa._
