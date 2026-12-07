# Registro Individual — Lorenzo Costa Schauenberg

## Semana 1 — Setup inicial

## Etapa [1] — [Estruturação do repositório e definição de arquitetura]

**Data:** 23/11/2026
**Hora inicial:** 15:01
**Hora final:** 15:22 (6 min modelo + 15 min revisão)

**Harness / Modelo / Versão:** [OpenCode v1.18.15 / Modelo DeepSeek V4.1 Flash max]

## 1. Situação atual do repositório
O agente identificou que o repositório está organizado adequadamente, mas ainda não possui implementação.
Diretório/arquivo	Finalidade
app/	Aplicação web (atualmente vazia).
docs/	Enunciado e cenários do trabalho.
registros/	Diário do grupo e registros individuais.
artigos/	Artigos individuais em PDF.
proposta.md	Proposta acadêmica.
README.md	Documentação principal.

Pendências antes de programar:
- [ ] Fazer commit das alterações de organização de diretórios.
- [ ] Corrigir referências de registro/ para registros/ no README e na proposta.
- [ ] Corrigir o .gitignore para permitir versionar .env.example.
- [ ] Remover o diretório tests/ vazio da raiz e utilizar app/tests/.
- [ ] Adicionar arquivos e diretórios de testes, cobertura e deploy ao .gitignore.
- [ ] Definir o fluxo de branches com o restante do grupo.

## 2. Arquitetura recomendada
Recomendação aprovada conceitualmente
O agente propôs uma arquitetura de monólito full-stack.

Isso significa que frontend, backend, autenticação, regras de negócio e geração de certificados ficarão dentro de uma única aplicação Next.js.

O fluxo será:
1. A coordenação acessa o sistema e faz login.
2. Cadastra e publica um evento.
3. Os participantes acessam a página pública e realizam suas inscrições.
4. A coordenação consulta os inscritos e registra presenças.
5. O participante consulta seu certificado por um código único.
6. Se tiver presença confirmada, pode baixar o certificado em PDF.
Por que essa arquitetura é interessante?
- Um único projeto para desenvolver e hospedar.
- Menos configurações de infraestrutura.
- Não exige API REST independente.
- Menos componentes para o agente gerenciar.
- Menor complexidade para compreender e manter o código na terceira semana.

## 3. Stack

* **Next.js + React:** Framework full-stack com App Router.
* **TypeScript:** Linguagem com tipagem estática.
* **Tailwind CSS:** Estilização da interface.
* **SQLite / libSQL:** Banco de dados local e remoto.
* **Turso:** Banco libSQL gerenciado para produção.
* **Drizzle ORM:** Mapeamento e operações com banco de dados.
* **Zod:** Validação dos dados recebidos.
* **Vitest:** Testes automatizados.
* **Vercel:** Hospedagem e deploy.
* **OpenCode:** Agente de desenvolvimento.

## 4. Requisitos
O agente identificou 15 requisitos e os dividiu em três prioridades.
ID	Funcionalidade	Prioridade
RF01	Criar e editar eventos	Must
RF02	Publicar/despublicar eventos	Must
RF03	Listar eventos públicos	Must
RF04	Inscrever participantes	Must
RF05	Validar inscrições e e-mails duplicados	Must
RF06	Gerar código de certificado	Must
RF07	Login e logout administrativo	Must
RF08	Listar participantes inscritos	Must
RF09	Registrar presença	Must
RF10	Gerar PDF para participantes presentes	Must
RF11	Consultar e baixar certificados	Must
RF12	Exibir contadores de inscritos e presentes	Should
RF13	Pesquisar participantes	Should
RF14	Corrigir nome de participante	Out
RF15	Excluir ou arquivar evento	Out

---

## Semana 2 - Implementação da estrutura do projeto

**Data:** 23/11/2026
**Hora inicial:** 15:15

**Harness / Modelo / Versão:** [OpenCode v1.18.15 / Modelo DeepSeek V4.1 Flash max / até agora 150k tokens]

## Etapa [2] — [Implementação da fundação técnica do MVP]

[23/11/2026 15:37]

Nesta etapa, o OpenCode foi responsável pela criação da fundação técnica da aplicação, utilizando Next.js, TypeScript, Drizzle ORM e libSQL.

Foram implementados o schema inicial do banco de dados, a migration, um seed com dados explicitamente fictícios e um endpoint de health check que realiza uma consulta real ao banco.

Durante a implementação, surgiram problemas relacionados à compatibilidade de dependências e à configuração ESM do Vitest. O agente identificou e corrigiu essas questões, além de optar pela remoção de recursos de cache do scaffold para reduzir a complexidade da aplicação.

Apesar da validação local bem-sucedida, o deploy permaneceu pendente devido à ausência de autenticação e credenciais dos provedores de hospedagem.

Até o encerramento desta etapa, nenhuma funcionalidade central do produto havia sido implementada. Portanto, o resultado representa a preparação da infraestrutura necessária para o desenvolvimento do MVP, e não a entrega de uma versão funcional do sistema de gerenciamento de eventos.

[24/11/2026 ~8:30]

**PROCEDIMENTO MANUAL** - Como o deploy não pôde ser realizado, o agente recomendou que a equipe execute manualmente os seguintes passos para validar a fundação técnica:
1. autenticação de credenciais no Vercel e Turso;
2. criação de um projeto no Vercel e configuração do domínio;
3. criação de um banco de dados no Turso e configuração do acesso remoto;
4. configuração das variáveis de ambiente na Vercel e em `.env.local`, sem gravar credenciais reais no `.env.example`.

[24/11/2026 9:32]

**ATUALIZAÇÃO - PROCEDIMENTO MANUAL**: Após a execução dos passos acima, o deploy foi realizado com sucesso. No entanto, o agente detectou que as configurações de Build (Next.js) e Root Directory (`app/`) não estavam sendo salvas corretamente na Vercel.

- Problema: configurações de build e diretório raiz não estavam salvas.
- Causa identificada: configuração incorreta na Vercel.
- Intervenção: ajuste manual das configurações.
- Resultado: novo deployment para validação.

Corrigi ambas as configurações e realizei um novo deployment.

Agora, o agente deve prosseguir com a validação do ambiente de produção:

1. Testar a rota `/`.
2. Testar `/api/health`.
3. Confirmar a conexão com o banco remoto Turso.
4. Verificar se as migrations estão aplicadas.
5. Validar a persistência dos dados após um novo deployment.

