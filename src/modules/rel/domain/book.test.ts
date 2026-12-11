import { describe, expect, it } from 'vitest';
import { lerSelecaoBook, MENSAGENS_BOOK, RELATORIOS_BOOK } from './book';

describe('lerSelecaoBook (RN0448 a RN0451)', () => {
  it('sem nenhum marcado: recusa (RN0451)', () => {
    expect(lerSelecaoBook({})).toEqual({ ok: false, erro: MENSAGENS_BOOK.NENHUM_SELECIONADO });
    expect(lerSelecaoBook({ rel: [] })).toEqual({ ok: false, erro: MENSAGENS_BOOK.NENHUM_SELECIONADO });
    expect(lerSelecaoBook(null)).toEqual({ ok: false, erro: MENSAGENS_BOOK.NENHUM_SELECIONADO });
  });
  it('um só, ou vários, na ordem do registro e sem repetir (RN0450)', () => {
    expect(lerSelecaoBook({ rel: 'salarios' })).toEqual({ ok: true, ids: ['salarios'] });
    expect(lerSelecaoBook({ rel: ['salarios', 'viagens', 'salarios'] })).toEqual({ ok: true, ids: ['viagens', 'salarios'] });
  });
  it('todos marcados dão todos os relatórios (RN0445)', () => {
    expect(lerSelecaoBook({ rel: RELATORIOS_BOOK.map((r) => r.id) })).toEqual({ ok: true, ids: RELATORIOS_BOOK.map((r) => r.id) });
  });
  it('id fora da categoria Book: recusa (RN0449)', () => {
    expect(lerSelecaoBook({ rel: ['viagens', 'despesas'] })).toEqual({ ok: false, erro: MENSAGENS_BOOK.RELATORIO_INVALIDO });
  });
  it('os ids do registro são únicos e cada um tem funcionalidade própria', () => {
    expect(new Set(RELATORIOS_BOOK.map((r) => r.id)).size).toBe(RELATORIOS_BOOK.length);
    expect(new Set(RELATORIOS_BOOK.map((r) => r.funcionalidade)).size).toBe(RELATORIOS_BOOK.length);
  });
});
