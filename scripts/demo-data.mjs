import { createClient } from "@supabase/supabase-js";
import PDFDocument, { registerStdFonts } from "pdfkit";
import helvetica from "pdfkit/standard-fonts/Helvetica";
import helveticaBold from "pdfkit/standard-fonts/HelveticaBold";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local");
  process.exit(1);
}

const ORG_ID = "11111111-1111-1111-1111-111111111111";
const uid = (grupo, n) => `${grupo}-0000-4000-8000-${String(n).padStart(12, "0")}`;

const IDS = {
  clientes: {
    seguranca: uid("a1000000", 1),
    alpha: uid("a1000000", 2),
    varejista: uid("a1000000", 3),
    jardimSul: uid("a1000000", 4),
  },
  agentes: {
    carlos: uid("a2000000", 1),
    ana: uid("a2000000", 2),
    rogerio: uid("a2000000", 3),
    juliana: uid("a2000000", 4),
  },
  prestadores: {
    guardiao: uid("a3000000", 1),
    rastrear: uid("a3000000", 2),
    oficina: uid("a3000000", 3),
  },
  atendimentos: {
    preventivo: uid("a4000000", 1),
    vistoria: uid("a4000000", 2),
    alarme: uid("a4000000", 3),
    cancelado: uid("a4000000", 4),
  },
  rondas: {
    noturna: uid("a5000000", 1),
    madrugada: uid("a5000000", 2),
    programada: uid("a5000000", 3),
    cd: uid("a5000000", 4),
  },
  ocorrencias: {
    furto: uid("a6000000", 1),
    colisao: uid("a6000000", 2),
    alarme: uid("a6000000", 3),
    dano: uid("a6000000", 4),
  },
  vigilancias: {
    transit: uid("a7000000", 1),
    corolla: uid("a7000000", 2),
    civic: uid("a7000000", 3),
    sprinter: uid("a7000000", 4),
  },
  anexos: {
    relatorio: uid("a8000000", 1),
  },
};

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function upsert(table, rows) {
  const { error } = await supabase.from(table).upsert(rows, { onConflict: "id" });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`✓ ${table}: ${rows.length} registro(s)`);
}

async function userIds() {
  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw new Error(`busca de usuários: ${error.message}`);
  const find = (email) => data.users.find((user) => user.email === email)?.id ?? null;
  return {
    admin: find("admin@monitoramento.com"),
    user: find("usuario@monitoramento.com"),
  };
}

async function buildReportPdf() {
  registerStdFonts(helvetica, helveticaBold);
  const doc = new PDFDocument({
    size: "A4",
    info: {
      Title: "Relatório de ocorrência OC-2026-0187",
      Author: "Monitoramento Estruturado",
    },
  });
  const chunks = [];
  const done = new Promise((resolve) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", resolve);
  });

  doc.font("Helvetica-Bold").fontSize(16).text("Relatório de ocorrência");
  doc.moveDown(0.6);
  doc.font("Helvetica").fontSize(10);
  doc.text("Número: OC-2026-0187");
  doc.text("Cliente: Grupo Alpha Logística");
  doc.text("Veículo: Ford Transit - ABC1D23");
  doc.text("Data: 27/11/2026, 18:45");
  doc.text("Status: Em andamento");
  doc.moveDown();
  doc.font("Helvetica-Bold").text("Descrição dos fatos");
  doc.font("Helvetica").text(
    "Veículo de carga abordado em via pública; condutor relatou tentativa de furto de carga. " +
      "Equipe de monitoramento acionou a central e a polícia militar. Carga recuperada, aguardando laudo final.",
  );
  doc.moveDown();
  doc.text("Documento gerado automaticamente para fins de demonstração.");
  doc.end();
  await done;
  return Buffer.concat(chunks);
}