Objetivo atual: apresentar os resultados de cada teste e, caso tudo esteja funcionando, considerar concluída a etapa de infraestrutura e apresente o planejamento da próxima funcionalidade do MVP.

### Encerramento da etapa de infraestrutura
[24/11/2026 9:55]

A fundação da aplicação foi concluída e validada em ambiente de produção. A aplicação foi publicada na Vercel, conectada ao banco remoto Turso e teve sua migration inicial aplicada com sucesso.

Durante a publicação, ocorreu um problema de configuração na Vercel: as opções de framework e diretório raiz não haviam sido salvas corretamente. Como consequência, a aplicação retornava erros 404. O problema foi identificado a partir do relatório do agente e corrigido manualmente, mediante ajuste das configurações e realização de um novo deployment.

Após a correção, foram validados o acesso à página inicial, o endpoint de health check, a conexão com o banco remoto e a persistência de um registro após um novo deployment.

A infraestrutura foi considerada concluída, mas o produto ainda não possuía funcionalidades de negócio. A próxima etapa será a implementação da autenticação administrativa, necessária para proteger as operações de gerenciamento de eventos.

## Etapa [3] — [Implementação da autenticação administrativa]
[24/11/2026 10:28 - 127k tokens]

### Arquivos modificados

| Arquivo | Alteração |
| --- | --- |
| `app/package.json` | `iron-session@^9.1.1` e `engines.node >=22.13.0` |
| `app/package-lock.json` | Lockfile atualizado |
| `app/src/lib/session.ts` | Novo módulo de sessão administrativa |
| `app/tests/auth.test.ts` | 13 testes unitários de autenticação |

### Testes executados

| Comando | Resultado |
| --- | --- |
| `npm test` | 20 testes passando (13 de autenticação + 7 de banco) |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou |

Cobertura adicionada: configuração do cookie, Secure em produção, segredo ausente/curto, senha ausente, comparação segura com tamanhos diferentes, round-trip da sessão, destroy(), cookie adulterado, cookie expirado e marca de autenticação gravada no cookie.

## Etapa [4] — [Implementação do CRUD de eventos]

[24/11/2026 10:42 - 160k tokens]

| Arquivo | Alteração |
| --- | --- |
| `app/src/app/api/auth/login/route.ts` | Novo POST de login |
| `app/src/app/api/auth/logout/route.ts` | Novo POST de logout |
| `app/src/app/login/page.tsx` | Nova página de login responsiva em português |
| `app/tests/auth-routes.test.ts` | 7 testes das rotas de login/logout |
| `app/vitest.config.mts` | Alias `@` para permitir testar os Route Handlers |

### Testes executados

 | Verificação | Resultado |
 | --- | --- |
 | `npm test` | 27 testes passando (13 de sessão + 7 de rotas + 7 de banco) |
 | `npm run typecheck` | Passou |
 | `npm run lint` | Passou |
 | `npm run build` | Passou; rotas `/login`, `/api/auth/login` e `/api/auth/logout` geradas como dinâmicas |

## Etapa [5] — [Login e logout administrativos]

[24/11/2026 11:08 - 84k tokens]

- **Dupla validação:** o proxy.ts faz a proteção preliminar, enquanto /admin verifica novamente a sessão no servidor.

- **Sessão inválida:** cookies adulterados ou expirados não concedem acesso.

- **Open redirect:** o agente testou e descartou redirecionamentos externos.

- **Logout:** a sessão é encerrada e o acesso posterior à área administrativa é bloqueado.

- **Testes:** 40 testes passando, com cobertura distribuída entre sessão, rotas, proxy e página administrativa.

- **Build:** concluído com o matcher /admin/:path* confirmado no manifest.

Até agora:

O agente implementou autenticação em três etapas incrementais.
- A primeira etapa foi a implementação da biblioteca de sessão.
- A segunda etapa foi a implementação das rotas de login e logout.
- A terceira etapa foi a implementação do CRUD de eventos.

Foram necessários testes específicos para detectar adulteração de cookies e comportamento de expiração. Houve validação manual além dos testes automatizados.

### Registro individual — Sincronização entre GitHub e Vercel

**Período:** 24–25/11/2026  
**Atividade:** Configuração da integração entre repositórios GitHub e deploy automático na Vercel.

Durante a configuração do deploy, identifiquei um problema relacionado à origem do código utilizado pela Vercel. O repositório conectado à plataforma era um clone privado criado durante a importação do projeto, pertencente à minha conta pessoal. Esse clone possuía uma branch `main` com um histórico diferente da branch `lorenzo`, utilizada no repositório original do grupo. Consequentemente, os commits enviados para o repositório original não eram refletidos automaticamente no projeto publicado.

**Intervenções manuais e resolução**

Inicialmente, precisei verificar os repositórios e seus históricos para entender a divergência. Adicionei o clone como um segundo remoto Git e tentei enviar a branch `lorenzo` diretamente para a `main`. A operação foi rejeitada pelo Git por causa de uma divergência de histórico (*non-fast-forward*).

Após identificar que o clone continha apenas uma versão desatualizada do projeto, decidi substituir seu histórico pelo da branch `lorenzo`. Para isso, utilizei `git push --force-with-lease`, preservando a branch original e atualizando a `main` do clone.

Mesmo após essa sincronização, um redeploy na Vercel continuou utilizando inicialmente o commit antigo. Foi necessário investigar manualmente a configuração da integração. Verifiquei os hashes dos commits, confirmei que o código atualizado estava presente no GitHub e revisei as configurações do projeto na Vercel, incluindo o repositório conectado e a branch de produção. Depois, criei um novo deployment baseado diretamente na branch `main`. Essa implantação utilizou o commit correto e concluiu o build com sucesso.

**Automação e novo problema encontrado**

Com a publicação funcionando, configurei um workflow do GitHub Actions para automatizar a transferência dos commits da branch `lorenzo` para a `main` do clone. A primeira execução falhou porque o token de acesso pessoal utilizado pela automação não possuía permissão para criar ou atualizar arquivos de workflows no repositório de destino.

O log da execução indicou explicitamente a ausência do escopo `workflow`. Analisei a mensagem de erro, identifiquei a permissão necessária e atualizei o token, adicionando a permissão `Workflows: Read and write`, além da permissão de escrita em conteúdo já configurada. Também atualizei o secret `VERCEL_CLONE_TOKEN` no repositório original e executei novamente o workflow.

