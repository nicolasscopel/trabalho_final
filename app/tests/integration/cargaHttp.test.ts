/**
 * Teste de carga HTTP real (Etapa 8 — Semana 3):
 * Sobe um servidor HTTP Express real conectado ao PostgreSQL da Neon (com `max: 5`,
 * reproduzindo o padrão `DB_POOL_MAX=5` usado em produção) e dispara lotes de
 * 30 solicitações HTTP simultâneas via `fetch`.
 */
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { listarMigracoes, PASTA_MIGRACOES } from '../../src/db/migrate.js';
import { Cpf } from '../../src/domain/Cpf.js';
import { AtividadeRepository } from '../../src/repositories/AtividadeRepository.js';
import { InscricaoRepository } from '../../src/repositories/InscricaoRepository.js';
import type { BancoDados } from '../../src/repositories/types.js';
import { UsuarioRepository } from '../../src/repositories/UsuarioRepository.js';
import { CpfHasher } from '../../src/security/CpfHasher.js';
import { PasswordHasher } from '../../src/security/PasswordHasher.js';
import { SessionService } from '../../src/security/SessionService.js';
import { TokenService } from '../../src/security/TokenService.js';
import { cpfFicticio } from '../helpers/cpfFicticio.js';

const url = process.env.TEST_DATABASE_URL?.trim();

class BancoSchemaTemporario implements BancoDados {
  constructor(
    private readonly pool: pg.Pool,
    private readonly schema: string,
  ) {}

  async query<T extends pg.QueryResultRow = pg.QueryResultRow>(
    sql: string,
    parametros: unknown[] = [],
  ): Promise<pg.QueryResult<T>> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query(`SET LOCAL search_path TO ${this.schema}, public`);
      const res = await cliente.query<T>(sql, parametros);
      await cliente.query('COMMIT');
      return res;
    } catch (erro) {
      await cliente.query('ROLLBACK').catch(() => undefined);
      throw erro;
    } finally {
      cliente.release();
    }
  }

  async transacao<T>(fn: (cliente: pg.PoolClient) => Promise<T>): Promise<T> {
    const cliente = await this.pool.connect();
    try {
      await cliente.query('BEGIN');
      await cliente.query(`SET LOCAL search_path TO ${this.schema}, public`);
      const res = await fn(cliente);
      await cliente.query('COMMIT');
      return res;
    } catch (erro) {
      await cliente.query('ROLLBACK').catch(() => undefined);
      throw erro;
    } finally {
      cliente.release();
    }
  }
}

function percentil(valoresOrdenados: number[], p: number): number {
  if (valoresOrdenados.length === 0) return 0;
  const idx = Math.min(
    valoresOrdenados.length - 1,
    Math.ceil((p / 100) * valoresOrdenados.length) - 1,
  );
  return Math.round(valoresOrdenados[Math.max(0, idx)]!);
}