async function main() {
  const { error: orgError } = await supabase
    .from("organizations")
    .upsert({ id: ORG_ID, nome: "Monitoramento Demonstração" });
  if (orgError) throw new Error(`organização: ${orgError.message}`);

  await upsert("clientes", [
    {
      id: IDS.clientes.seguranca,
      nome_empresa: "Segurança Total Ltda",
      cnpj: "12.345.678/0001-90",
      email: "contato@segurancatotal.com.br",
      telefone: "(11) 4002-8922",
      cep: "01310-100",
      endereco: "Avenida Paulista",
      numero: "1000",
      bairro: "Bela Vista",
      cidade: "São Paulo",
      uf: "SP",
      status: "Ativo",
      observacoes: "Contrato de monitoramento de 12 unidades e vigilância patrimonial noturna.",
      created_at: "2026-11-20T09:00:00-03:00",
      updated_at: "2026-11-27T18:00:00-03:00",
    },
    {
      id: IDS.clientes.alpha,
      nome_empresa: "Grupo Alpha Logística",
      cnpj: "23.456.789/0001-10",
      email: "operacoes@alphalog.com.br",
      telefone: "(19) 3333-1220",
      cep: "13050-000",
      endereco: "Rodovia Anhanguera",
      numero: "KM 32",
      bairro: "Distrito Industrial",
      cidade: "Campinas",
      uf: "SP",
      status: "Ativo",
      observacoes: "Frota de 28 veículos com rastreamento e rondas no centro de distribuição.",
      created_at: "2026-11-21T10:00:00-03:00",
      updated_at: "2026-11-28T08:00:00-03:00",
    },
    {
      id: IDS.clientes.varejista,
      nome_empresa: "Comércio Varejista Norte Ltda",
      cnpj: "34.567.890/0001-21",
      email: "financeiro@vnorte.com.br",
      telefone: "(11) 2666-3311",
      cep: "06600-000",
      endereco: "Rua das Palmeiras",
      numero: "245",
      bairro: "Centro",
      cidade: "Jandira",
      uf: "SP",
      status: "Suspenso",
      observacoes: "Aguardando regularização contratual para retomada dos atendimentos.",
      created_at: "2026-11-22T11:00:00-03:00",
      updated_at: "2026-11-25T10:30:00-03:00",
    },
    {
      id: IDS.clientes.jardimSul,
      nome_empresa: "Condomínio Residencial Jardim Sul",
      cnpj: "45.678.901/0001-32",
      email: "administracao@jardimsul.com.br",
      telefone: "(11) 4788-1020",
      cep: "06612-000",
      endereco: "Rua das Acácias",
      numero: "80",
      bairro: "Jardim Sul",
      cidade: "Jandira",
      uf: "SP",
      status: "Ativo",
      observacoes: "Portaria 24h e rondas periódicas no perímetro.",
      created_at: "2026-11-23T09:30:00-03:00",
      updated_at: "2026-11-28T09:20:00-03:00",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  await upsert("agentes", [
    {
      id: IDS.agentes.carlos,
      nome: "Carlos Eduardo Martins",
      cpf: "123.456.789-00",
      rg: "12.345.678-9",
      email: "carlos.martins@monitoramento.com",
      telefone: "(11) 98877-1122",
      funcao: "Vigilante",
      endereco: "Rua São Paulo, 410",
      cidade: "Jandira",
      uf: "SP",
      status: "Ativo",
      observacoes: "Supervisor da equipe noturna.",
    },
    {
      id: IDS.agentes.ana,
      nome: "Ana Paula Souza",
      cpf: "234.567.890-11",
      rg: "23.456.789-0",
      email: "ana.souza@monitoramento.com",
      telefone: "(11) 97766-3344",
      funcao: "Monitora de CFTV",
      endereco: "Rua Augusta, 980",
      cidade: "São Paulo",
      uf: "SP",
      status: "Ativo",
      observacoes: "Monitoramento remoto e conferência de câmeras.",
    },
    {
      id: IDS.agentes.rogerio,
      nome: "Rogério Almeida",
      cpf: "345.678.901-22",
      rg: "34.567.890-1",
      email: "rogerio.almeida@monitoramento.com",
      telefone: "(11) 96655-6677",
      funcao: "Vigilante",
      endereco: "Av. Independência, 1500",
      cidade: "Campinas",
      uf: "SP",
      status: "De férias",
      observacoes: "Escala de 20/11 a 30/11.",
    },
    {
      id: IDS.agentes.juliana,
      nome: "Juliana Rocha",
      cpf: "456.789.012-33",
      rg: "45.678.901-2",
      email: "juliana.rocha@monitoramento.com",
      telefone: "(11) 95544-8899",
      funcao: "Coordenadora de campo",
      endereco: "Rua das Acácias, 210",
      cidade: "Jandira",
      uf: "SP",
      status: "Ativo",
      observacoes: "Coordenação de equipes e relatórios.",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  await upsert("prestadores", [
    {
      id: IDS.prestadores.guardiao,
      nome: "Guardião Serviços Terceirizados Ltda",
      tipo_documento: "CNPJ",
      documento: "56.789.012/0001-43",
      email: "contato@guardiaoservicos.com.br",
      telefone: "(11) 4222-1100",
      servico: "Vigilância patrimonial",
      banco: "Banco do Brasil",
      agencia: "1234-5",
      conta: "56789-0",
      pix: "contato@guardiaoservicos.com.br",
      status: "Ativo",
      observacoes: "Nota fiscal mensal.",
    },
    {
      id: IDS.prestadores.rastrear,
      nome: "Rastrear Telemetria ME",
      tipo_documento: "CNPJ",
      documento: "67.890.123/0001-54",
      email: "suporte@rastrear.com.br",
      telefone: "(19) 3211-7788",
      servico: "Rastreamento e telemetria",
      banco: "Itaú",
      agencia: "9876",
      conta: "12345-6",
      pix: "suporte@rastrear.com.br",
      status: "Ativo",
      observacoes: "SLA de 15 minutos para ocorrências.",
    },
    {
      id: IDS.prestadores.oficina,
      nome: "Oficina Central Auto",
      tipo_documento: "CPF",
      documento: "789.012.345-67",
      email: "oficinacentral@email.com",
      telefone: "(11) 4455-6677",
      servico: "Recuperação e guincho",
      banco: "Caixa",
      agencia: "1122",
      conta: "001234-5",
      pix: "78901234567",
      status: "Ativo",
      observacoes: "Acionamento via central 24h.",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  await upsert("atendimentos", [
    {
      id: IDS.atendimentos.preventivo,
      cliente_id: IDS.clientes.seguranca,
      agente_id: IDS.agentes.carlos,
      data_hora: "2026-11-27T08:30:00-03:00",
      descricao:
        "Atendimento preventivo de rotina com verificação de câmeras e teste de comunicação com a central.",
      local_atendimento: "Matriz - Avenida Paulista, 1000",
      status: "Concluído",
      quilometragem: 18.5,
      tempo_minutos: 45,
      valor: 350,
      observacoes: "Sem anomalias.",
    },
    {
      id: IDS.atendimentos.vistoria,
      cliente_id: IDS.clientes.alpha,
      agente_id: IDS.agentes.ana,
      data_hora: "2026-11-27T14:10:00-03:00",
      descricao: "Vistoria no pátio de manobras e conferência dos lacres dos veículos.",
      local_atendimento: "CD Campinas - KM 32",
      status: "Concluído",
      quilometragem: 42,
      tempo_minutos: 60,
      valor: 520,
      observacoes: "Dois lacres substituídos.",
    },
    {
      id: IDS.atendimentos.alarme,
      cliente_id: IDS.clientes.jardimSul,
      agente_id: IDS.agentes.juliana,
      data_hora: "2026-11-28T09:15:00-03:00",
      descricao: "Acionamento por disparo de alarme na portaria; equipe deslocada para verificação.",
      local_atendimento: "Rua das Acácias, 80",
      status: "Em andamento",
      quilometragem: 7,
      tempo_minutos: 30,
      valor: 280,
      observacoes: "Falso positivo em análise.",
    },
    {
      id: IDS.atendimentos.cancelado,
      cliente_id: IDS.clientes.varejista,
      agente_id: IDS.agentes.rogerio,
      data_hora: "2026-11-25T10:00:00-03:00",
      descricao: "Visita técnica agendada para instalação de sensoramento.",
      local_atendimento: "Rua das Palmeiras, 245",
      status: "Cancelado",
      observacoes: "Cancelado pelo cliente.",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  await upsert("rondas", [
    {
      id: IDS.rondas.noturna,
      cliente_id: IDS.clientes.seguranca,
      agente_id: IDS.agentes.carlos,
      data_hora: "2026-11-27T22:00:00-03:00",
      local_ronda: "Avenida Paulista, 1000",
      descricao: "Ronda noturna periódica nas dependências externas.",
      status: "Concluída",
      duracao_minutos: 90,
      observacoes: "Área livre.",
    },
    {
      id: IDS.rondas.madrugada,
      cliente_id: IDS.clientes.jardimSul,
      agente_id: IDS.agentes.juliana,
      data_hora: "2026-11-28T00:30:00-03:00",
      local_ronda: "Rua das Acácias, 80",
      descricao: "Ronda de madrugada com conferência de portões.",
      status: "Concluída",
      duracao_minutos: 60,
    },
    {
      id: IDS.rondas.programada,
      cliente_id: IDS.clientes.alpha,
      agente_id: IDS.agentes.ana,
      data_hora: "2026-11-28T06:00:00-03:00",
      local_ronda: "Rodovia Anhanguera, KM 32",
      descricao: "Ronda programada no pátio da transportadora.",
      status: "Programada",
      duracao_minutos: 120,
      observacoes: "Aguardando confirmação da equipe.",
    },
    {
      id: IDS.rondas.cd,
      cliente_id: IDS.clientes.alpha,
      agente_id: IDS.agentes.rogerio,
      data_hora: "2026-11-26T04:00:00-03:00",
      local_ronda: "CD Campinas",
      descricao: "Ronda de rotina no centro de distribuição.",
      status: "Concluída",
      duracao_minutos: 75,
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  await upsert("ocorrencias", [
    {
      id: IDS.ocorrencias.furto,
      cliente_id: IDS.clientes.alpha,
      veiculo: "Ford Transit",
      placa: "ABC1D23",
      numero: "OC-2026-0187",
      data_hora: "2026-11-27T18:45:00-03:00",
      descricao:
        "Veículo de carga abordado em via pública; condutor relatou tentativa de furto de carga. Equipe de monitoramento acionou a central e a polícia militar.",
      local_ocorrencia: "Rodovia Anhanguera, KM 30",
      status: "Em andamento",
      valor: 1200,
      observacoes: "Carga recuperada; aguardando laudo final.",
      created_at: "2026-11-27T18:50:00-03:00",
      updated_at: "2026-11-28T08:10:00-03:00",
    },
    {
      id: IDS.ocorrencias.colisao,
      cliente_id: IDS.clientes.seguranca,
      veiculo: "Toyota Corolla",
      placa: "XYZ9A88",
      numero: "OC-2026-0186",
      data_hora: "2026-11-26T12:20:00-03:00",
      descricao: "Colisão leve no estacionamento da matriz, sem feridos.",
      local_ocorrencia: "Avenida Paulista, 1000",
      status: "Resolvida",
      valor: 850,
      observacoes: "Seguro acionado.",
      created_at: "2026-11-26T12:25:00-03:00",
      updated_at: "2026-11-26T13:00:00-03:00",
    },
    {
      id: IDS.ocorrencias.alarme,
      cliente_id: IDS.clientes.jardimSul,
      veiculo: "Honda Civic",
      placa: "JKL4B55",
      numero: "OC-2026-0185",
      data_hora: "2026-11-25T21:10:00-03:00",
      descricao: "Disparo de alarme veicular em área residencial.",
      local_ocorrencia: "Rua das Acácias, 80",
      status: "Em análise",
      valor: 300,
      observacoes: "Imagens em análise.",
      created_at: "2026-11-25T21:15:00-03:00",
      updated_at: "2026-11-26T09:00:00-03:00",
    },
    {
      id: IDS.ocorrencias.dano,
      cliente_id: IDS.clientes.varejista,
      veiculo: "Fiat Strada",
      placa: "QRS7C11",
      numero: "OC-2026-0184",
      data_hora: "2026-11-24T16:00:00-03:00",
      descricao: "Danos causados por objeto na via pública.",
      local_ocorrencia: "Centro, Jandira",
      status: "Arquivada",
      valor: 450,
      observacoes: "Sem testemunhas.",
      created_at: "2026-11-24T16:05:00-03:00",
      updated_at: "2026-11-24T17:00:00-03:00",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  await upsert("vigilancias", [
    {
      id: IDS.vigilancias.transit,
      cliente_id: IDS.clientes.alpha,
      veiculo: "Ford Transit",
      placa: "ABC1D23",
      condutor: "Márcio Nunes",
      cpf_condutor: "111.222.333-44",
      data_hora: "2026-11-27T18:45:00-03:00",
      status: "Em monitoramento",
      veiculo_recuperado: false,
      condutor_proprietario: false,
      observacoes: "Rastreador ativo; última posição no KM 30.",
    },
    {
      id: IDS.vigilancias.corolla,
      cliente_id: IDS.clientes.seguranca,
      veiculo: "Toyota Corolla",
      placa: "XYZ9A88",
      condutor: "Fernanda Lima",
      cpf_condutor: "222.333.444-55",
      data_hora: "2026-11-26T12:20:00-03:00",
      status: "Encerrado",
      veiculo_recuperado: true,
      condutor_proprietario: true,
      observacoes: "Veículo localizado e liberado.",
    },
    {
      id: IDS.vigilancias.civic,
      cliente_id: IDS.clientes.jardimSul,
      veiculo: "Honda Civic",
      placa: "JKL4B55",
      condutor: "Rafael Costa",
      cpf_condutor: "333.444.555-66",
      data_hora: "2026-11-25T21:10:00-03:00",
      status: "Recuperado",
      veiculo_recuperado: true,
      condutor_proprietario: true,
      observacoes: "Veículo recuperado em via pública.",
    },
    {
      id: IDS.vigilancias.sprinter,
      cliente_id: IDS.clientes.alpha,
      veiculo: "Mercedes Sprinter",
      placa: "TUV6D99",
      condutor: "Sérgio Alves",
      cpf_condutor: "444.555.666-77",
      data_hora: "2026-11-28T07:30:00-03:00",
      status: "Em monitoramento",
      veiculo_recuperado: false,
      condutor_proprietario: false,
      observacoes: "Monitoramento preventivo em operação.",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  const users = await userIds();
  await upsert("audit_logs", [
    {
      id: 9101,
      user_id: users.admin,
      acao: "criar",
      entidade: "clientes",
      entidade_id: IDS.clientes.seguranca,
      detalhes: { nome_empresa: "Segurança Total Ltda" },
      created_at: "2026-11-20T09:05:00-03:00",
    },
    {
      id: 9102,
      user_id: users.admin,
      acao: "criar",
      entidade: "agentes",
      entidade_id: IDS.agentes.carlos,
      detalhes: { nome: "Carlos Eduardo Martins" },
      created_at: "2026-11-21T10:30:00-03:00",
    },
    {
      id: 9103,
      user_id: users.user,
      acao: "criar",
      entidade: "ocorrencias",
      entidade_id: IDS.ocorrencias.furto,
      detalhes: { numero: "OC-2026-0187" },
      created_at: "2026-11-27T18:52:00-03:00",
    },
    {
      id: 9104,
      user_id: users.admin,
      acao: "editar",
      entidade: "ocorrencias",
      entidade_id: IDS.ocorrencias.furto,
      detalhes: { status: "Em andamento" },
      created_at: "2026-11-28T08:10:00-03:00",
    },
    {
      id: 9105,
      user_id: users.user,
      acao: "criar",
      entidade: "vigilancias",
      entidade_id: IDS.vigilancias.sprinter,
      detalhes: { placa: "TUV6D99" },
      created_at: "2026-11-28T07:35:00-03:00",
    },
  ].map((row) => ({ ...row, organization_id: ORG_ID })));

  const pdf = await buildReportPdf();
  const nome = "relatorio-ocorrencia-OC-2026-0187.pdf";
  const path = `${ORG_ID}/ocorrencias/${IDS.ocorrencias.furto}/${nome}`;
  const { error: uploadError } = await supabase.storage
    .from("anexos")
    .upload(path, pdf, { contentType: "application/pdf", upsert: true });
  if (uploadError) throw new Error(`upload do anexo: ${uploadError.message}`);

  const { error: anexoError } = await supabase.from("anexos").upsert(
    {
      id: IDS.anexos.relatorio,
      organization_id: ORG_ID,
      entidade: "ocorrencias",
      entidade_id: IDS.ocorrencias.furto,
      nome,
      path,
      content_type: "application/pdf",
      tamanho: pdf.length,
      created_at: "2026-11-27T19:30:00-03:00",
    },
    { onConflict: "id" },
  );
  if (anexoError) throw new Error(`anexos: ${anexoError.message}`);
  console.log(`✓ anexos: 1 registro (${pdf.length} bytes)`);

  console.log("\nDados de demonstração prontos. O script é idempotente e pode ser executado novamente.");
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