Na nova execução, a sincronização foi concluída. Comparei os hashes de `origin/lorenzo` e `vercel-clone/main` e confirmei que eram idênticos. A partir desse momento, os commits enviados para a branch `lorenzo` passaram a ser replicados automaticamente na `main` do clone, acionando os deployments de produção da Vercel.

**Observações sobre a participação humana**

Embora a automação tenha sido implementada com auxílio do agente, a resolução exigiu intervenções manuais em diferentes etapas: configuração dos remotos, análise do histórico Git, decisão de substituir a branch do clone, revisão das configurações de deploy, criação e ajuste de credenciais e interpretação dos logs de falha.

O episódio demonstrou que a geração de um workflow funcional não garante, por si só, que a integração esteja operacional. Foi necessário compreender as relações entre os repositórios, o comportamento dos deployments e o modelo de permissões do GitHub para identificar e corrigir os problemas.

**Resultado:** sincronização automática entre `lorenzo` e `main` funcionando, com hashes idênticos e integração com os deployments de produção da Vercel.

**Dados não registrados:** duração total da atividade e custo associado ao uso do agente não foram mensurados.

Etapa [6] — [Validação do deploy e testes de persistência de dados]

[28/11/2026 14:18]

### Encerramento da autenticação administrativa (RF07)

**Data:** 28/11/2026

#### Validação em produção

A autenticação foi validada na aplicação publicada na Vercel, conectada ao Turso:

- `GET /login` respondeu HTTP 200 e exibiu o formulário com o campo `senha`.
- Credenciais incorretas foram rejeitadas com HTTP 303 para `/login?erro=1`, sem emissão do cookie `admin_session`.
- O login com a credencial administrativa disponível em `app/.env.local` foi aceito e redirecionou com HTTP 303 para `/admin`. Nenhum valor de senha ou cookie foi exibido ou registrado.
- O cookie `admin_session` foi emitido com `HttpOnly`, `Secure`, `SameSite=lax` (equivalente a `Lax`), `Path=/` e `Max-Age=28740` (oito horas menos um minuto).
- `/admin` sem sessão, com cookie inválido ou adulterado redirecionou com HTTP 303 para `/login`; com sessão válida respondeu HTTP 200.
- O logout respondeu HTTP 303 para `/login` e emitiu o cookie com `Max-Age=0`; o acesso posterior sem cookie foi bloqueado.
- O reenvio de um cookie capturado antes do logout continuou permitindo acesso a `/admin` (HTTP 200), até a expiração natural do selo.

#### Limitação arquitetural identificada

O `iron-session` mantém os dados da sessão em um cookie assinado e criptografado, sem estado persistido no servidor. Por isso, `sessao.destroy()` apenas orienta o navegador a apagar o cookie; cópias previamente obtidas continuam criptograficamente válidas até o fim do TTL configurado, de até oito horas. Não há revogação individual de sessões no servidor.

#### Decisão humana

Após avaliar a complexidade e o escopo do MVP, o responsável pelo projeto decidiu aceitar essa limitação. A revogação individual de sessões foi considerada fora do escopo atual e não será implementada nesta etapa.

#### Intervenções do agente e do responsável

- **Agente:** inspecionou os testes de autenticação; adicionou o teste automatizado do cenário de senha correta com `SESSION_SECRET` ausente; executou `npm run typecheck`, `npm run lint`, `npm test` e `npm run build`; realizou os testes HTTP de validação em produção sem alterar dados, código ou configuração.
- **Responsável pelo projeto:** decidiu aceitar a limitação de sessão stateless; deve confirmar manualmente as variáveis de ambiente na Vercel e avaliar se é intencional que a senha local e a de produção sejam iguais.
- **Verificação manual pendente na Vercel:** confirmar no projeto `trabalhofinal`, em Settings → Environment Variables, a existência de `ADMIN_PASSWORD` e `SESSION_SECRET`, ambas configuradas para Production, e que `SESSION_SECRET` tem no mínimo 32 caracteres. Os valores não devem ser exibidos, copiados ou registrados.

#### Teste automatizado adicionado

Em `app/tests/auth-routes.test.ts`, foi adicionado o caso "falha fechado quando SESSION_SECRET está ausente com a senha correta": com `ADMIN_PASSWORD` válida e senha correta, a ausência de `SESSION_SECRET` faz o login retornar HTTP 303 para `/login?erro=2`, sem emitir cookie de sessão. O erro de configuração é registrado no servidor, sem expor a senha ou o segredo.

#### Verificações locais

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Passou |
| `npm run lint` | Passou |
| `npm test` | 41 testes passando (5 arquivos) |
| `npm run build` | Passou; rotas e Proxy (Middleware) confirmados |

Nenhuma revogação de sessão foi implementada. Nenhuma alteração foi feita em `session.ts`, `src/proxy.ts`, nas rotas de autenticação, no TTL, no schema do banco, em migrations, seeds, Turso, variáveis da Vercel ou deploy.

## Etapa 6 — Implementação do RF01: criação e edição de eventos

### Objetivo

Implementar o requisito funcional RF01, permitindo que o administrador cadastre, visualize e edite eventos acadêmicos por meio da área administrativa da aplicação.

### Implementação realizada

O agente implementou as seguintes funcionalidades:

- Listagem administrativa de eventos em `/admin`, apresentando nome, período, carga horária, local, responsável e status de publicação.
- Formulário de criação de eventos em `/admin/eventos/novo`.
- Formulário de edição em `/admin/eventos/[id]/editar`.
- Reutilização do mesmo componente de formulário para criação e edição.
- Validação dos dados no navegador e validação adicional no servidor utilizando Zod.
- Persistência das operações por meio de Server Actions e Drizzle ORM.
- Revalidação dos caminhos após as operações e apresentação de mensagens de sucesso ou erro.
- Verificação da sessão administrativa nas operações de escrita.

### Decisões e aspectos técnicos

A implementação respeitou a arquitetura existente, utilizando Server Components para consultas e Server Actions para operações de escrita.

A lógica relacionada aos eventos foi organizada principalmente em `src/lib/eventos.ts`, enquanto a proteção compartilhada das páginas administrativas foi organizada em `src/lib/admin.ts`.

A edição preserva o identificador do evento, sua data de criação, o status de publicação e as inscrições relacionadas. Identificadores inválidos ou inexistentes recebem tratamento adequado, com resposta 404 na página de edição e mensagem de erro na ação correspondente.