describe.skipIf(!url)('carga HTTP real com 30 solicitações simultâneas no Postgres (Etapa 8)', () => {
  let pool: pg.Pool;
  let schema: string;
  let db: BancoSchemaTemporario;
  let usuarioRepo: UsuarioRepository;
  let atividadeRepo: AtividadeRepository;
  let inscricaoRepo: InscricaoRepository;
  let servidor: http.Server;
  let baseUrl: string;

  const cpfHasher = new CpfHasher('k'.repeat(32));
  const passwordHasher = new PasswordHasher({ N: 1024, r: 8, p: 1 });
  const tokenService = new TokenService();
  const sessionService = new SessionService('m'.repeat(32));

  beforeAll(async () => {
    // Usa max: 5 (mesmo padrão DB_POOL_MAX=5 de produção) para exercitar enfileiramento real sob 30 reqs.
    pool = new pg.Pool({
      connectionString: url,
      max: 5,
      connectionTimeoutMillis: 15_000,
      idleTimeoutMillis: 10_000,
      enableChannelBinding: true,
    });
    schema = `teste_carga_http_${Date.now()}`;
    await pool.query(`CREATE SCHEMA ${schema}`);
    db = new BancoSchemaTemporario(pool, schema);

    await db.transacao(async (cliente) => {
      for (const nome of await listarMigracoes()) {
        await cliente.query(await readFile(path.join(PASTA_MIGRACOES, nome), 'utf8'));
      }
    });

    usuarioRepo = new UsuarioRepository(db);
    atividadeRepo = new AtividadeRepository(db);
    inscricaoRepo = new InscricaoRepository(db);

    const app = createApp({
      db,
      cpfHasher,
      passwordHasher,
      tokenService,
      sessionService,
      ambiente: 'production',
      appBaseUrl: 'https://carga.exemplo.local',
      exporSandboxVerificacao: false,
    });

    servidor = http.createServer(app);
    await new Promise<void>((resolve) => servidor.listen(0, '127.0.0.1', () => resolve()));
    const endereco = servidor.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${endereco.port}`;
  }, 30_000);

  afterAll(async () => {
    if (servidor) {
      await new Promise<void>((resolve) => servidor.close(() => resolve()));
    }
    if (pool) {
      await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`).catch(() => undefined);
      await pool.end();
    }
  });

  async function criarSessaoParticipante(indice: number) {
    const base9 = `7${String(indice).padStart(8, '0')}`;
    const cpfBruto = cpfFicticio(base9);
    const cpf = Cpf.parse(cpfBruto);
    const tok = tokenService.gerar();
    const usuario = await usuarioRepo.criarComTokenVerificacao(
      {
        nome: `Participante Carga HTTP ${indice}`,
        email: `carga.http.${indice}@exemplo.local`,
        cpfHash: cpfHasher.hash(cpf),
        senhaHash: 'scrypt$teste',
        emailVerificado: true,
      },
      tok,
    );
    const cookie = `sa_sessao=${sessionService.criarToken({
      id: usuario.id,
      papel: usuario.papel,
    })}`;
    return { usuario, cpfBruto, cookie };
  }

  it(
    'suporta 30 POST /api/inscricoes HTTP simultâneos disputando 10 vagas com poolMax=5 sem 5xx nem overbooking',
    async () => {
      const participantes = await Promise.all(
        Array.from({ length: 30 }, (_, i) => criarSessaoParticipante(i + 1)),
      );
      const atividade = await atividadeRepo.criar({
        titulo: 'Keynote Disputa HTTP 30 Simultâneas',
        descricao: 'Teste de carga HTTP na Semana 3',
        inicio: new Date('2026-12-04T19:00:00-03:00'),
        fim: new Date('2026-12-04T21:00:00-03:00'),
        cargaHorariaMinutos: 120,
        vagas: 10,
      });

      const inicioLote = performance.now();
      const respostas = await Promise.all(
        participantes.map(async (p) => {
          const t0 = performance.now();
          const resp = await fetch(`${baseUrl}/api/inscricoes`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: p.cookie,
            },
            body: JSON.stringify({ atividadeId: atividade.id }),
          });
          await resp.json().catch(() => ({}));
          return { status: resp.status, duracaoMs: performance.now() - t0 };
        }),
      );
      const duracaoTotalMs = Math.round(performance.now() - inicioLote);

      const status201 = respostas.filter((r) => r.status === 201);
      const status409 = respostas.filter((r) => r.status === 409);
      const status5xx = respostas.filter((r) => r.status >= 500);
      const latencias = respostas.map((r) => r.duracaoMs).sort((a, b) => a - b);

      console.info(
        `[carga-http:inscricoes] total=${duracaoTotalMs}ms p50=${percentil(latencias, 50)}ms p95=${percentil(latencias, 95)}ms max=${percentil(latencias, 100)}ms (201=${status201.length}, 409=${status409.length}, 5xx=${status5xx.length})`,
      );

      expect(status5xx).toHaveLength(0);
      expect(status201).toHaveLength(10);
      expect(status409).toHaveLength(20);

      const listagemResp = await fetch(`${baseUrl}/api/atividades`);
      expect(listagemResp.status).toBe(200);
      const listagemJson = (await listagemResp.json()) as {
        atividades: Array<{ id: string; vagasOcupadas: number; vagasDisponiveis: number }>;
      };
      const estadoAtividade = listagemJson.atividades.find((a) => a.id === atividade.id);
      expect(estadoAtividade?.vagasOcupadas).toBe(10);
      expect(estadoAtividade?.vagasDisponiveis).toBe(0);
    },
    30_000,
  );

  it(
    'suporta 30 emissões HTTP simultâneas de certificados em PDF (15 individuais + 15 consolidados) sem 5xx nem vazamento de dados',
    async () => {
      const participantes = await Promise.all(
        Array.from({ length: 15 }, (_, i) => criarSessaoParticipante(100 + i)),
      );
      const atividade = await atividadeRepo.criar({
        titulo: 'Oficina Carga PDF 30 Simultâneas',
        descricao: null,
        inicio: new Date('2026-12-05T14:00:00-03:00'),
        fim: new Date('2026-12-05T16:00:00-03:00'),
        cargaHorariaMinutos: 120,
        vagas: 20,
      });

      const inscricoesCriadas = await Promise.all(
        participantes.map(async (p) => {
          const criada = await inscricaoRepo.inscreverAtomicamente(p.usuario.id, atividade.id);
          await inscricaoRepo.atualizarPresenca(criada.inscricao.id, true);
          return { ...p, inscricaoId: criada.inscricao.id };
        }),
      );

      // 15 GETs de certificado individual + 15 GETs de certificado consolidado = 30 requisições HTTP simultâneas
      const requisicoes = inscricoesCriadas.flatMap((item) => [
        {
          urlRequisicao: `${baseUrl}/api/inscricoes/${item.inscricaoId}/certificado`,
          cookie: item.cookie,
          cpfBruto: item.cpfBruto,
          email: item.usuario.email,
        },
        {
          urlRequisicao: `${baseUrl}/api/inscricoes/certificado-consolidado`,
          cookie: item.cookie,
          cpfBruto: item.cpfBruto,
          email: item.usuario.email,
        },
      ]);
      expect(requisicoes).toHaveLength(30);

      const inicioLote = performance.now();
      const resultados = await Promise.all(
        requisicoes.map(async (reqInfo) => {
          const t0 = performance.now();
          const resp = await fetch(reqInfo.urlRequisicao, {
            headers: { Cookie: reqInfo.cookie },
          });
          const bytes = Buffer.from(await resp.arrayBuffer());
          return {
            status: resp.status,
            contentType: resp.headers.get('content-type') ?? '',
            bytes,
            cpfBruto: reqInfo.cpfBruto,
            email: reqInfo.email,
            duracaoMs: performance.now() - t0,
          };
        }),
      );
      const duracaoTotalMs = Math.round(performance.now() - inicioLote);
      const latencias = resultados.map((r) => r.duracaoMs).sort((a, b) => a - b);

      console.info(
        `[carga-http:pdfs] total=${duracaoTotalMs}ms p50=${percentil(latencias, 50)}ms p95=${percentil(latencias, 95)}ms max=${percentil(latencias, 100)}ms (200=${resultados.filter((r) => r.status === 200).length})`,
      );

      for (const r of resultados) {
        expect(r.status).toBe(200);
        expect(r.contentType).toContain('application/pdf');
        expect(r.bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
        const textoPdf = r.bytes.toString('latin1');
        expect(textoPdf).not.toContain(r.cpfBruto);
        expect(textoPdf).not.toContain(r.email);
      }
    },
    30_000,
  );
});
