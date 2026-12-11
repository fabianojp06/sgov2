import { instalarFuncionalidades, type DeclaracaoFuncionalidade } from '@/modules/adm/servidor';
import type { Seed } from '@/shared/db';
import { instalarCasosUsoIA } from '@/shared/ia';
import { CASO_AJUDA_MANUAL, CASO_APRESENTACAO, CASO_COMPARATIVO_TPS, CASO_PERGUNTE_SGO, CASO_QUADRO_PESSOAL, CASO_RELATORIO_EXECUTIVO } from '../application/ia-casos';

// Funcionalidades do rel (contrato C6), no menu Relatórios. A primeira é a conferência da carga
// inicial (plano do P7, Task 2; US-115), que a GFIN confere contra as planilhas de origem. A segunda,
// as exportações em segundo plano de cada pessoa (US-024). A terceira, fora do menu, é a permissão da
// ajuda da IA no manual (US-108). A quarta, a análise do quadro de pessoal pela IA (US-107). A quinta, o
// comparativo entre TPs (US-106), no menu da Administração Central. A sexta, o relatório executivo mensal (US-103).
// A sétima, o roteiro de apresentação para reunião de diretoria (US-105). A oitava, o Pergunte ao SGO (US-104).
// A nona, o demonstrativo de despesas do TP (US-096, UC05.02); a décima, o de receitas e despesas (US-096, UC05.01).
// Sem @/shared/authz nem next/: o prisma/seed.ts importa pelo servidor.ts.
export const FUNCIONALIDADES_REL: readonly DeclaracaoFuncionalidade[] = [
  {
    codigo: 'rel.conferencia_carga',
    modulo: 'RELATORIOS',
    grupo: 'Implantação',
    nome: 'Conferência da carga',
    rota: '/rel/conferencia-carga',
    ordem: 1,
    ajuda:
      'Contagens e totais dos cadastros (plano de contas, centros de custo, cargos, tabela salarial e parâmetros do ' +
      'exercício) para conferir a carga contra as planilhas de origem. A soma dos salários só aparece para quem consulta salários.',
    acoes: ['consultar', 'exportar'],
    // Plano do P7 (Task 2): GFIN e Administrador; Auditor e DIREX leem (§11.3: leitura dos módulos).
    perfisPadrao: { GFIN: ['consultar', 'exportar'], ADMINISTRADOR: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'], DIREX: ['consultar'] },
  },
  {
    codigo: 'rel.exportacoes',
    modulo: 'RELATORIOS',
    grupo: 'Arquivos',
    nome: 'Minhas exportações',
    rota: '/rel/exportacoes',
    ordem: 2,
    ajuda:
      'Exportações acima de 5.000 linhas, geradas em segundo plano: acompanhe a situação e baixe o arquivo quando ficar pronto. ' +
      'Cada pessoa vê só os próprios pedidos, dos últimos 7 dias.',
    acoes: ['consultar'],
    // US-024: todos os perfis (a lista é só dos próprios pedidos; baixar exige o exportar da listagem de origem).
    perfisPadrao: {
      ADMINISTRADOR: ['consultar'],
      ANALISTA_GRH: ['consultar'],
      AUDITOR: ['consultar'],
      DIREX: ['consultar'],
      GESTOR_DIRETORIA: ['consultar'],
      GFIN: ['consultar'],
      OPERADOR_VIAGENS: ['consultar'],
      ORCAMENTISTA: ['consultar'],
    },
  },
  {
    codigo: 'rel.ia_ajuda_manual',
    modulo: 'RELATORIOS',
    grupo: 'Ajuda',
    nome: 'IA: pergunte ao manual',
    rota: '/rel/manual',
    ordem: 3,
    ajuda: 'Pergunta "como faço..." respondida pela IA só com o manual do seu perfil, com os trechos citados. A IA só sugere; confira na tela.',
    exibirNoMenu: false,
    acoes: ['executar'],
    // US-108: todos os perfis, como o manual. O caso nasce desligado e com teto zero; quem liga é o Administrador (/int/ia).
    perfisPadrao: {
      ADMINISTRADOR: ['executar'],
      ANALISTA_GRH: ['executar'],
      AUDITOR: ['executar'],
      DIREX: ['executar'],
      GESTOR_DIRETORIA: ['executar'],
      GFIN: ['executar'],
      OPERADOR_VIAGENS: ['executar'],
      ORCAMENTISTA: ['executar'],
    },
  },
  {
    codigo: 'rel.ia_quadro_pessoal',
    modulo: 'RELATORIOS',
    grupo: 'Análises com IA',
    nome: 'Análise do quadro de pessoal',
    rota: '/rel/quadro-pessoal',
    ordem: 4,
    ajuda:
      'Agregados do pessoal lançado nas propostas (postos por categoria, vagas "A CONTRATAR", evolução por ano, postos por cargo e o custo total da proposta, quando permitido) e, com a IA ' +
      'ligada, uma análise redigida a partir só desses agregados, sem nomes nem salários individuais. Exige também consultar os Empregados das propostas.',
    acoes: ['consultar', 'executar'],
    // US-107 (IA-07): Analista GRH (o ator da história), a DIREX e a GFIN. Todos já consultam orc.empregados.
    // Quem vê o custo continua decidido pelo orc (D-P20-5). O caso nasce desligado e com teto zero (/int/ia).
    perfisPadrao: { ANALISTA_GRH: ['consultar', 'executar'], DIREX: ['consultar', 'executar'], GFIN: ['consultar', 'executar'] },
  },
  {
    codigo: 'rel.comparativo_tps',
    // US-106 (IA-17): "só no menu da Adm. Central", junto do Consolidado dos TPs (orc.consolidado, #510).
    modulo: 'ADM_CENTRAL',
    grupo: 'Orçamento da Adm. Central',
    nome: 'Comparativo entre TPs',
    rota: '/rel/comparativo-tps',
    ordem: 12,
    ajuda:
      'Os Termos de Parceria lado a lado: peso do pessoal, da Administração Central, das viagens e dos bens no Valor Global, custo médio ' +
      'por meta e execução, com os pontos fora da curva marcados. Com a IA ligada, comentários sobre esses pontos. Exige consultar o Consolidado dos TPs.',
    acoes: ['consultar', 'executar'],
    // Os mesmos perfis do Consolidado (D-P31-1, provisório): DIREX e GFIN. O caso nasce desligado e com teto zero (/int/ia).
    perfisPadrao: { DIREX: ['consultar', 'executar'], GFIN: ['consultar', 'executar'] },
  },
  {
    codigo: 'rel.relatorio_executivo',
    modulo: 'RELATORIOS',
    grupo: 'Análises com IA',
    nome: 'Relatório executivo mensal',
    rota: '/rel/relatorio-executivo',
    ordem: 5,
    ajuda:
      'Rascunho do relatório do mês para diretores e gerentes: indicadores da Administração Central e dos TPs, gráficos do sistema e, com a IA ' +
      'ligada, resumo, riscos e recomendações. A GFIN revisa, edita e aprova antes de distribuir; o PDF do rascunho sai marcado "não distribuir".',
    acoes: ['consultar', 'executar', 'alterar', 'aprovar', 'exportar'],
    // US-103 (IA-14): a GFIN gera, revisa e aprova; a DIREX consulta e baixa os aprovados. O caso nasce desligado e com teto zero (/int/ia).
    perfisPadrao: { GFIN: ['consultar', 'executar', 'alterar', 'aprovar', 'exportar'], DIREX: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.apresentacao_diretoria',
    modulo: 'RELATORIOS',
    grupo: 'Análises com IA',
    nome: 'Apresentação para reunião de diretoria',
    rota: '/rel/apresentacao',
    ordem: 6,
    ajuda:
      'Com a IA ligada, monta o roteiro dos slides sobre um tema (títulos, tópicos, notas do apresentador e gráficos do sistema) a partir dos dados ' +
      'consolidados da Administração Central e dos TPs. Revise e baixe os slides em PDF.',
    acoes: ['consultar', 'executar', 'exportar'],
    // US-105 (IA-15): a GFIN prepara as reuniões. O caso nasce desligado e com teto zero (/int/ia).
    perfisPadrao: { GFIN: ['consultar', 'executar', 'exportar'] },
  },
  {
    codigo: 'rel.pergunte_sgo',
    modulo: 'RELATORIOS',
    grupo: 'Análises com IA',
    nome: 'Pergunte ao SGO',
    rota: '/rel/pergunte',
    ordem: 7,
    ajuda:
      'Pergunte em linguagem comum (por exemplo, "qual o orçamento da Administração Central em 2027?"). A IA só entende a pergunta; o número vem do ' +
      'sistema, com a fonte e o link da tela, sempre dentro das suas permissões.',
    acoes: ['consultar', 'executar'],
    // US-104 (IA-16): a direção e quem consulta o orçamento. Cada um só recebe o que as próprias telas mostram. Caso desligado e com teto zero.
    perfisPadrao: { DIREX: ['consultar', 'executar'], GFIN: ['consultar', 'executar'], GESTOR_DIRETORIA: ['consultar', 'executar'] },
  },
  {
    codigo: 'rel.despesas_tp',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Demonstrativo de despesas do TP',
    rota: '/rel/despesas-tp',
    ordem: 2,
    ajuda:
      'O realizado de cada conta do Termo de Parceria: do início ao ano anterior numa coluna e mês a mês no ano de referência, com as contas ' +
      'sintéticas somadas e o total geral. Filtre pelo TP (obrigatório) e pelo período; exporte em XLSX, CSV ou PDF. Só TP com versão oficial.',
    acoes: ['consultar', 'exportar'],
    // US-096 (UC05.02): a GFIN presta contas; DIREX e Auditor leem. O realizado ainda passa pela permissão e pela RLS do orc (US-085).
    perfisPadrao: { GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.receitas_despesas_tp',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Demonstrativo de receitas e despesas do TP',
    rota: '/rel/receitas-despesas-tp',
    ordem: 1,
    ajuda:
      'O cronograma de desembolso e, por conta, o previsto (versão oficializada), o realizado e o saldo acumulado do Termo de Parceria: do ' +
      'início ao ano anterior numa coluna e mês a mês no ano atual. Filtre pelo TP (obrigatório) e pelo período; exporte em XLSX, CSV ou PDF.',
    acoes: ['consultar', 'exportar'],
    // US-096 (UC05.01): os mesmos perfis do demonstrativo de despesas. Previsto e realizado passam pela permissão e pela RLS do orc (US-085).
    perfisPadrao: { GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.viagens_tp',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Demonstrativo de despesas com viagens do TP',
    rota: '/rel/viagens-tp',
    ordem: 3,
    ajuda:
      'O realizado das contas de viagens e diárias do Termo de Parceria (as que a GFIN marcou no plano de contas), agrupadas por subcategoria, ' +
      'do início ao ano anterior numa coluna e mês a mês no ano de referência, com o total geral. Filtre pelo TP, pelo período e pela conta ou descrição.',
    acoes: ['consultar', 'exportar'],
    // US-097 (UC05.03): os mesmos perfis dos demonstrativos do TP. O realizado passa pela permissão e pela RLS do orc (US-085).
    perfisPadrao: { GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.salarios_tp',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Salários dos empregados do TP',
    rota: '/rel/salarios-tp',
    ordem: 4,
    ajuda:
      'O custo mensal previsto de cada empregado do Termo de Parceria, pela versão oficializada da proposta (não é a folha de pagamento), ' +
      'com o total de empregados. Filtre pelo TP (obrigatório), período, cargo, meta e categoria; exporte em XLSX, CSV ou PDF.',
    acoes: ['consultar', 'exportar'],
    // US-098 (UC05.05): os perfis dos demonstrativos do TP. A porta é a do realizado do orc (#544): permissão, RLS e o custo
    // só para quem lança os empregados. O Analista GRH, dono da história, entra pela permissão dos empregados (porta do orc, #138).
    perfisPadrao: { ANALISTA_GRH: ['consultar', 'exportar'], GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.distribuicao_pessoal_tp',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Distribuição de pessoal do TP',
    rota: '/rel/distribuicao-pessoal-tp',
    ordem: 5,
    ajuda:
      'Os empregados do Termo de Parceria agrupados por setor, pela versão oficializada da proposta (não é a folha de pagamento), com o ' +
      'total de empregados. Filtre pelo TP (obrigatório), período, cargo, meta e categoria; exporte em XLSX, CSV ou PDF.',
    acoes: ['consultar', 'exportar'],
    // US-098 (UC05.06): os perfis dos demonstrativos do TP. A porta é a do realizado do orc (#544): permissão, RLS e o custo
    // só para quem lança os empregados. O Analista GRH, dono da história, entra pela permissão dos empregados (porta do orc, #138).
    perfisPadrao: { ANALISTA_GRH: ['consultar', 'exportar'], GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.aquisicoes_tp',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Demonstrativo de aquisições do TP',
    rota: '/rel/aquisicoes-tp',
    ordem: 6,
    ajuda:
      'Os bens previstos na versão oficializada do Termo de Parceria, por conta do Imobilizado/Intangível (as que a GFIN marcou no plano de ' +
      'contas) e mês, com data, quantidade, valor unitário e total, e o realizado de cada conta. Filtre pelo TP, período, conta e descrição.',
    acoes: ['consultar', 'exportar'],
    // US-097 (UC05.04): os perfis dos demonstrativos do TP. Bens e realizado passam pela permissão e pela RLS do orc (#544, US-085).
    perfisPadrao: { GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
  {
    codigo: 'rel.book',
    modulo: 'RELATORIOS',
    grupo: 'Prestação de contas',
    nome: 'Book mensal',
    rota: '/rel/book',
    ordem: 7,
    ajuda:
      'Emite vários relatórios do mês de uma vez, num arquivo só, uma aba por relatório. Escolha o Termo de Parceria e o período, marque os ' +
      'relatórios (ou todos) e exporte em XLSX ou PDF. Só dá para marcar os relatórios que o seu perfil pode consultar e exportar; os outros ficam desabilitados.',
    acoes: ['consultar', 'exportar'],
    // US-100 parte 1 (UC05.12, RN0445 a RN0453): os mesmos perfis dos demonstrativos do TP. Cada relatório do lote continua com a permissão própria.
    perfisPadrao: { GFIN: ['consultar', 'exportar'], DIREX: ['consultar', 'exportar'], AUDITOR: ['consultar', 'exportar'] },
  },
];

export const seedRel: Seed = {
  nome: 'rel',
  async executar(tx) {
    await instalarFuncionalidades(tx, FUNCIONALIDADES_REL);
    // Depois do catálogo: o caso exige a funcionalidade com a ação executar.
    await instalarCasosUsoIA(tx, [CASO_AJUDA_MANUAL, CASO_QUADRO_PESSOAL, CASO_COMPARATIVO_TPS, CASO_RELATORIO_EXECUTIVO, CASO_APRESENTACAO, CASO_PERGUNTE_SGO]);
  },
};