Não foi necessário modificar o schema do banco de dados, criar migrations, executar seeds ou instalar novas dependências.

Embora a listagem administrativa apresente o status de publicação, as operações de publicar e despublicar não foram implementadas nesta etapa, permanecendo no escopo do RF02.

### Testes e validação

Foram executadas as seguintes verificações:

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | Aprovado |
| `npm run lint` | Aprovado |
| `npm test` | 59 testes aprovados em 7 arquivos |
| `npm run build` | Aprovado |
| Smoke E2E com SQLite temporário | Aprovado |

O teste de ponta a ponta verificou o fluxo de autenticação, listagem, criação, edição, persistência dos dados e tratamento de eventos inexistentes.

A quantidade total de testes passou de 41, ao final do RF07, para 59 após a implementação do RF01.

### Intervenção do agente e supervisão humana

O agente realizou a inspeção da estrutura existente, implementou as funcionalidades, adicionou os testes e atualizou a documentação do projeto.

A implementação foi delimitada ao RF01, sem avançar para publicação de eventos, inscrições, controle de presença ou emissão de certificados.

A validação foi realizada utilizando SQLite temporário, sem necessidade de utilizar o banco de produção.

### Resultado

O RF01 foi considerado concluído. O administrador agora consegue cadastrar, visualizar e editar eventos pela área administrativa.

Não foram realizados commits, pushes ou deploys. Também não houve escritas no Turso, alterações nas variáveis de ambiente

## Etapa 7 — Implementação do RF02: publicação e despublicação de eventos

### Objetivo

Implementar o requisito funcional RF02, permitindo que o administrador controle a publicação e a despublicação dos eventos cadastrados.

### Implementação realizada

O agente implementou as operações de publicação e despublicação na área administrativa.

A função `definirPublicacaoEvento` foi responsável por alterar exclusivamente o campo `publicado` no banco de dados.

Foram implementadas as operações `publicarEvento` e `despublicarEvento`, utilizando Server Actions, com:

- Verificação da sessão administrativa;
- Validação do identificador do evento;
- Tratamento de erros;
- Persistência por meio do Drizzle ORM;
- Revalidação do caminho `/admin`;
- Comportamento idempotente.

Na interface administrativa, foram adicionados botões de publicação e despublicação, com indicação do estado de envio e mensagens de sucesso ou erro.

A listagem continua apresentando o status de cada evento, permitindo identificar quais estão publicados e quais permanecem não publicados.

### Decisões técnicas

A implementação preservou a separação entre os requisitos RF01 e RF02.

As operações de publicação e despublicação alteram somente o campo `publicado`, preservando os demais dados cadastrais e as inscrições relacionadas ao evento.

Não foram necessárias alterações no schema do banco, migrations ou instalação de novas dependências.

### Testes e validação

Foram adicionados 11 novos testes, elevando a suíte de testes de 59 para 70 testes, distribuídos em 7 arquivos.

As verificações executadas foram:

| Verificação | Resultado |
|---|---|
| Typecheck | Aprovado |
| Lint | Aprovado |
| Testes automatizados | 70 testes aprovados |
| Build | Aprovado |
| Smoke E2E de publicação e despublicação | Aprovado |

O teste de ponta a ponta verificou o funcionamento das operações de publicação e despublicação.

### Intervenção do agente e supervisão humana

O agente realizou a implementação das operações, a atualização da interface administrativa, a inclusão dos testes e a atualização do README.

A implementação permaneceu restrita ao RF02, sem avançar para a listagem pública ou as inscrições de participantes.

### Resultado

O RF02 foi considerado concluído. O administrador agora consegue publicar e despublicar eventos pela área administrativa.

Não foram realizados commits, pushes ou deploys. Não houve escritas no banco Turso nem alterações no ambiente de produção.

### Próxima etapa

A próxima iteração será dedicada ao RF03 — listagem pública de eventos, permitindo que visitantes visualizem os eventos disponibilizados pelo administrador.

## Etapa 8 — Implementação da RF03: Listagem pública de eventos

**Objetivo:** implementar uma página pública para consulta dos eventos publicados, sem necessidade de autenticação, permitindo que visitantes visualizem suas principais informações.

**Implementação:** foi criada a rota `/eventos`, implementada como Server Component e acessível sem login. A página apresenta somente eventos cujo campo `publicado` esteja definido como `true`, exibindo nome, período de realização, carga horária, local e responsável. Também foi implementado um estado vazio para situações em que não existem eventos publicados.

**Decisões técnicas:**
- Criação da função `listarEventosPublicados`, responsável por consultar exclusivamente os eventos publicados.
- Ordenação dos resultados por data de início e identificador.
- Utilização de `dynamic = "force-dynamic"` para garantir que a listagem seja renderizada dinamicamente.
- Revalidação das rotas `/admin` e `/eventos` nas operações de criação, edição, publicação e despublicação.
- Reutilização da função `definirPublicacaoEvento` nos testes de integração com a RF02.
- Nenhuma alteração no schema do banco de dados ou inclusão de novas dependências.

**Testes e validações:** foram adicionados oito testes, totalizando 78 testes distribuídos em oito arquivos. As verificações contemplaram a consulta de eventos publicados, exclusão de eventos não publicados, ordenação, estado vazio, preservação dos dados e integração com as operações de publicação e despublicação da RF02.

Também foram executados `npm run typecheck`, `npm run lint`, `npm test` e `npm run build`, todos concluídos com sucesso. O smoke test, realizado utilizando SQLite temporário, confirmou o comportamento esperado da listagem após diferentes operações de publicação e despublicação.

**Intervenções humanas:** conforme o relatório da implementação, não foram necessárias intervenções humanas durante a execução dessa etapa. Nenhum arquivo do diretório `registros/` foi alterado pelo agente.

**Ambiente e entrega:** os testes foram realizados localmente, sem escritas no banco remoto Turso. Não foram realizados deploy, commit ou push.

**Resultado:** RF03 concluído e validado. A aplicação agora disponibiliza uma listagem pública de eventos publicados, integrada ao mecanismo administrativo de publicação implementado na RF02.

**Próxima etapa:** iniciar a RF04 — Inscrição de participantes.

## Etapa 9 — Implementação da RF04: Inscrição de participantes

**Objetivo:** implementar o fluxo público de inscrição de participantes em eventos acadêmicos publicados, permitindo que visitantes realizem inscrições sem necessidade de autenticação.

