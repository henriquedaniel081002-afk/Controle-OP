import type { OPRecord, OPStatus } from '../../src/types.js';

export function statusLegadoEhMarcado(status?: OPStatus | null): boolean {
  return status === 'impresso' || status === 'recolhido';
}

export function registroEstaMarcado(registro?: Partial<OPRecord>): boolean {
  if (!registro) return false;
  return Boolean(registro.marcado) || statusLegadoEhMarcado(registro.status as OPStatus | null);
}

export function gerarChaveOP(registro: Partial<OPRecord>): string {
  return String(registro.op || '').trim();
}

export function consolidarRegistrosPorOP(ops: Partial<OPRecord>[]) {
  const byOP = new Map<string, Partial<OPRecord>>();

  for (const raw of ops) {
    const op = gerarChaveOP(raw);
    if (!op || byOP.has(op)) continue;

    const atual: Partial<OPRecord> = {
      op,
      data_programada: raw.data_programada ? String(raw.data_programada).slice(0, 10) : null,
      codigo_produto: String(raw.codigo_produto || '').trim(),
      potencia: String(raw.potencia || '').trim(),
      linha: String(raw.linha || '').trim(),
      cliente: String(raw.cliente || '').trim(),
      qtde: raw.qtde === null || raw.qtde === undefined ? NaN : Number(raw.qtde),
      setor: String(raw.setor || '').trim(),
      chave_importacao: raw.chave_importacao ? String(raw.chave_importacao) : undefined,
      serie_inicial: null,
      serie_final: null,
      serie: null,
    };

    byOP.set(op, atual);
  }

  return Array.from(byOP.values());
}

export function normalizeDbRecord(record: Record<string, unknown>): OPRecord {
  const toIso = (value: unknown): string | null => {
    if (!value) return null;
    if (value instanceof Date) return value.toISOString();
    return String(value);
  };

  return {
    id: Number(record.id),
    op: String(record.op || ''),
    data_programada: record.data_programada instanceof Date
      ? record.data_programada.toISOString().slice(0, 10)
      : record.data_programada ? String(record.data_programada).slice(0, 10) : null,
    codigo_produto: String(record.codigo_produto || ''),
    potencia: String(record.potencia || ''),
    linha: String(record.linha || ''),
    cliente: String(record.cliente || ''),
    qtde: Number(record.qtde || 0),
    setor: String(record.setor || ''),
    status: (record.status || 'pendente_impressao') as OPStatus,
    chave_importacao: record.chave_importacao ? String(record.chave_importacao) : undefined,
    serie_inicial: record.serie_inicial === null || record.serie_inicial === undefined ? null : Number(record.serie_inicial),
    serie_final: record.serie_final === null || record.serie_final === undefined ? null : Number(record.serie_final),
    serie: record.serie ? String(record.serie) : null,
    marcado: Boolean(record.marcado),
    data_marcacao: toIso(record.data_marcacao),
    usuario_marcacao: record.usuario_marcacao ? String(record.usuario_marcacao) : null,
    data_impressao: toIso(record.data_impressao),
    usuario_impressao: record.usuario_impressao ? String(record.usuario_impressao) : null,
    data_recolhimento: toIso(record.data_recolhimento),
    usuario_recolhimento: record.usuario_recolhimento ? String(record.usuario_recolhimento) : null,
  };
}
