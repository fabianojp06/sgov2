'use client';
import { useState, type FormEvent } from 'react';

// Seleção do Book mensal (US-100 parte 1, UC05.12): caixa por relatório (RN0448), marcar e desmarcar todos (RN0445 a
// RN0447) e a trava de pelo menos um marcado (RN0451, repetida no servidor). Sai por GET na rota de exportação.
type Props = {
  tps: readonly { numero: string; objeto: string; inicio: string; fim: string }[];
  relatorios: readonly { id: string; uc: string; titulo: string; disponivel: boolean }[];
  podeExportar: boolean;
};

export function SelecaoBook({ tps, relatorios, podeExportar }: Props) {
  const disponiveis = relatorios.filter((r) => r.disponivel).map((r) => r.id);
  const [marcados, setMarcados] = useState<readonly string[]>([]);
  const [aviso, setAviso] = useState('');
  const alternar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const aoEnviar = (e: FormEvent<HTMLFormElement>) => {
    if (marcados.length === 0) {
      e.preventDefault();
      setAviso('Selecione pelo menos um relatório.');
    }
  };
  return (
    <form method="get" action="/rel/book/exportar" onSubmit={aoEnviar}>
      <p>
        <label htmlFor="book-tp">Termo de Parceria</label>{' '}
        <select id="book-tp" name="tp" required defaultValue="">
          <option value="">Escolha…</option>
          {tps.map((t) => (
            <option key={t.numero} value={t.numero}>
              {t.numero} – {t.objeto}
            </option>
          ))}
        </select>{' '}
        <label htmlFor="book-de">De</label> <input id="book-de" name="de" type="month" />{' '}
        <label htmlFor="book-ate">Até</label> <input id="book-ate" name="ate" type="month" />
      </p>
      <fieldset>
        <legend>Relatórios do Book</legend>
        <p>
          <button type="button" onClick={() => { setMarcados(disponiveis); setAviso(''); }}>Marcar todos</button>{' '}
          <button type="button" onClick={() => setMarcados([])}>Desmarcar todos</button>
        </p>
        <ul>
          {relatorios.map((r) => (
            <li key={r.id}>
              <label>
                <input type="checkbox" name="rel" value={r.id} disabled={!r.disponivel} checked={marcados.includes(r.id)} onChange={() => { alternar(r.id); setAviso(''); }} />{' '}
                {r.uc} – {r.titulo}
                {!r.disponivel && ' (sem permissão)'}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {aviso && <p role="alert">{aviso}</p>}
      {!podeExportar && <p role="alert">Você não tem permissão para exportar o Book.</p>}
      {podeExportar && (
        <p>
          <button type="submit" name="formato" value="xlsx">Exportar XLSX</button>{' '}
          <button type="submit" name="formato" value="pdf">Exportar PDF</button>
        </p>
      )}
    </form>
  );
}
