export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "date"
  | "datetime"
  | "number"
  | "money"
  | "textarea"
  | "select"
  | "boolean"
  | "cpf"
  | "cnpj"
  | "plate";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  relation?: { table: string; labelField: string };
  placeholder?: string;
  list?: boolean;
  help?: string;
};

export type EntityDef = {
  slug: string;
  table: string;
  title: string;
  singular: string;
  icon: string;
  fields: FieldDef[];
  searchFields: string[];
  defaultSort: string;
  statusField?: string;
};

const status = (values: string[]) =>
  values.map((value) => ({ value, label: value }));

export const ENTITIES: EntityDef[] = [
  {
    slug: "clientes",
    table: "clientes",
    title: "Clientes",
    singular: "Cliente",
    icon: "building",
    searchFields: ["nome_empresa", "cnpj", "email", "cidade"],
    defaultSort: "nome_empresa",
    statusField: "status",
    fields: [
      { name: "nome_empresa", label: "Nome da empresa", type: "text", required: true, list: true, placeholder: "Ex.: Segurança Total Ltda" },
      { name: "cnpj", label: "CNPJ", type: "cnpj", list: true },
      { name: "email", label: "E-mail", type: "email", list: true },
      { name: "telefone", label: "Telefone", type: "tel", list: true },
      { name: "cep", label: "CEP", type: "text" },
      { name: "endereco", label: "Endereço", type: "text" },
      { name: "numero", label: "Número", type: "text" },
      { name: "bairro", label: "Bairro", type: "text" },
      { name: "cidade", label: "Cidade", type: "text", list: true },
      { name: "uf", label: "UF", type: "text", placeholder: "SP" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Ativo", "Inativo", "Suspenso"]),
        list: true,
      },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
  {
    slug: "agentes",
    table: "agentes",
    title: "Agentes",
    singular: "Agente",
    icon: "users",
    searchFields: ["nome", "cpf", "email", "funcao"],
    defaultSort: "nome",
    statusField: "status",
    fields: [
      { name: "nome", label: "Nome completo", type: "text", required: true, list: true },
      { name: "cpf", label: "CPF", type: "cpf", list: true },
      { name: "rg", label: "RG", type: "text" },
      { name: "email", label: "E-mail", type: "email", list: true },
      { name: "telefone", label: "Telefone", type: "tel", list: true },
      { name: "funcao", label: "Função", type: "text", list: true, placeholder: "Ex.: Vigilante" },
      { name: "endereco", label: "Endereço", type: "text" },
      { name: "cidade", label: "Cidade", type: "text" },
      { name: "uf", label: "UF", type: "text", placeholder: "SP" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Ativo", "Inativo", "De férias"]),
        list: true,
      },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
  {
    slug: "atendimentos",
    table: "atendimentos",
    title: "Atendimentos",
    singular: "Atendimento",
    icon: "clipboard",
    searchFields: ["descricao", "local_atendimento", "status"],
    defaultSort: "data_hora",
    statusField: "status",
    fields: [
      { name: "cliente_id", label: "Cliente", type: "select", required: true, relation: { table: "clientes", labelField: "nome_empresa" }, list: true },
      { name: "agente_id", label: "Agente", type: "select", relation: { table: "agentes", labelField: "nome" }, list: true },
      { name: "data_hora", label: "Data e hora", type: "datetime", required: true, list: true },
      { name: "descricao", label: "Descrição", type: "textarea", required: true, list: true },
      { name: "local_atendimento", label: "Local do atendimento", type: "text", list: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Em andamento", "Concluído", "Cancelado"]),
        list: true,
      },
      { name: "quilometragem", label: "Quilometragem (km)", type: "number" },
      { name: "tempo_minutos", label: "Tempo no local (min)", type: "number" },
      { name: "valor", label: "Valor (R$)", type: "money" },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
  {
    slug: "rondas",
    table: "rondas",
    title: "Rondas periódicas",
    singular: "Ronda",
    icon: "route",
    searchFields: ["local_ronda", "descricao", "status"],
    defaultSort: "data_hora",
    statusField: "status",
    fields: [
      { name: "cliente_id", label: "Cliente", type: "select", required: true, relation: { table: "clientes", labelField: "nome_empresa" }, list: true },
      { name: "agente_id", label: "Agente", type: "select", relation: { table: "agentes", labelField: "nome" }, list: true },
      { name: "data_hora", label: "Data e hora", type: "datetime", required: true, list: true },
      { name: "local_ronda", label: "Local da ronda", type: "text", required: true, list: true },
      { name: "descricao", label: "Descrição", type: "textarea" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Programada", "Em andamento", "Concluída", "Cancelada"]),
        list: true,
      },
      { name: "duracao_minutos", label: "Duração (min)", type: "number" },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
  {
    slug: "ocorrencias",
    table: "ocorrencias",
    title: "Ocorrências veiculares",
    singular: "Ocorrência",
    icon: "alert",
    searchFields: ["descricao", "veiculo", "placa", "numero"],
    defaultSort: "data_hora",
    statusField: "status",
    fields: [
      { name: "cliente_id", label: "Cliente", type: "select", relation: { table: "clientes", labelField: "nome_empresa" }, list: true },
      { name: "veiculo", label: "Veículo", type: "text", list: true },
      { name: "placa", label: "Placa", type: "plate", list: true },
      { name: "numero", label: "Número", type: "text", list: true },
      { name: "data_hora", label: "Data e hora", type: "datetime", required: true, list: true },
      { name: "descricao", label: "Descrição dos fatos", type: "textarea", required: true, list: true },
      { name: "local_ocorrencia", label: "Local", type: "text" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Em análise", "Em andamento", "Resolvida", "Arquivada"]),
        list: true,
      },
      { name: "valor", label: "Valor (R$)", type: "money" },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
  {
    slug: "vigilancias",
    table: "vigilancias",
    title: "Vigilância veicular",
    singular: "Vigilância",
    icon: "shield",
    searchFields: ["veiculo", "placa", "condutor"],
    defaultSort: "data_hora",
    statusField: "status",
    fields: [
      { name: "cliente_id", label: "Cliente", type: "select", relation: { table: "clientes", labelField: "nome_empresa" }, list: true },
      { name: "veiculo", label: "Veículo", type: "text", required: true, list: true },
      { name: "placa", label: "Placa", type: "plate", required: true, list: true },
      { name: "condutor", label: "Condutor", type: "text", list: true },
      { name: "cpf_condutor", label: "CPF do condutor", type: "cpf" },
      { name: "data_hora", label: "Data e hora", type: "datetime", required: true, list: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Em monitoramento", "Recuperado", "Encerrado"]),
        list: true,
      },
      { name: "veiculo_recuperado", label: "Veículo recuperado", type: "boolean" },
      { name: "condutor_proprietario", label: "Condutor é o proprietário", type: "boolean" },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
  {
    slug: "prestadores",
    table: "prestadores",
    title: "Prestadores",
    singular: "Prestador",
    icon: "briefcase",
    searchFields: ["nome", "documento", "servico", "email"],
    defaultSort: "nome",
    statusField: "status",
    fields: [
      { name: "nome", label: "Nome / Razão social", type: "text", required: true, list: true },
      { name: "tipo_documento", label: "Tipo de documento", type: "select", options: status(["CNPJ", "CPF"]), list: true },
      { name: "documento", label: "CPF / CNPJ", type: "text", list: true },
      { name: "email", label: "E-mail", type: "email", list: true },
      { name: "telefone", label: "Telefone", type: "tel" },
      { name: "servico", label: "Serviço prestado", type: "text", list: true },
      { name: "banco", label: "Banco", type: "text" },
      { name: "agencia", label: "Agência", type: "text" },
      { name: "conta", label: "Conta", type: "text" },
      { name: "pix", label: "PIX", type: "text" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: status(["Ativo", "Inativo"]),
        list: true,
      },
      { name: "observacoes", label: "Observações", type: "textarea" },
    ],
  },
];

export const ENTITY_MAP: Record<string, EntityDef> = Object.fromEntries(
  ENTITIES.map((entity) => [entity.slug, entity]),
);

export function getEntity(slug: string): EntityDef | undefined {
  return ENTITY_MAP[slug];
}

export function listField(entity: EntityDef): FieldDef {
  return entity.fields.find((field) => field.list) ?? entity.fields[0];
}
