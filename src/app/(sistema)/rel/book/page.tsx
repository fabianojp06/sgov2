import { PORTA_REALIZADO, relatoriosDaTela, SelecaoBook } from '@/modules/rel';
import { exigirPagina } from '@/shared/authz';

// Book mensal (US-100 parte 1; UC05.12): escolhe o TP e o período, marca os relatórios e baixa tudo num arquivo só.
export default async function Book({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const ctx = await exigirPagina('rel.book', 'consultar');
  const { erro } = await searchParams;
  const comRealizado = ctx.permissoes.has('orc.realizado:consultar');
  const tps = comRealizado ? (await PORTA_REALIZADO.tps(ctx)).filter((t) => t.versaoOficial !== null) : [];
  return (
    <div>
      <h1>Book mensal</h1>
      <p>
        Emite vários relatórios do mês de uma vez, num arquivo só: no XLSX, uma aba por relatório; no PDF, um relatório depois do outro. Só TPs com
        versão oficial. Vazio, o período é a vigência inteira.
      </p>
      {typeof erro === 'string' && erro !== '' && <p role="alert">{erro.slice(0, 300)}</p>}
      {!comRealizado && <p role="alert">Você não tem acesso ao realizado do orçamento, que os relatórios do Book usam.</p>}
      <SelecaoBook tps={tps} relatorios={relatoriosDaTela(ctx)} podeExportar={ctx.permissoes.has('rel.book:exportar')} />
    </div>
  );
}
