# Diário do Grupo — Cenário 8

- **Integrantes:** Lorenzo Costa Schauenberg e Nícolas Pelizari Scopel
- **Teto de gasto definido:** R$ 0,00 / US$ 0,00 extras (uso restrito às cotas inclusas nos planos/ferramentas já disponíveis, sem cobrança avulsa por API)
- **Stack / Serviço de deploy definidos:** `Node.js 22 + TypeScript + Express 5 · PostgreSQL (Neon) · PDFKit · Vercel (serverless)`

---

## Log de Gastos com Modelos / APIs

| Data | Integrante | Harness / Modelo / Versão | Gasto na sessão | Acumulado | Observação |
| --- | --- | --- | --- | --- | --- |
| 2026-11-21 | — | — | R$ 0,00 / US$ 0,00 | R$ 0,00 / US$ 0,00 | Setup inicial do repositório |
| 2026-11-21 | Nícolas | Antigravity CLI (`agy` v1.5.14) / Gemini 4 Hydrogen (Xhigh) | R$ 0,00 / US$ 0,00 extras (92.3k tokens) | 92.3k tokens (R$ 0,00 / US$ 0,00) | Etapa 1: definição de stack, fluxo e critérios |
| 2026-11-23 | Nícolas | Antigravity CLI (`agy` v1.5.15) / Claude Opus 5.5 (High) + Gemini 4 Hydrogen (Xhigh) | R$ 0,00 / US$ 0,00 extras (113.4k tokens + limite Opus 5.5) | 205.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Etapa 2: esqueleto do projeto, domínio, schema no Neon e 74 testes |
| 2026-11-23 | Nícolas | Antigravity CLI / Gemini 4 Hydrogen (Xhigh) | R$ 0,00 / US$ 0,00 extras (176k tokens) | 381.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Etapa 3 (Passo 2.2): autenticação, inscrição, presença e painel |
| 2026-11-25 | Nícolas | Antigravity CLI / Gemini 4 Hydrogen (XHigh) | R$ 0,00 / US$ 0,00 extras (159k tokens) | 540.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Etapa 4 (Passo 2.3): geração de certificado em PDF (`PDFKit`) |
| 2026-11-25 | Nícolas | Antigravity CLI / Gemini 4 Hydrogen (XHigh) | R$ 0,00 / US$ 0,00 extras (98k tokens; 257k acum. na janela) | 638.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Etapa 5 (Passo 2.4): deploy na Vercel, correção `coordenacao.js` e CPF fictício |
| 2026-12-01 | Nícolas | Antigravity CLI (`agy` v1.5.21) / Gemini 4 Carbon (Medium) | R$ 0,00 / US$ 0,00 extras (152k tokens) | 790.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Semana 3 — Etapa 6: revisão dos registros, reativação do módulo 11 em `Cpf.ts`, gerador fictício na UI e 100 testes |
| 2026-12-02 | Nícolas | Antigravity CLI (`agy` v1.5.22) / Gemini 4 Carbon (Medium) | R$ 0,00 / US$ 0,00 extras (~259k tokens em 2 sessões) | 1049.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Semana 3 — Etapa 7: correção de nome (participante e coordenação), certificado consolidado em PDF e 109 testes |
| 2026-12-02 | Nícolas | Antigravity CLI (`agy` v1.5.22) / Gemini 4 Carbon (Medium) | R$ 0,00 / US$ 0,00 extras (~65k tokens) | 1114.7k tokens + limite Opus 5.5 (R$ 0,00 / US$ 0,00) | Semana 3 — Etapa 8: teste de carga HTTP (30 simultâneas no Neon), auditoria sandbox e consolidação da Semana 3 (113 testes) |

---

## Semana 1 — Alinhamento com o Professor
- **Data da conversa:** _Pendente de registro pelo grupo_
- **O que foi combinado como "entregue" na Semana 2:** _Pendente de registro pelo grupo_
- **Como combinamos observar:** _Pendente de registro pelo grupo_

---

## Semana 2 — Decisões e Cortes de Escopo
> Registrem aqui o que foi decidido em grupo e, principalmente, **o que foi cortado no fim da Semana 2 e por quê**.