**Implementação:** foi criada a página pública `/eventos/[id]`, responsável por apresentar os dados do evento selecionado e disponibilizar o formulário de inscrição. A listagem pública `/eventos` também foi modificada para incluir links para as páginas individuais dos eventos.

A operação de inscrição foi implementada por meio de uma Server Action, que consulta novamente o evento no servidor antes de permitir a persistência. Dessa forma, somente eventos existentes e publicados aceitam inscrições. Após o envio bem-sucedido, a aplicação apresenta uma confirmação ao participante.

**Decisões técnicas:**
- Utilização de Server Components para a apresentação da página de detalhes.
- Utilização de Server Actions para processar as inscrições.
- Reconsulta do evento no servidor para verificar sua existência e situação de publicação, sem confiar exclusivamente nos dados enviados pelo cliente.
- Persistência dos dados do participante associados ao evento correspondente.
- Criação da migration `0001` para tornar o campo `codigo_certificado` nullable, permitindo registrar inscrições sem antecipar a implementação da geração de códigos de certificados, prevista para a RF06.
- Preservação dos dados e índices existentes na alteração da estrutura do banco.
- Manutenção da validação específica de inscrições duplicadas por e-mail fora do escopo desta etapa, deixando essa regra para a RF05.

**Testes e validações:** ao final da implementação, o projeto contabilizou 103 testes automatizados, todos passando. Também foram executados `npm run typecheck`, `npm run lint` e `npm run build`, sem erros.

Foi realizado um smoke test E2E com uma requisição POST real, utilizando ambiente local, para verificar o fluxo de inscrição e sua integração com a persistência dos dados.

**Intervenções humanas:** não foram informadas intervenções humanas durante a implementação. O relatório indica que o diretório `registros/` permaneceu intacto durante a execução do agente.

**Ambiente e entrega:** a migration foi preparada no projeto, sem execução de alterações no banco remoto Turso. Não foram realizados deploy, commit ou push.

**Resultado:** RF04 concluído. A aplicação agora permite consultar os detalhes de eventos publicados e realizar inscrições públicas, com persistência no banco e confirmação ao participante.

**Próxima etapa:** iniciar a RF05 — Validação de inscrições e prevenção de duplicidade de e-mail por evento.

## Etapa 10 — Implementação da RF05: Validação de inscrições e prevenção de duplicidade

**Objetivo:** aprimorar o fluxo de inscrições implementado na RF04, adicionando validações dos dados e impedindo que um participante realize mais de uma inscrição no mesmo evento utilizando o mesmo endereço de e-mail.

**Implementação:** foram modificados `src/lib/inscricoes.ts` e `src/app/eventos/[id]/actions.ts`.

A lógica de domínio passou a normalizar os endereços de e-mail com `trim().toLowerCase()` antes da validação, consulta e persistência. Também foram adicionados limites de comprimento para os campos de nome, e-mail e instituição.

Foi implementada a verificação de inscrições existentes considerando o identificador do evento e o e-mail normalizado. Quando uma duplicidade é identificada, a aplicação retorna uma mensagem específica no campo de e-mail, informando que já existe uma inscrição com aquele endereço para o evento.

**Decisões técnicas:**
- Reutilização do índice único existente no banco, baseado na combinação entre `evento_id` e `lower(email)`.
- Ausência de necessidade de uma nova migration, pois a restrição de unicidade já estava presente no schema e nas migrations anteriores.
- Verificação prévia de duplicidade na aplicação.
- Tratamento de conflitos de unicidade durante a inserção, protegendo o fluxo contra condições de corrida entre requisições simultâneas.
- Preservação do comportamento da RF04 para inscrições válidas e eventos publicados.

**Testes e validações:** o projeto passou a contabilizar 111 testes automatizados, todos aprovados. Também foram executados `npm run typecheck`, `npm run lint` e `npm run build`, sem erros.

O smoke test local confirmou que a primeira inscrição foi realizada com sucesso, retornando HTTP 303, enquanto uma segunda tentativa com o mesmo e-mail para o mesmo evento foi bloqueada.

**Intervenções humanas:** não foram informadas intervenções humanas durante a implementação.

**Ambiente e entrega:** a implementação foi validada localmente. Não houve escritas no banco remoto Turso, deploy, commit ou push. Nenhuma alteração foi realizada no diretório `registros/`.

**Resultado:** RF05 concluído. O fluxo de inscrições agora valida os dados recebidos e impede inscrições duplicadas por e-mail dentro do mesmo evento, permitindo que o mesmo endereço seja utilizado em eventos diferentes.

**Próxima etapa:** iniciar a RF06 — Geração de código único de certificado.

## Etapa 11 — Implementação da RF06: Geração de código único de certificado

**Objetivo:** implementar a geração automática de códigos únicos de certificado para cada nova inscrição realizada na aplicação.

**Implementação:** foi criado o módulo `src/lib/codigos-certificado.ts`, responsável pela geração dos códigos utilizando `randomBytes`, da biblioteca `node:crypto`.

O formato adotado foi `CERT-` seguido de 32 caracteres hexadecimais maiúsculos, totalizando 37 caracteres e oferecendo 128 bits de entropia.

A função `criarInscricao`, localizada em `src/lib/inscricoes.ts`, foi modificada para gerar o código no servidor e persistir o valor junto aos demais dados da inscrição, na mesma operação de inserção.

**Decisões técnicas:**

- Utilização de `randomBytes` como fonte criptograficamente segura de aleatoriedade.
- Geração de códigos sem informações pessoais, identificadores sequenciais ou timestamps.
- Reutilização do índice único `inscricoes_codigo_certificado_unique`, já existente nas migrations anteriores.
- Implementação de até cinco tentativas em caso de colisão de códigos.
- Refinamento do tratamento de conflitos para distinguir duplicidade de e-mail de colisão de código de certificado.
- Garantia de que o cliente não possa determinar o código enviado ao banco.
- Preservação de inscrições históricas cujo campo `codigo_certificado` possui valor `NULL`.

Não foi necessária a criação de uma nova migration. Também não foi executado backfill remoto dos registros históricos.

**Testes e validações:** o projeto passou a contabilizar 121 testes automatizados, todos aprovados. Também foram executados `npm run lint`, `npm test` e `npm run build`, sem erros.

O smoke test, realizado com banco temporário, confirmou a geração de códigos distintos, o bloqueio de inscrições duplicadas, a recusa de inscrições em eventos não publicados e a rejeição de códigos duplicados diretamente pelo SQLite.

