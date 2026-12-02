import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp, type RepositoriosApp } from '../../src/app.js';
import { loadConfig } from '../../src/config/env.js';
import { Atividade } from '../../src/domain/Atividade.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../src/domain/errors.js';
import { Inscricao } from '../../src/domain/Inscricao.js';
import { Usuario } from '../../src/domain/Usuario.js';
import type { CriarUsuarioInput } from '../../src/repositories/UsuarioRepository.js';
import { CpfHasher } from '../../src/security/CpfHasher.js';
import { PasswordHasher } from '../../src/security/PasswordHasher.js';
import { SessionService } from '../../src/security/SessionService.js';
import { type TokenGerado, TokenService } from '../../src/security/TokenService.js';
import { SandboxEnviadorEmail } from '../../src/services/EmailService.js';
import { cpfFicticio } from '../helpers/cpfFicticio.js';

function criarRepositoriosAuditoria(): RepositoriosApp {
  const usuarios = new Map<string, Usuario>();
  const tokens = new Map<string, { usuarioId: string; expiraEm: Date; usadoEm: Date | null }>();
  const atividades = new Map<string, Atividade>();
  const inscricoes = new Map<string, Inscricao>();

  return {
    usuarios: {
      async criarComTokenVerificacao(dados: CriarUsuarioInput, tokenGerado: TokenGerado) {
        for (const u of usuarios.values()) {
          if (u.email === dados.email || u.cpfHash === dados.cpfHash) {
            throw new ConflictError(
              'Não foi possível concluir o cadastro com os dados informados.',
            );
          }
        }
        const usuario = Usuario.restaurar({
          id: randomUUID(),
          nome: dados.nome,
          email: dados.email,
          cpfHash: dados.cpfHash,
          senhaHash: dados.senhaHash,
          emailVerificado: dados.emailVerificado ?? false,
          papel: dados.papel ?? 'participante',
          criadoEm: new Date(),
        });
        usuarios.set(usuario.id, usuario);
        tokens.set(tokenGerado.tokenHash, {
          usuarioId: usuario.id,
          expiraEm: tokenGerado.expiraEm,
          usadoEm: null,
        });
        return usuario;
      },
      async criarNovoTokenVerificacao(usuarioId: string, tokenGerado: TokenGerado) {
        for (const t of tokens.values()) {
          if (t.usuarioId === usuarioId && t.usadoEm === null) {
            t.usadoEm = new Date();
          }
        }
        tokens.set(tokenGerado.tokenHash, {
          usuarioId,
          expiraEm: tokenGerado.expiraEm,
          usadoEm: null,
        });
      },
      async verificarEmailPorToken(tokenHash: string, agora: Date = new Date()) {
        const reg = tokens.get(tokenHash);
        if (!reg || reg.usadoEm !== null || agora.getTime() >= reg.expiraEm.getTime()) {
          throw new ValidationError('Token de verificação inválido ou expirado.');
        }
        reg.usadoEm = agora;
        const atual = usuarios.get(reg.usuarioId)!;
        const verificado = Usuario.restaurar({
          id: atual.id,
          nome: atual.nome,
          email: atual.email,
          cpfHash: atual.cpfHash,
          senhaHash: atual.senhaHash,
          emailVerificado: true,
          papel: atual.papel,
          criadoEm: atual.criadoEm,
        });
        usuarios.set(verificado.id, verificado);
        return verificado;
      },
      async buscarPorId(id: string) {
        return usuarios.get(id) ?? null;
      },
      async buscarPorCpfHash(cpfHash: string) {
        for (const u of usuarios.values()) {
          if (u.cpfHash === cpfHash) return u;
        }
        return null;
      },
      async atualizarNome(id: string, novoNome: string) {
        const atual = usuarios.get(id);
        if (!atual) return null;
        const atualizado = atual.alterarNome(novoNome);
        usuarios.set(id, atualizado);
        return atualizado;
      },
    },
    atividades: {
      async listar() {
        return [...atividades.values()];
      },
      async criar(dados) {
        const criada = Atividade.criar({ id: randomUUID(), ...dados, vagasOcupadas: 0 });
        atividades.set(criada.id, criada);
        return criada;
      },
      async excluir(id: string) {
        if (!atividades.has(id)) throw new NotFoundError('Atividade não encontrada.');
        atividades.delete(id);
      },
    },
    inscricoes: {
      async inscreverAtomicamente(usuarioId: string, atividadeId: string) {
        const u = usuarios.get(usuarioId);
        if (!u) throw new UnauthorizedError('Sessão inválida.');
        if (!u.podeSeInscrever) throw new ForbiddenError('Confirme seu e-mail.');
        const a = atividades.get(atividadeId);
        if (!a) throw new NotFoundError('Atividade não encontrada.');
        const ins = Inscricao.restaurar({
          id: randomUUID(),
          usuarioId,
          atividadeId,
          status: 'ativa',
          presente: false,
          criadoEm: new Date(),
          canceladaEm: null,
        });
        inscricoes.set(ins.id, ins);
        return { inscricao: ins, atividade: a };
      },
      async cancelarAtomicamente(inscricaoId: string, usuarioIdSolicitante: string) {
        const ins = inscricoes.get(inscricaoId);
        if (!ins || !ins.pertenceA(usuarioIdSolicitante)) {
          throw new NotFoundError('Inscrição não encontrada.');
        }
        ins.cancelar();
        return ins;
      },
      async listarPorUsuario(usuarioId: string) {
        return [...inscricoes.values()]
          .filter((i) => i.usuarioId === usuarioId)
          .map((i) => ({ inscricao: i, atividade: atividades.get(i.atividadeId)! }));
      },
      async listarPorAtividade() {
        return [];
      },
      async atualizarPresenca(inscricaoId: string, presente: boolean) {
        const ins = inscricoes.get(inscricaoId);
        if (!ins) throw new NotFoundError('Inscrição não encontrada.');
        if (presente) ins.registrarPresenca();
        else ins.removerPresenca();
        return ins;
      },
      async buscarDadosCertificado(inscricaoId: string) {
        const ins = inscricoes.get(inscricaoId);
        if (!ins) return null;
        const u = usuarios.get(ins.usuarioId);
        const a = atividades.get(ins.atividadeId);
        if (!u || !a) return null;
        return { inscricao: ins, atividade: a, participanteNome: u.nome };
      },
      async buscarDadosCertificadoConsolidado(usuarioId: string) {
        const u = usuarios.get(usuarioId);
        if (!u) return null;
        const atividadesPresentes = [...inscricoes.values()]
          .filter((i) => i.usuarioId === usuarioId && i.podeEmitirCertificado)
          .map((i) => atividades.get(i.atividadeId)!);
        return {
          usuarioId,
          participanteNome: u.nome,
          atividadesPresentes,
          cargaHorariaTotalMinutos: atividadesPresentes.reduce(
            (s, a) => s + a.cargaHorariaMinutos,
            0,
          ),
        };
      },
    },
  };
}

