import { ehFormatoArquivo, origemDeExportacaoValida, respostaDeArquivo, respostaDeErro } from '@/modules/ger';
import { exportarBook } from '@/modules/rel';
import { definirRota } from '@/shared/authz';

// Download do Book mensal (US-100 parte 1): ?tp=…&de=…&ate=…&rel=viagens&rel=salarios&formato=xlsx|pdf.
// É um GET que grava a EXPORTACAO no Histórico: só o próprio sistema (same-origin) ou o endereço digitado exportam.
export const GET = definirRota({ funcionalidade: 'rel.book', acao: 'exportar' }, async (req, ctx) => {
  if (!origemDeExportacaoValida(req)) return respostaDeErro(403, '_', 'Requisição recusada: origem inválida.');
  const url = new URL(req.url);
  const formato = url.searchParams.get('formato');
  if (!ehFormatoArquivo(formato)) return respostaDeErro(400, 'formato', 'Formato inválido.');
  const p = (n: string) => url.searchParams.get(n) ?? '';
  const r = await exportarBook(ctx, { tp: p('tp'), de: p('de'), ate: p('ate'), rel: url.searchParams.getAll('rel') }, formato);
  if (!r.ok) return Response.json({ erros: r.erros }, { status: 400 });
  return respostaDeArquivo(r.valor.nome, formato, r.valor.bytes);
});
