import { getSessionContext } from "@/lib/auth";
import { ENTITY_MAP } from "@/lib/entities";
import {
  buildPdf,
  buildXlsx,
  fetchReportRows,
  fileName,
  type ReportFilters,
} from "@/lib/report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ entidade: string }>;
};

export async function GET(request: Request, { params }: Props) {
  const session = await getSessionContext();
  if (!session) return new Response("Não autenticado", { status: 401 });

  const { entidade } = await params;
  const entity = ENTITY_MAP[entidade];
  if (!entity) return new Response("Relatório não encontrado", { status: 404 });

  const url = new URL(request.url);
  const formato = url.searchParams.get("formato") === "xlsx" ? "xlsx" : "pdf";
  const filters: ReportFilters = {
    inicio: url.searchParams.get("inicio") ?? undefined,
    fim: url.searchParams.get("fim") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
  };

  try {
    const rows = await fetchReportRows(entity, session, filters);
    const bytes = formato === "xlsx" ? await buildXlsx(entity, rows, filters) : await buildPdf(entity, rows, filters);

    return new Response(bytes as BodyInit, {
      status: 200,
      headers: {
        "Content-Type":
          formato === "xlsx"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName(entity, filters, formato)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("relatorio", error);
    return new Response("Não foi possível gerar o relatório", { status: 500 });
  }
}
