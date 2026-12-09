import 'server-only';
import type { PrismaClient } from '@/generated/prisma/client';
import { criarIdentificacao, TIPOS_ARQUIVO, type FormatoArquivo, type PlanilhaExportacao } from '@/modules/ger';
import { gerarArquivo } from '@/modules/ger/servidor';
import { auditar } from '@/shared/audit';
import { exigir, type ContextoRequisicao } from '@/shared/authz';
import { prisma } from '@/shared/db';
import { falha, ok, type Resultado } from '@/shared/kernel';
import { lerSelecaoBook, MENSAGENS_BOOK, RELATORIOS_BOOK, type IdRelatorioBook, type RelatorioDoBook } from '../domain/book';
import { obterAquisicoesTp, planilhaAquisicoes } from './aquisicoes-tp';
import { FalhaGeracao, nomeArquivoTp, PORTA_REALIZADO, type PortaRealizado } from './despesas-tp';
import { mesPorExtenso } from './despesas-tp-montagem';
import { obterDistribuicaoTp, obterSalariosTp, planilhaDistribuicao, planilhaSalarios, PORTA_PESSOAL, type PortaPessoal } from './pessoal-tp';
import { obterViagensTp, planilhaViagens } from './viagens-tp';

// Book mensal em lote (US-100 parte 1; UC05.12, RN0445 a RN0453): a pessoa marca os relatórios da categoria book e o
// sistema entrega os marcados "simultaneamente" (RN0452) num arquivo só, com uma aba por relatório (XLSX) ou uma seção
// por relatório (PDF). Cada relatório segue o seu próprio UC (RN0453): é o mesmo `obter…`/`planilha…` da tela dele, com a
// permissão e a RLS dele; o Book não lê dado nenhum por conta própria. Sai na hora (um TP tem centenas de linhas, bem
// abaixo do teto síncrono) e grava uma EXPORTACAO no Histórico. O PDF único com capa e o envio eletrônico (UC05.12)
// ficam para a parte 2: dependem do GAP-REL-001.

export const FUNCIONALIDADE_BOOK = 'rel.book';

type Portas = { realizado: PortaRealizado; pessoal: PortaPessoal };
type Montado = { planilha: (i: PlanilhaExportacao['identificacao']) => PlanilhaExportacao; tp: { numero: string; objeto: string }; de: string; ate: string } | { erro: string };
type Montador = (ctx: ContextoRequisicao, filtros: unknown, p: Portas) => Promise<Montado>;

const montar = <T extends { relatorio: { tp: { numero: string; objeto: string } } | null; erro: string | null; filtros: { de: string; ate: string } }>(
  t: T,
  planilha: (r: NonNullable<T['relatorio']>, i: PlanilhaExportacao['identificacao']) => PlanilhaExportacao,
): Montado =>
  t.relatorio
    ? { planilha: (i) => planilha(t.relatorio as NonNullable<T['relatorio']>, i), tp: t.relatorio.tp, de: t.filtros.de, ate: t.filtros.ate }
    : { erro: t.erro ?? MENSAGENS_BOOK.ESCOLHA_TP };

const MONTADORES: Record<IdRelatorioBook, Montador> = {
  viagens: async (ctx, f, p) => {
    const t = await obterViagensTp(ctx, f, p.realizado);
    return montar(t, planilhaViagens);
  },
  aquisicoes: async (ctx, f, p) => {
    const t = await obterAquisicoesTp(ctx, f, p.realizado);
    return montar(t, planilhaAquisicoes);
  },
  salarios: async (ctx, f, p) => montar(await obterSalariosTp(ctx, f, p.pessoal), planilhaSalarios),
  distribuicao: async (ctx, f, p) => montar(await obterDistribuicaoTp(ctx, f, p.pessoal), planilhaDistribuicao),
};

export type RelatorioDaTela = RelatorioDoBook & { disponivel: boolean };

const podeEmitir = (ctx: ContextoRequisicao, r: RelatorioDoBook) => ctx.permissoes.has(`${r.funcionalidade}:consultar`) && ctx.permissoes.has(`${r.funcionalidade}:exportar`);

/** Os relatórios do Book para a tela (RN0449): todos, com `disponivel` conforme a permissão de consultar e exportar de cada um. */
export function relatoriosDaTela(ctx: ContextoRequisicao): RelatorioDaTela[] {
  return RELATORIOS_BOOK.map((r) => ({ ...r, disponivel: podeEmitir(ctx, r) }));
}

const FORMATOS_BOOK: readonly FormatoArquivo[] = ['xlsx', 'pdf'];

type Deps = { cliente?: PrismaClient; portas?: Portas };

