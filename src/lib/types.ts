export type TipoTarefa = "dinheiro" | "pontos";
export type StatusOcorrencia = "a_fazer" | "aguardando" | "concluida" | "rejeitada";

export type Filho = {
  id: string;
  familia_id: string;
  nome: string;
  avatar: string | null;
  cor: string | null;
  base_mesada: number;
  piso: number;
  teto: number;
};

export type Tarefa = {
  id: string;
  familia_id: string;
  titulo: string;
  descricao: string | null;
  icone: string | null;
  tipo: TipoTarefa;
  valor: number;
  desconta_se_faltar: boolean;
  recorrencia: number[];
  horario_limite: string | null;
  ativo: boolean;
};

export type Ocorrencia = {
  id: string;
  tarefa_id: string;
  filho_id: string;
  data: string;
  status: StatusOcorrencia;
  progresso: number;
  marcada_em: string | null;
  aprovado_em: string | null;
  motivo_rejeicao: string | null;
  tarefa?: Tarefa;
};