**Intervenções humanas:** não foram informadas intervenções humanas durante a implementação.

**Ambiente e entrega:** a implementação foi validada localmente. Não houve alterações no banco remoto, deploy ou commit. Nenhum backfill foi executado em produção.

**Resultado:** RF06 concluído. Cada nova inscrição válida passa a receber automaticamente um código único de certificado, persistido junto aos dados do participante.

**Próxima etapa:** iniciar a RF08 — Listagem administrativa de participantes.

## Etapa 12 — Implementação da RF08: Listagem administrativa de participantes

A implementação da RF08 foi concluída, permitindo que o administrador autenticado consulte os participantes inscritos em cada evento.

A funcionalidade foi implementada na rota /admin/eventos/[id]/inscricoes, com acesso protegido pela autenticação administrativa já existente. A página apresenta informações do evento, o total de inscritos e, para cada participante, nome, e-mail, instituição e data de inscrição. Quando a instituição não é informada, é exibida a indicação “Não informada”.

A consulta foi implementada em src/lib/inscricoes.ts, filtrando as inscrições pelo identificador do evento e ordenando os resultados pela data de inscrição e pelo identificador, garantindo uma ordem consistente. Também foi adicionado, ao painel administrativo, um link para acessar os participantes de cada evento.

A implementação manteve a funcionalidade como somente leitura: não foram realizadas alterações no banco de dados, nem adicionadas migrações. Dados relacionados à emissão de certificados e ao controle de presença não foram incluídos na listagem.

Foram adicionados 17 testes automatizados, totalizando 138 testes aprovados em 16 arquivos. Também foram executados os procedimentos de verificação de tipos, lint e build. Por fim, foram realizados testes de integração com SQLite temporário, verificando autenticação, listagem de participantes, ordenação, separação entre eventos, estado vazio, tratamento de eventos inexistentes e compatibilidade com o fluxo público de inscrição.

A implementação foi validada localmente. Não foram realizadas gravações no Turso, migrações remotas, deploy, commit ou push.

## Etapa 13 — Implementação da RF09: Controle de presença

A implementação da RF09 foi concluída, permitindo que o administrador registre e remova a presença dos participantes inscritos em cada evento.

Foi criada a função de domínio `definirPresenca`, responsável por atualizar os campos `presente` e `presente_em` na mesma operação. Ao marcar a presença, o sistema registra a data e o horário em formato ISO 8601. Ao remover a presença, o estado é atualizado para `false` e o campo temporal recebe `NULL`.

Também foram implementadas as Server Actions `marcarPresenca` e `removerPresenca`, com validação da sessão administrativa e dos identificadores do evento e da inscrição. A atualização é restrita ao evento correspondente, impedindo alterações em inscrições pertencentes a outros eventos.

A interface administrativa da RF08 foi adaptada para apresentar o estado da presença, a data e o horário do registro e a ação correspondente para cada participante. Foram adicionadas mensagens de feedback para as operações.

Não foi necessária uma nova migration, pois os campos `presente` e `presente_em`, assim como a restrição de consistência entre eles, já existiam no schema e nas migrações anteriores.

Foram adicionados testes de domínio, Server Actions e interface, totalizando **152 testes aprovados em 17 arquivos**. Também foram executados typecheck, lint e build, todos sem erros.

Por fim, foram realizados testes de integração com SQLite temporário, verificando a marcação e remoção de presença, o isolamento entre eventos, o bloqueio de operações sem sessão administrativa, o tratamento de eventos inexistentes e a continuidade do fluxo público de inscrições.

A validação foi realizada localmente, sem gravações no Turso ou execução de migrações remotas. Não foram realizados commit ou deploy, e o arquivo de diário permaneceu intocado durante a implementação.

**Resultado:** RF09 concluída. A próxima funcionalidade prevista é a RF10, referente à geração de certificados em PDF para participantes com presença registrada.

## Etapa — Implementação da RF10: Geração de certificados PDF

A implementação da RF10 foi concluída, permitindo que o administrador gere certificados em PDF para participantes que possuem presença registrada em determinado evento.

Foi adicionada a rota administrativa `GET /admin/eventos/[id]/inscricoes/[inscricaoId]/certificado`, responsável por validar a sessão administrativa, os identificadores do evento e da inscrição, a presença do participante e a disponibilidade do código de certificado.

A geração dos documentos foi implementada utilizando a biblioteca `pdf-lib`. Os certificados são produzidos sob demanda, em memória, no formato A4 paisagem, sem armazenamento de arquivos e sem alterações nos dados do banco de dados.

O documento utiliza informações já existentes nas tabelas de eventos e inscrições, incluindo nome do participante, instituição quando informada, nome e período do evento, carga horária, local, responsável, data e horário da presença e código único do certificado.

A consulta dos dados foi implementada com um único `INNER JOIN` entre inscrições e eventos, filtrando simultaneamente pelo identificador do evento e da inscrição. Também foram implementadas respostas HTTP específicas para situações de recurso inexistente (404), ausência de presença (403), código de certificado indisponível (409) e falhas internas (500).

Na listagem administrativa de participantes, foi adicionado o indicador `certificadoDisponivel`, calculado conforme a presença registrada e a existência de um código de certificado. A interface apresenta o link “Baixar certificado” somente para participantes elegíveis, sem expor o código na listagem.

Não foram necessárias alterações no schema ou novas migrations. A geração do PDF é exclusivamente de leitura e não modifica os dados das inscrições.

Foram adicionados testes para a consulta dos dados, geração do PDF e comportamento da rota. A suíte completa totalizou **173 testes aprovados em 19 arquivos**. Também foram executados typecheck, lint e build, todos concluídos com sucesso.

O smoke test com SQLite temporário confirmou a validade do PDF, suas dimensões A4 (842 × 595 pontos), a preservação dos acentos portugueses nos textos testados por meio do `pdftotext`, os cabeçalhos HTTP e os diferentes cenários de autorização e elegibilidade. Também foi confirmado que os dados das inscrições permanecem inalterados após os downloads.

A auditoria de dependências de produção (`npm audit --omit=dev`) não identificou vulnerabilidades. A auditoria completa apontou cinco vulnerabilidades em dependências de desenvolvimento, sendo uma crítica em `cross-spawn` e quatro moderadas em `esbuild` e `drizzle-kit`, que não foram corrigidas nesta etapa por exigirem alterações de versão.