/** Emite o Book (rel.book:exportar): os marcados, para o TP e o período escolhidos, num arquivo só. */
export async function exportarBook(ctx: ContextoRequisicao, bruto: unknown, formato: FormatoArquivo, deps: Deps = {}): Promise<Resultado<{ nome: string; tipo: string; bytes: Uint8Array }>> {
  exigir(ctx, FUNCIONALIDADE_BOOK, 'exportar');
  if (!FORMATOS_BOOK.includes(formato)) return falha([{ campo: 'formato', mensagem: MENSAGENS_BOOK.FORMATO }]);
  const sel = lerSelecaoBook(bruto);
  if (!sel.ok) return falha([{ campo: 'rel', mensagem: sel.erro }]);
  const escolhidos = RELATORIOS_BOOK.filter((r) => sel.ids.includes(r.id));
  // A permissão de cada relatório vale como na tela dele (consultar para ver, exportar para baixar): um sem permissão recusa o
  // pedido, e não some do arquivo.
  const semPermissao = escolhidos.find((r) => !podeEmitir(ctx, r));
  if (semPermissao) return falha([{ campo: 'rel', mensagem: MENSAGENS_BOOK.SEM_PERMISSAO(semPermissao.titulo) }]);
  const portas = deps.portas ?? { realizado: PORTA_REALIZADO, pessoal: PORTA_PESSOAL };
  // Em sequência: cada relatório abre as suas leituras sob a RLS da sessão, sem estourar o pool.
  const montados: { r: RelatorioDoBook; m: Exclude<Montado, { erro: string }> }[] = [];
  for (const r of escolhidos) {
    const m = await MONTADORES[r.id as IdRelatorioBook](ctx, bruto, portas);
    if ('erro' in m) return falha([{ campo: '_', mensagem: MENSAGENS_BOOK.FALHA_RELATORIO(r.titulo, m.erro) }]);
    montados.push({ r, m });
  }
  const { tp, de, ate } = montados[0]!.m;
  const filtros = [
    { rotulo: 'Termo de Parceria', valor: `${tp.numero} - ${tp.objeto}` },
    { rotulo: 'Período', valor: `${mesPorExtenso(de)} a ${mesPorExtenso(ate)}` },
    { rotulo: 'Relatórios', valor: montados.map(({ r }) => `${r.uc} ${r.titulo}`).join('; ') },
  ];
  // Um rastreio só para o Book inteiro: as abas e o Histórico apontam para o mesmo.
  const identificacao = criarIdentificacao({ titulo: `Book mensal - ${tp.objeto}`, filtros, operador: ctx.usuarioRotulo });
  try {
    const bytes = await (deps.cliente ?? prisma).$transaction(async (tx) => {
      const planilhas = montados.map(({ m }) => m.planilha(identificacao));
      const g = await gerarArquivo(formato, planilhas);
      if (!g.ok) throw new FalhaGeracao(g.erros);
      await auditar(tx, {
        contexto: { usuarioId: ctx.usuarioId, usuarioRotulo: ctx.usuarioRotulo, sessaoUid: ctx.sessaoUid, ip: ctx.ip, unidadeId: null },
        funcionalidade: FUNCIONALIDADE_BOOK,
        tipo: 'EXPORTACAO',
        registroId: tp.numero,
        descricao: `Book mensal do TP ${tp.numero} exportado em ${formato.toUpperCase()} com ${planilhas.length} relatório(s) (rastreio ${identificacao.rastreio})`,
        depois: { formato, relatorios: montados.map(({ r }) => r.id), registros: planilhas.reduce((s, p) => s + p.linhas.length, 0), filtros, rastreio: identificacao.rastreio },
      });
      // O Histórico de cada relatório também registra a saída (quem levou os salários aparece em rel.salarios_tp), com o mesmo rastreio.
      for (const { r, m } of montados) {
        await auditar(tx, {
          contexto: { usuarioId: ctx.usuarioId, usuarioRotulo: ctx.usuarioRotulo, sessaoUid: ctx.sessaoUid, ip: ctx.ip, unidadeId: null },
          funcionalidade: r.funcionalidade,
          tipo: 'EXPORTACAO',
          registroId: tp.numero,
          descricao: `${r.titulo} do TP ${tp.numero} exportado em ${formato.toUpperCase()} pelo Book mensal (rastreio ${identificacao.rastreio})`,
          depois: { formato, origem: 'book', registros: m.planilha(identificacao).linhas.length, filtros, rastreio: identificacao.rastreio },
        });
      }
      return g.valor;
    });
    return ok({ nome: nomeArquivoTp('book', tp.numero, formato), tipo: TIPOS_ARQUIVO[formato], bytes });
  } catch (e) {
    if (e instanceof FalhaGeracao) return falha(e.erros);
    throw e;
  }
}