- **Data de fechamento da Semana 2 (Passo 2.5):** `2026-11-25` *(tag: `fim-semana-2`)*
- **Decisões de divisão de trabalho:**
  - Na branch `nicolas`, Nícolas conduziu a definição de stack/fluxo (Etapa 1) e a implementação ponta a ponta do MVP em `app/` (Etapas 2 a 5: schema no Neon, autenticação, inscrições concorrentes, painel da coordenação, geração de certificado em PDF com `PDFKit` e deploy *serverless* na Vercel).
  - _Pendente: consolidar a divisão/contribuição de Lorenzo ao unificar as branches do grupo._
- **Comparação com os critérios de "entregue" (`proposta.md`):**
  1. **Formulário de inscrição com dados fictícios:** Entregue (cadastro com verificação de e-mail em *sandbox*, login e inscrição transacional atômica contra *overbooking* e choque de horário, mais cancelamento).
  2. **Tela da coordenação para listar inscritos e marcar presença:** Entregue (`/coordenacao.html` com criação/exclusão de atividades, filtro por nome/e-mail e marcação de presença).
  3. **Geração de certificado em PDF apenas para presença confirmada:** Entregue (`GET /api/inscricoes/:id/certificado` com `PDFKit` + fontes `Liberation` SIL OFL empacotadas, bloqueio `403` sem presença e `404` anti-IDOR).
  4. **Aplicação publicada fora de `localhost`:** Entregue na Vercel (`api/index.ts` + `vercel.json` + Neon PostgreSQL), validada em produção com 5 participantes fictícios (`13` suítes / `94` testes locais passando).
- **Cortes e simplificações formalizados até o fim da Semana 2:**
  1. **Envio automático de e-mails reais (confirmação e entrega de certificados):** cortado conforme previsto em `proposta.md`; mantido em modo *sandbox* controlado (`EXPOR_SANDBOX_VERIFICACAO=true`) por usar apenas dados 100% fictícios e evitar dependência de SMTP/domínio na Semana 2.
  2. **Leitura de QR Code para presença:** cortado conforme previsto em `proposta.md`; presença permanece registrada manualmente pela coordenação com busca por nome/e-mail.
  3. **Editor visual de layout do certificado:** cortado conforme previsto em `proposta.md`; adotado modelo único fixo em A4 paisagem.
  4. **Validação matemática de dígitos verificadores de CPF:** comentada na Etapa 5 (`app/src/domain/Cpf.ts`) para permitir cadastros fictícios simples (como `00000000000`) nos testes manuais em produção, mantendo formato de 11 dígitos e unicidade por `cpf_hash` no banco (candidato a revisão na Semana 3).
- **Totais consolidados da Semana 2 (Etapas 2 a 5 na branch `nicolas`):**
  - **Previsão somada vs. tempo real:** `6h30min` previstos (`1h30 + 2h00 + 1h30 + 1h30`) contra `4h49min` reais (`58min + 44min + 18min + 2h49min`) — saldo líquido `-1h41min`, mas com estouro de `+1h19min` na Etapa 5 (deploy + testes reais).
  - **Tokens e custo na Semana 2:** `546.4k tokens` + limite da cota do Claude Opus 5.5 (`638.7k tokens` acumulados desde a Etapa 1), com custo direto de **R$ 0,00 / US$ 0,00 extras** (uso dentro da cota inclusa no Antigravity CLI).
- **Checkpoint da Semana 2 (em aula — 2 minutos):**
  - **O que entrou no ar:** aplicação web completa na Vercel + Neon (inscrição, presença, PDF e proteção anti-IDOR).
  - **O que ficou de fora:** envio real de e-mails, QR Code, editor de certificado e validação estrita de dígitos de CPF.
  - **Previsão vs. realidade:** etapas de geração de código foram mais rápidas que o previsto (`18min`–`58min`), mas o deploy/teste ponta a ponta levou `2h49min` (quase o dobro do previsto).
  - **Primeiras surpresas / achados com o agente:** um bug real na aba da coordenação (`ev.currentTarget.reset()` após `await` em `coordenacao.js`) passou pelos testes de API da Etapa 3 e só apareceu no uso real no navegador; além da necessidade de ajustar o projeto para *serverless* (`outputDirectory`, `includeFiles` das fontes, `EXPOR_SANDBOX_VERIFICACAO`).
  - **Perguntas do professor / turma após apresentar:** _Pendente de registro após o checkpoint._