Como limitações, a fonte padrão Helvetica utiliza codificação WinAnsi, fazendo com que caracteres fora de sua cobertura sejam substituídos por `?`. Além disso, inscrições históricas sem código de certificado não podem gerar documentos, e textos muito longos podem se aproximar da margem inferior do layout. A data e o horário da presença continuam sendo apresentados em UTC, seguindo o padrão adotado na RF09.

A validação foi realizada localmente, sem escrita no Turso, deploy, commit ou push. O arquivo de diário permaneceu intocado durante a implementação.

**Resultado:** RF10 concluída. A próxima funcionalidade prevista é a RF11, referente à consulta pública de certificados por código.

# Validação integrada do MVP — Pós-RF11

## Objetivo

Após concluir a implementação das RF01–RF11, foi realizada uma validação integrada para verificar o funcionamento conjunto dos requisitos e identificar possíveis regressões antes de iniciar a publicação do sistema.

A validação foi executada localmente, utilizando um banco SQLite temporário, sem realizar operações no Turso ou modificar o ambiente de produção.

## Procedimentos realizados

Foi executado um fluxo completo de utilização do sistema:

1. Autenticação administrativa.
2. Criação e publicação de um evento.
3. Consulta do evento na página pública.
4. Inscrição de um participante.
5. Verificação da geração e persistência do código de certificado.
6. Tentativa de inscrição duplicada, utilizando variação entre letras maiúsculas e minúsculas no e-mail.
7. Consulta administrativa dos participantes.
8. Marcação de presença.
9. Geração e verificação do PDF do certificado.
10. Consulta pública da autenticidade do certificado.
11. Remoção e posterior restauração da presença, verificando os efeitos sobre a consulta pública e a geração do PDF.

Também foram executados cenários adicionais envolvendo eventos não publicados, inscrições em eventos diferentes, isolamento dos participantes, proteção das rotas administrativas, validação de dados, preservação das inscrições durante a edição de eventos e integridade do banco de dados.

## Resultados

A validação integrada apresentou **190 checks aprovados, sem reprovações**.

A suíte automatizada também foi executada com sucesso, totalizando 193 testes em 22 arquivos.

As verificações técnicas apresentaram os seguintes resultados:

- `npm test`: 193 testes aprovados.
- `npm run typecheck`: aprovado.
- `npm run lint`: aprovado.
- `npm run build`: aprovado.
- `PRAGMA integrity_check`: resultado `ok`.
- `PRAGMA foreign_key_check`: nenhuma violação encontrada.

O PDF gerado foi validado quanto à estrutura, dimensões, cabeçalhos e conteúdo esperado.

Os testes demonstraram que a remoção da presença invalida a consulta pública do certificado e impede a geração do PDF, enquanto a remarcação da presença restaura ambas as funcionalidades.

## Problemas e intervenções

Não foram identificados defeitos funcionais no produto.

Durante a execução, foram necessários ajustes no script temporário de validação (`validar_mvp.py`), relacionados ao envio de cookies em HTTP local, comparações de resultados e identificação de rotas. Esses ajustes foram realizados exclusivamente no harness de testes, sem modificar o código-fonte da aplicação.

Também foram registrados avisos `Missing origin header` durante algumas requisições locais, sem impacto funcional.

## Preservação do ambiente

A validação respeitou as restrições estabelecidas:

- Nenhuma operação foi realizada no Turso.
- Nenhuma migration ou alteração de schema foi executada.
- Nenhum arquivo do código-fonte foi modificado.
- O arquivo `registros/registro_lorenzo.md` permaneceu inalterado durante a execução da validação.
- O `.env.local` permaneceu inalterado.
- Nenhum commit, push ou deploy foi realizado.
- O estado do Git permaneceu limpo, com HEAD em `8d5c9c4` (RF11).
- O servidor de testes foi encerrado e a porta 3110 foi liberada.

## Limitações e conclusão

A validação foi exclusivamente local. Portanto, ainda não foram verificadas as condições reais de execução em HTTPS, Vercel ou Turso.

A auditoria das dependências de desenvolvimento também não foi repetida nesta etapa, permanecendo os riscos anteriormente documentados.

Com os resultados obtidos, as RF

### Fase 2 — Backup e aplicação da migração no Turso

Antes de aplicar a migração pendente no banco de dados de produção, foi realizado um backup lógico do banco remoto, acompanhado de um manifesto com informações sobre sua estrutura e integridade. O backup foi restaurado em uma instância SQLite temporária e submetido a 25 verificações, todas aprovadas. Foram conferidos o esquema, as tabelas, os índices, as restrições, os registros e a integridade referencial.

A comparação confirmou que havia apenas uma migração pendente (`0001_omniscient_mysterio.sql`). Após a validação do backup, a migração foi aplicada com sucesso por meio de `npm run db:migrate`.

Na verificação posterior, a coluna `codigo_certificado` passou a aceitar valores nulos, conforme esperado pela implementação atual. Também foram conferidos os índices únicos, as chaves estrangeiras e as restrições da tabela de inscrições. O banco apresentou resultado positivo em `integrity_check`, sem violações em `foreign_key_check`.

O registro de evento preexistente foi preservado, sem alterações. Nenhuma inscrição foi criada, modificada ou removida durante essa etapa. Não foram realizadas alterações no código da aplicação, no repositório ou no deploy.

### Fase 4 — Testes funcionais em produção

Com a migração aplicada, foram realizados testes de fumaça no ambiente de produção, utilizando registros sintéticos e uma rotina de limpeza controlada.

Foram aprovados os 25 testes executados. A validação contemplou as rotas públicas e de saúde da aplicação, autenticação e logout administrativo, bloqueio de acesso às rotas protegidas, criação e publicação de eventos, inscrição de participantes, prevenção de inscrições duplicadas, listagem administrativa, registro de presença, geração de certificados em PDF e consulta pública de autenticidade.

Também foi verificado o comportamento relacionado à presença: um certificado podia ser consultado publicamente e gerado em PDF quando o participante estava marcado como presente. Após a remoção da presença, tanto a consulta pública quanto a geração do PDF passaram a bloquear o certificado, e o comportamento foi validado novamente após o registro da presença.

Ao final, os registros sintéticos utilizados nos testes foram removidos. O banco permaneceu com um evento e nenhuma inscrição, preservando o evento preexistente. A integridade do banco continuou válida, sem violações de chaves estrangeiras ou resíduos dos dados de teste.