function montarAppProducao(exporSandboxVerificacao?: boolean) {
  const repos = criarRepositoriosAuditoria();
  const enviadorEmail = new SandboxEnviadorEmail();
  const app = createApp({
    repositorios: repos,
    cpfHasher: new CpfHasher('p'.repeat(32)),
    passwordHasher: new PasswordHasher({ N: 1024, r: 8, p: 1 }),
    tokenService: new TokenService(),
    sessionService: new SessionService('s'.repeat(32)),
    enviadorEmail,
    ambiente: 'production',
    appBaseUrl: 'https://semana-academica-exemplo.vercel.app',
    ...(exporSandboxVerificacao !== undefined ? { exporSandboxVerificacao } : {}),
  });
  return { app, enviadorEmail };
}

describe('Auditoria de segurança e exposição do modo sandbox (Etapa 8)', () => {
  it('mantém sandbox desativado por padrão em produção (fail-closed) no loadConfig e no createApp', async () => {
    const cfgProdPadrao = loadConfig({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@ep-exemplo-pooler.neon.tech/neondb?sslmode=require',
      CPF_PEPPER: 'p'.repeat(32),
      SESSION_SECRET: 's'.repeat(32),
    });
    expect(cfgProdPadrao.exporSandboxVerificacao).toBe(false);

    const { app, enviadorEmail } = montarAppProducao();
    const cpf = cpfFicticio('810000001');

    const cad = await request(app).post('/api/auth/cadastro').send({
      nome: 'Participante Produção Padrão',
      email: 'prod.padrao@exemplo.local',
      cpf,
      senha: 'SenhaForte123',
    });
    expect(cad.status).toBe(201);
    expect(cad.body).not.toHaveProperty('sandboxVerificacao');

    const tokenInterno = enviadorEmail.ultimaPara('prod.padrao@exemplo.local')!.token;
    expect(JSON.stringify(cad.body)).not.toContain(tokenInterno);
    expect(JSON.stringify(cad.body)).not.toContain('verificar-email.html');

    const reenvio = await request(app).post('/api/auth/reenviar-verificacao').send({
      cpf,
      senha: 'SenhaForte123',
    });
    expect(reenvio.status).toBe(200);
    expect(reenvio.body).not.toHaveProperty('sandboxVerificacao');
    expect(JSON.stringify(reenvio.body)).not.toContain('verificar-email.html');
  });

  it('quando EXPOR_SANDBOX_VERIFICACAO=true em produção, exige CPF + senha no reenvio, invalida token anterior e não expõe rotas públicas de caixa de entrada', async () => {
    const spyLog = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const spyErr = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    try {
      const { app } = montarAppProducao(true);
      const cpf = cpfFicticio('820000002');
      const senha = 'SenhaForte123';

      const cad = await request(app).post('/api/auth/cadastro').send({
        nome: 'Participante Sandbox Controlado',
        email: 'sandbox.controlado@exemplo.local',
        cpf,
        senha,
      });
      expect(cad.status).toBe(201);
      expect(cad.body.sandboxVerificacao?.aviso).toContain('100% fictícios');
      const primeiroToken = cad.body.sandboxVerificacao?.token as string;
      expect(primeiroToken.length).toBeGreaterThanOrEqual(32);

      // Terceiro que conhece o CPF mas NÃO conhece a senha não consegue extrair link/token no reenvio.
      const tentativaTerceiro = await request(app).post('/api/auth/reenviar-verificacao').send({
        cpf,
        senha: 'SenhaIncorreta999',
      });
      expect(tentativaTerceiro.status).toBe(401);
      expect(tentativaTerceiro.body).not.toHaveProperty('sandboxVerificacao');

      // O próprio titular (CPF + senha corretos) gera novo token, invalidando o anterior.
      const reenvioTitular = await request(app).post('/api/auth/reenviar-verificacao').send({
        cpf,
        senha,
      });
      expect(reenvioTitular.status).toBe(200);
      const segundoToken = reenvioTitular.body.sandboxVerificacao?.token as string;
      expect(segundoToken).toBeTruthy();
      expect(segundoToken).not.toBe(primeiroToken);

      const usoTokenAntigo = await request(app)
        .post('/api/auth/verificar-email')
        .send({ token: primeiroToken });
      expect(usoTokenAntigo.status).toBe(400);

      const usoTokenNovo = await request(app)
        .post('/api/auth/verificar-email')
        .send({ token: segundoToken });
      expect(usoTokenNovo.status).toBe(200);

      // Reuso do mesmo token já consumido é bloqueado (uso único).
      const reusoToken = await request(app)
        .post('/api/auth/verificar-email')
        .send({ token: segundoToken });
      expect(reusoToken.status).toBe(400);

      // Após e-mail verificado, reenviar-verificacao não emite mais tokens sandbox.
      const reenvioPosVerificacao = await request(app)
        .post('/api/auth/reenviar-verificacao')
        .send({ cpf, senha });
      expect(reenvioPosVerificacao.status).toBe(200);
      expect(reenvioPosVerificacao.body).not.toHaveProperty('sandboxVerificacao');

      // Nenhuma rota pública de listagem de e-mails/tokens existe.
      for (const rotaInexistente of [
        '/api/sandbox',
        '/api/emails',
        '/api/auth/sandbox',
        '/api/usuarios',
      ]) {
        const resp = await request(app).get(rotaInexistente);
        expect(resp.status).toBe(404);
      }

      // Nenhum log em stdout/stderr contém CPF, senha ou tokens em texto puro.
      const saidaLogs = [
        ...spyLog.mock.calls.flat(),
        ...spyWarn.mock.calls.flat(),
        ...spyErr.mock.calls.flat(),
      ]
        .map(String)
        .join(' ');
      expect(saidaLogs).not.toContain(cpf);
      expect(saidaLogs).not.toContain(senha);
      expect(saidaLogs).not.toContain(primeiroToken);
      expect(saidaLogs).not.toContain(segundoToken);
    } finally {
      spyLog.mockRestore();
      spyWarn.mockRestore();
      spyErr.mockRestore();
    }
  });
});