---

## Semana 3 — Viver com o Sistema (Manutenção e Dívida Técnica)
- [x] **Problemas / pedidos simulados testados na Semana 3:**
  1. **Pagamento da dívida técnica do CPF (Etapa 6):** reativação do cálculo de dígitos verificadores (módulo 11) e bloqueio de dígitos repetidos em `Cpf.ts` (que haviam sido comentados no commit `ff7d705` durante a Etapa 5), somado ao botão *"Gerar fictício"* no cadastro e máscara/limite de 11 dígitos nos formularios (`cpfInput.js`);
  2. **Correção de nome cadastrado sem perder presença (Etapa 7 — Cenário 1):** rotas `PATCH /api/auth/me` (participante) e `PATCH /api/coordenacao/usuarios/:usuarioId/nome` (coordenação) + edição inline nas duas telas, preservando inscrições ativas e `presente = true` e refletindo imediatamente nos PDFs;
  3. **Certificado consolidado da Semana Acadêmica (Etapa 7 — Cenário 2):** rota `GET /api/inscricoes/certificado-consolidado` somando a carga horária de todas as atividades ativas com `presente = true` em página única A4 paisagem (bloqueando com `403` sem presença e sem expor CPF/e-mail);
  4. **Teste de carga HTTP real com 30 requisições simultâneas e auditoria de segurança/*sandbox* (Etapa 8 — Cenários 3 e 4):** `30` `POST /api/inscricoes` simultâneos contra Express + Neon (`poolMax = 5`) concluídos em `1,20s` (`10` `201`, `20` `409`, `0` `5xx`), `30` emissões simultâneas de PDFs concluídas em `4,89s` (`30/30` `200 OK`, `0` `5xx`) e auditoria automatizada de `EXPOR_SANDBOX_VERIFICACAO` (*fail-closed* em produção e protegido por CPF + senha no reenvio).
- [x] **Principais descobertas ao tentar alterar o código da Semana 2:**
  - **Testes verdes ≠ fluência imediata para editar na mão:** ao tentar implementar manualmente a alteração do Passo 3.2 na Etapa 7, apareceu atrito imediato com as convenções internas criadas pelo agente na Semana 2 (`private constructor` + imutabilidade em `Usuario.ts` e mapeamento genérico `LinhaUsuario` em `UsuarioRepository.ts`);
  - **Boas decisões invisíveis vs. restrições rígidas:** o cookie `sa_sessao` guardar apenas `{ sub, papel, exp }` facilitou refletir o novo nome na hora sem relogar, enquanto o rodapé fixo (`altura - 140`) em `CertificadoService.ts` exigiu truncamento e limite de 5 atividades listadas para o certificado consolidado caber em página única;
  - **Causa raiz das dívidas da Etapa 5:** o bug de `ev.currentTarget.reset()` após `await` escapou na Semana 2 porque `supertest` não executa eventos de DOM no navegador, e comentar a validação de CPF na Etapa 5 era desnecessário porque o projeto já tinha `Cpf.calcularDigito` pronto bastando um gerador de CPF fictício na interface.
- [ ] **Checkpoint da Semana 3 (em aula — resumo pronto para 2 minutos):**
  - **Dívida técnica paga e evoluções:** reativação do módulo 11 de CPF + gerador fictício (`27min`), correção de nome sem perder presença + certificado consolidado (`38min`) e carga HTTP de 30 requisições simultâneas + auditoria *sandbox* (`10min`), elevando a suíte de `94` para `113` testes aprovados (`16` arquivos);
  - **O que só entendemos na Semana 3:** diferença prática entre aceitar abstrações geradas pelo agente com testes passando na Semana 2 e precisar editá-las manualmente na Semana 3; impacto de `poolMax = 5` sob 30 requisições HTTP (`1,20s` SQL vs. `4,89s` gerando 30 PDFs);
  - **Perguntas / observações em aula:** _Pendente de registro após apresentar o checkpoint._

---

## Semana 4 — Fechamento e Apresentação
- [ ] **Data do congelamento final do código (até quinta):** _Pendente_
- [ ] **Perguntas da turma/professor na apresentação (sexta):** _Pendente_
- [ ] **Entrega dos artigos individuais em `artigos/` (até segunda de manhã):** _Pendente_