Durante os testes, foram criados e removidos registros adicionais para calibração. Por isso, os contadores internos `sqlite_sequence` avançaram para 7 eventos e 3 inscrições, embora esses registros não estejam mais presentes nas tabelas. Esse comportamento é esperado em tabelas com `AUTOINCREMENT` e não representa inconsistência dos dados.

As evidências dos testes foram armazenadas em:

- `SMOKE_PROD_20261203_173021-results.json`
- `SMOKE_PROD_20261203_173021-certificado.pdf`

O repositório permaneceu limpo, no commit `be57c06`. Não foram realizados novos commits, pushes, deploys ou alterações de configuração durante a validação.

### Resultado

Ao final dessas etapas, o MVP apresentou funcionamento satisfatório nos testes funcionais executados diretamente em produção. A migração do banco foi aplicada e validada, e os principais fluxos da aplicação foram exercitados com sucesso.

Uma limitação permaneceu relacionada à observabilidade da infraestrutura: a ferramenta utilizada para a validação não possuía autenticação para consultar diretamente o painel da Vercel. Portanto, não foi possível realizar uma verificação independente do projeto, do domínio associado e das variáveis de ambiente pelo painel. Essas configurações haviam sido confirmadas anteriormente na interface pelo usuário, mas a limitação de acesso deve ser considerada ao documentar o processo de validação.

Não foram identificadas pendências funcionais que exigissem novas alterações no código ou no banco de dados ao término desta etapa.

# Registro final — Desenvolvimento e validação do MVP

## 1. Conclusão do desenvolvimento

O desenvolvimento do MVP da plataforma de organização da Semana Acadêmica foi concluído, contemplando os requisitos funcionais RF01 a RF11.

A aplicação permite o gerenciamento de eventos, publicação e consulta pública, inscrição de participantes, prevenção de duplicidades, controle de presença, geração de certificados em PDF e consulta pública de autenticidade. Também foi implementado um mecanismo de autenticação para proteger as funcionalidades administrativas.

A solução foi construída utilizando Next.js, TypeScript, Tailwind CSS, Drizzle ORM, SQLite/libSQL e Turso, com implantação na Vercel. A infraestrutura foi mantida relativamente simples, priorizando uma aplicação integrada em vez de introduzir serviços e componentes adicionais que não eram necessários para o escopo do MVP.

Ao longo do desenvolvimento, foram realizadas implementações incrementais, acompanhadas de testes automatizados, verificações de tipos, análise estática e testes de build. Na validação final, a suíte apresentou **193 testes aprovados em 22 arquivos**, além de resultados positivos para typecheck, lint e build.

## 2. Principais dificuldades e problemas encontrados

### Integração entre GitHub e Vercel

Uma das dificuldades esteve relacionada à organização do fluxo de integração e implantação. O repositório utilizado para desenvolvimento possuía uma branch principal de trabalho (`lorenzo`), enquanto a Vercel estava conectada a uma cópia do repositório, utilizando a branch `main` como branch de produção.

Foi necessário estabelecer e validar um fluxo de sincronização entre os repositórios por meio de GitHub Actions. Também ocorreram dificuldades na identificação da configuração efetivamente utilizada pela Vercel, especialmente porque não havia autenticação disponível para consultar o painel e a API da plataforma durante algumas verificações.

Ao final, o fluxo de sincronização foi validado, e a implantação de produção foi associada ao commit `be57c06`.

### Autenticação e gerenciamento de sessão

A implementação da autenticação administrativa exigiu atenção à configuração de cookies, proteção das rotas e gerenciamento de variáveis de ambiente.

Foi identificada uma limitação na estratégia de sessão stateless utilizada pelo MVP: após o logout, uma cópia anterior do cookie de sessão ainda pode ser aceita até que expire, respeitando o prazo máximo de oito horas. Isso ocorre porque a sessão não possui um mecanismo de revogação persistido no banco de dados.

A limitação foi mantida dentro do escopo da solução, mas representa um ponto de melhoria caso o sistema evolua para um ambiente com requisitos de segurança mais rigorosos.

### Migração e consistência do banco de dados

A migração do banco de produção exigiu uma etapa adicional de verificação, pois a estrutura remota ainda apresentava diferenças em relação ao modelo esperado pela implementação atual.

Antes da aplicação da migração, foi necessário gerar um backup lógico, restaurá-lo em uma instância temporária e conferir sua integridade. Somente após a validação do backup a migração pendente foi aplicada.

A operação foi concluída sem perda dos dados preexistentes. A estrutura posterior foi verificada, incluindo índices, restrições, chaves estrangeiras e integridade referencial.

Essa etapa demonstrou que a migração de um banco já utilizado exige cuidados adicionais em relação ao desenvolvimento local, especialmente quando existem registros que precisam ser preservados.

### Testes integrados em produção

A validação em produção exigiu a preparação de registros sintéticos e uma rotina de limpeza para evitar que os testes interferissem nos dados existentes.

Foram exercitados os principais fluxos da aplicação, incluindo autenticação, gerenciamento de eventos, inscrições, controle de presença e certificados. Também foi necessário verificar o comportamento das funcionalidades dependentes da presença do participante, garantindo que um certificado deixasse de ser considerado válido quando a presença fosse removida.

Os testes foram concluídos com 25 de 25 verificações aprovadas. Os registros sintéticos foram removidos ao final, e o evento preexistente foi preservado.

Durante os testes, os contadores internos de identificadores autoincrementais avançaram mesmo após a remoção dos registros temporários. Essa situação foi analisada e considerada esperada, não representando inconsistência no banco.

## 3. Resultados alcançados

Ao final do desenvolvimento e das validações, foram obtidos os seguintes resultados:

- Implementação dos 11 requisitos funcionais previstos para o MVP.
- Suíte automatizada com 193 testes aprovados em 22 arquivos.
- Verificações de typecheck, lint e build concluídas com sucesso.
- Migração do banco de produção aplicada e validada.
- Backup lógico restaurado e submetido a 25 verificações, todas aprovadas.
- 25 testes funcionais de produção aprovados.
- Validação do fluxo completo de inscrição, presença e certificação.
- Verificação da integridade do banco, sem violações de chaves estrangeiras.
- Sincronização do repositório de desenvolvimento com o repositório conectado à Vercel.
- Preservação dos registros preexistentes durante os testes de produção.

A versão validada está associ