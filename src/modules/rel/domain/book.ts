// Book mensal (US-100 parte 1, UC05.12): a categoria "book" reúne os relatórios do UC05.03 a UC05.11 (RN0449). Cada um
// tem a sua funcionalidade e a sua permissão; o Book só junta os que a pessoa pode consultar. Puro, sem banco.

export type RelatorioDoBook = { id: string; uc: string; titulo: string; funcionalidade: string };

// Só os que existem hoje. O UC05.07 a UC05.11 entram aqui quando forem entregues (o UC05.11 aguarda a fonte, #121).
export const RELATORIOS_BOOK = [
  { id: 'viagens', uc: 'UC05.03', titulo: 'Despesas com viagens', funcionalidade: 'rel.viagens_tp' },
  { id: 'aquisicoes', uc: 'UC05.04', titulo: 'Aquisições', funcionalidade: 'rel.aquisicoes_tp' },
  { id: 'salarios', uc: 'UC05.05', titulo: 'Salários', funcionalidade: 'rel.salarios_tp' },
  { id: 'distribuicao', uc: 'UC05.06', titulo: 'Distribuição de pessoal', funcionalidade: 'rel.distribuicao_pessoal_tp' },
] as const satisfies readonly RelatorioDoBook[];
export type IdRelatorioBook = (typeof RELATORIOS_BOOK)[number]['id'];

export const MENSAGENS_BOOK = {
  NENHUM_SELECIONADO: 'Selecione pelo menos um relatório.', // RN0451
  RELATORIO_INVALIDO: 'Relatório fora da categoria Book.', // RN0449
  SEM_PERMISSAO: (titulo: string) => `Você não tem permissão para o relatório "${titulo}".`,
  FORMATO: 'O Book sai em XLSX (uma aba por relatório) ou em PDF.',
  FALHA_RELATORIO: (titulo: string, motivo: string) => `${titulo}: ${motivo}`,
  ESCOLHA_TP: 'Escolha o Termo de Parceria.',
} as const;

const primeiro = (v: unknown) => (Array.isArray(v) ? v : [v]);

/**
 * Os relatórios marcados (RN0448/RN0450), na ordem do registro, sem repetir. Vazio é recusado (RN0451) e id que não é
 * da categoria também (RN0449). "Marcar todos" (RN0445 a RN0447) é só da tela: ela marca as caixas e o envio é o mesmo.
 */
export function lerSelecaoBook(bruto: unknown): { ok: true; ids: IdRelatorioBook[] } | { ok: false; erro: string } {
  const valores = primeiro(((bruto ?? {}) as Record<string, unknown>).rel).filter((v): v is string => typeof v === 'string' && v !== '');
  if (valores.length === 0) return { ok: false, erro: MENSAGENS_BOOK.NENHUM_SELECIONADO };
  const conhecidos = new Set<string>(RELATORIOS_BOOK.map((r) => r.id));
  if (valores.some((v) => !conhecidos.has(v))) return { ok: false, erro: MENSAGENS_BOOK.RELATORIO_INVALIDO };
  return { ok: true, ids: RELATORIOS_BOOK.filter((r) => valores.includes(r.id)).map((r) => r.id) };
}
