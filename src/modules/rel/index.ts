// API pública do rel para as páginas (src/app/(sistema)/rel/). Seed: servidor.ts.

// Conferência da carga inicial (plano do P7, Task 2; US-115).
export {
  exportarConferenciaCarga,
  obterConferenciaCarga,
  type ArquivoExportado,
  type FormatoExportacao,
  type TelaConferencia,
} from './application/conferencia-carga';
export type { LinhaConferencia } from './application/linhas-conferencia';

// Minhas exportações (US-024): os pedidos em segundo plano da própria pessoa e o download.
export { baixarExportacao, DIAS_DISPONIVEL, listarMinhasExportacoes, type ArquivoPedido, type PedidoTela, type SituacaoPedido } from './application/minhas-exportacoes';

// Manual do usuário e roteiro de treinamento por perfil (US-118), montados do catálogo.
export { obterManual, type TelaManual } from './application/manual';
export { listarAcoes, type FuncionalidadeManual, type ModuloManual, type PassoTreinamento } from './domain/manual';

// Ajuda "como faço..." com base no manual (US-108): a ação, a liberação do campo e o componente.
export { perguntarAoManualAcao } from './application/acoes-ajuda-manual';
export { ajudaManualLiberada } from './application/ajuda-manual';
export { AjudaManualIA } from './ui/ajuda-manual';

// Análise do quadro de pessoal (US-107): os agregados, a ação da IA, a liberação do botão e os componentes.
export {
  analiseQuadroLiberada,
  lerFiltrosQuadro,
  MENSAGENS_QUADRO,
  obterQuadroAdmCentral,
  obterQuadroPessoal,
  PERMISSAO_EMPREGADOS,
} from './application/quadro-pessoal';
export { analisarQuadroPessoalAcao } from './application/acoes-quadro-pessoal';
export { AnaliseQuadroIA } from './ui/quadro-pessoal';
export { TabelaAdmCentral, TabelaQuadro } from './ui/quadro-pessoal-tabela';

// Comparativo entre TPs (US-106): o comparativo, a ação dos comentários, a liberação do botão e os componentes.
export { comentariosComparativoLiberados, MENSAGENS_COMPARATIVO, obterComparativo, PERMISSAO_CONSOLIDADO } from './application/comparativo-tps';
export { comentarComparativoAcao } from './application/acoes-comparativo-tps';
export { ComentariosComparativoIA } from './ui/comparativo-tps';
export { TabelaComparativo } from './ui/comparativo-tps-tabela';

// Relatório executivo mensal (US-103, parte 1): a lista, o detalhe, as ações, o PDF e a tela.
export {
  exportarPdfRelatorio,
  geracaoRelatorioLiberada,
  listarRelatorios,
  MENSAGENS_RELATORIO,
  obterRelatorio,
  type RelatorioTela,
  type ResumoRelatorio,
} from './application/relatorio-executivo';
export { alterarTextosAcao, aprovarRelatorioAcao, gerarRascunhoAcao } from './application/acoes-relatorio-executivo';
export { GerarRascunho, EditarTextos } from './ui/relatorio-executivo';
export { dataEmBrasilia, mesEmBrasilia } from './domain/relatorio-executivo';

// Roteiro de apresentação para reunião de diretoria (US-105): a liberação, as ações e a tela.
export { apresentacaoLiberada } from './application/apresentacao';
export { exportarSlidesAcao, gerarRoteiroAcao } from './application/acoes-apresentacao';
export { Apresentacao } from './ui/apresentacao';

// Pergunte ao SGO (US-104, parte 1): a liberação, a ação e a tela.
export { pergunteLiberado } from './application/pergunte-sgo';
export { perguntarAoSgoAcao } from './application/acoes-pergunte-sgo';
export { PergunteSgo } from './ui/pergunte-sgo';

// Demonstrativo de despesas do TP (US-096 parte 1, UC05.02): a tela, a exportação e a tabela.
export { exportarDespesasTp, obterDespesasTp, PORTA_REALIZADO, type TelaDespesas } from './application/despesas-tp';
export { TabelaDespesas } from './ui/despesas-tp';
// Demonstrativo de receitas e despesas do TP (US-096 parte 2, UC05.01): previsto, realizado e saldo acumulado.
export { exportarReceitasDespesasTp, obterReceitasDespesasTp, type TelaReceitasDespesas } from './application/receitas-despesas';
export { TabelaReceitasDespesas } from './ui/receitas-despesas';
// Demonstrativo analítico de despesas com viagens do TP (US-097 parte 1, UC05.03).
export { exportarViagensTp, obterViagensTp, type TelaViagens } from './application/viagens-tp';
export { TabelaViagens } from './ui/viagens-tp';
// Relatórios de pessoal do TP (US-098, UC05.05 e UC05.06): o previsto da versão oficializada.
export { exportarPessoalTp, obterDistribuicaoTp, obterSalariosTp, PORTA_PESSOAL, type TelaPessoal } from './application/pessoal-tp';
export { CATEGORIAS_PESSOAL, ROTULO_CATEGORIA } from './application/pessoal-tp-montagem';
export { TabelaDistribuicao, TabelaSalarios } from './ui/pessoal-tp';
// Demonstrativo de aquisições do TP (US-097 parte 2, UC05.04): os bens da versão oficializada e o realizado.
export { exportarAquisicoesTp, obterAquisicoesTp, type TelaAquisicoes } from './application/aquisicoes-tp';
export { TabelaAquisicoes } from './ui/aquisicoes-tp';
// Book mensal em lote (US-100 parte 1, UC05.12): os relatórios da categoria, a emissão num arquivo só e a tela.
export { exportarBook, relatoriosDaTela, FUNCIONALIDADE_BOOK, type RelatorioDaTela } from './application/book';
export { lerSelecaoBook, MENSAGENS_BOOK, RELATORIOS_BOOK } from './domain/book';
export { SelecaoBook } from './ui/book';
