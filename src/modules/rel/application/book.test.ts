import { describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '@/generated/prisma/client';
import { auditar } from '@/shared/audit';
import type { ContextoRequisicao } from '@/shared/authz';
import { exportarBook, FUNCIONALIDADE_BOOK, relatoriosDaTela } from './book';
import { MENSAGENS_BOOK } from '../domain/book';

vi.mock('server-only', () => ({}));
vi.mock('@/shared/audit', () => ({ auditar: vi.fn(async () => {}) }));
vi.mock('@/shared/db', () => ({ prisma: {} }));

// Cada relatório do Book é o da sua própria tela (RN0453): aqui entram falsos, e o que se testa é o lote.
const TP = { numero: 'TP-3', objeto: 'Apoio à gestão' };
const tela = (erro: string | null = null) => ({ relatorio: erro ? null : { tp: TP }, erro, filtros: { de: '2026-09', ate: '2027-12' } });
const planilha = (nome: string, linhas: number) => () => ({ nome, colunas: [{ titulo: 'A', tipo: 'texto' as const }], linhas: Array.from({ length: linhas }, () => ['x']) });
const obterViagens = vi.fn(async () => tela());
const obterAquisicoes = vi.fn(async () => tela());
vi.mock('./viagens-tp', () => ({ obterViagensTp: (...a: unknown[]) => obterViagens(...(a as [])), planilhaViagens: (r: unknown, i: unknown) => ({ ...planilha('Viagens', 2)(), identificacao: i }) }));
vi.mock('./aquisicoes-tp', () => ({ obterAquisicoesTp: (...a: unknown[]) => obterAquisicoes(...(a as [])), planilhaAquisicoes: (r: unknown, i: unknown) => ({ ...planilha('Aquisições', 3)(), identificacao: i }) }));
vi.mock('./pessoal-tp', () => ({
  obterSalariosTp: async () => tela(),
  obterDistribuicaoTp: async () => tela(),
  planilhaSalarios: (r: unknown, i: unknown) => ({ ...planilha('Salários', 1)(), identificacao: i }),
  planilhaDistribuicao: (r: unknown, i: unknown) => ({ ...planilha('Distribuição', 1)(), identificacao: i }),
  PORTA_PESSOAL: {},
}));
vi.mock('./despesas-tp', () => ({
  FalhaGeracao: class extends Error {
    constructor(readonly erros: unknown[]) {
      super('x');
    }
  },
  nomeArquivoTp: (p: string, n: string, f: string) => `${p}-${n}.${f}`,
  PORTA_REALIZADO: {},
}));

const TODAS = ['rel.viagens_tp', 'rel.aquisicoes_tp', 'rel.salarios_tp', 'rel.distribuicao_pessoal_tp'].map((f) => `${f}:consultar`);
const ctx = (permissoes = [`${FUNCIONALIDADE_BOOK}:exportar`, ...TODAS]): ContextoRequisicao => ({ usuarioId: 'u', usuarioRotulo: 'gfin', sessaoUid: 's', ip: null, unidadeId: null, permissoes: new Set(permissoes) });
const cliente = { $transaction: async (fn: (tx: unknown) => unknown) => fn({}) } as unknown as PrismaClient;

describe('exportarBook', () => {
  it('um arquivo com uma aba por relatório marcado, e uma EXPORTACAO só no Histórico (RN0452)', async () => {
    vi.mocked(auditar).mockClear();
    const r = await exportarBook(ctx(), { tp: 'TP-3', rel: ['viagens', 'aquisicoes', 'salarios'] }, 'xlsx', { cliente });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.nome).toBe('book-TP-3.xlsx');
    expect(r.valor.bytes.length).toBeGreaterThan(100);
    expect(auditar).toHaveBeenCalledTimes(1);
    expect(vi.mocked(auditar).mock.calls[0]![1]).toMatchObject({
      funcionalidade: FUNCIONALIDADE_BOOK,
      tipo: 'EXPORTACAO',
      registroId: 'TP-3',
      depois: { formato: 'xlsx', relatorios: ['viagens', 'aquisicoes', 'salarios'], registros: 6 },
    });
  });

  it('nenhum marcado: recusa e não lê relatório nenhum (RN0451)', async () => {
    obterViagens.mockClear();
    const r = await exportarBook(ctx(), { tp: 'TP-3' }, 'xlsx', { cliente });
    expect(r).toMatchObject({ ok: false, erros: [{ mensagem: MENSAGENS_BOOK.NENHUM_SELECIONADO }] });
    expect(obterViagens).not.toHaveBeenCalled();
  });

  it('relatório sem permissão de consulta recusa o pedido todo, sem gravar (cada UC mantém a sua permissão)', async () => {
    vi.mocked(auditar).mockClear();
    const semSalarios = ctx([`${FUNCIONALIDADE_BOOK}:exportar`, 'rel.viagens_tp:consultar']);
    const r = await exportarBook(semSalarios, { tp: 'TP-3', rel: ['viagens', 'salarios'] }, 'xlsx', { cliente });
    expect(r).toMatchObject({ ok: false, erros: [{ mensagem: MENSAGENS_BOOK.SEM_PERMISSAO('Salários') }] });
    expect(auditar).not.toHaveBeenCalled();
  });

  it('falha de um relatório (ex.: TP sem a escolha) diz qual foi e não gera arquivo', async () => {
    obterAquisicoes.mockResolvedValueOnce(tela('Nenhuma conta de aquisições marcada.'));
    const r = await exportarBook(ctx(), { tp: 'TP-3', rel: ['viagens', 'aquisicoes'] }, 'xlsx', { cliente });
    expect(r).toMatchObject({ ok: false, erros: [{ mensagem: 'Aquisições: Nenhuma conta de aquisições marcada.' }] });
  });

  it('CSV não serve para o Book (uma planilha só), e sem exportar:exportar a rota nega', async () => {
    expect(await exportarBook(ctx(), { tp: 'TP-3', rel: ['viagens'] }, 'csv', { cliente })).toMatchObject({ ok: false, erros: [{ campo: 'formato' }] });
    await expect(exportarBook(ctx(TODAS), { tp: 'TP-3', rel: ['viagens'] }, 'xlsx', { cliente })).rejects.toThrow();
  });

  it('a tela lista os 4 relatórios e marca como indisponível o que o perfil não consulta (RN0449)', () => {
    const r = relatoriosDaTela(ctx(['rel.viagens_tp:consultar']));
    expect(r.map((x) => [x.id, x.disponivel])).toEqual([['viagens', true], ['aquisicoes', false], ['salarios', false], ['distribuicao', false]]);
  });
});
