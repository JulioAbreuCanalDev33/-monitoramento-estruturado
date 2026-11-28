import { z } from "zod";
import type { EntityDef, FieldDef } from "@/lib/entities";

function emptyToNull(value: unknown) {
  if (value === "" || value === null || value === undefined) return null;
  return value;
}

function fieldSchema(field: FieldDef): z.ZodTypeAny {
  const required = Boolean(field.required);

  if (field.type === "boolean") {
    return z.preprocess(
      (value) => value === "on" || value === "true" || value === "1" || value === true,
      z.boolean(),
    );
  }

  if (field.type === "number" || field.type === "money") {
    const base = z.preprocess(
      (value) => {
        if (value === "" || value === null || value === undefined) return undefined;
        const normalized = String(value).replace(/\./g, "").replace(",", ".");
        const number = Number(normalized);
        return Number.isNaN(number) ? value : number;
      },
      z.coerce.number({ message: "Informe um número válido." }).nonnegative({ message: "Não use valores negativos." }),
    );
    return required ? base : base.optional();
  }

  if (field.type === "date" || field.type === "datetime") {
    const base = z
      .string()
      .min(1, "Campo obrigatório.")
      .refine((value) => !Number.isNaN(Date.parse(value)), "Data inválida.");
    return required ? base : base.optional().or(z.literal(""));
  }

  if (field.type === "email") {
    const base = z.string().trim().email("Informe um e-mail válido.");
    return required ? base : base.optional().or(z.literal(""));
  }

  if (field.relation) {
    const base = z.preprocess(emptyToNull, z.string().uuid("Seleção inválida.").nullable());
    return required
      ? base.refine((value) => value !== null, "Campo obrigatório.")
      : base;
  }

  if (field.type === "select" && field.options) {
    const allowed = field.options.map((option) => option.value);
    const base = z.string().refine((value) => allowed.includes(value), "Opção inválida.");
    return required ? base : base.optional().or(z.literal(""));
  }

  const base = z.string().trim();
  return required ? base.min(1, "Campo obrigatório.") : base.optional().or(z.literal(""));
}

export function schemaForEntity(entity: EntityDef) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of entity.fields) {
    shape[field.name] = fieldSchema(field);
  }
  return z.object(shape);
}

export type ParsedEntityInput = {
  data: Record<string, unknown>;
  errors: Record<string, string>;
};

export function parseEntityInput(
  entity: EntityDef,
  formData: FormData,
): ParsedEntityInput {
  const raw: Record<string, unknown> = {};

  for (const field of entity.fields) {
    if (field.type === "boolean") {
      raw[field.name] = formData.has(field.name);
    } else {
      raw[field.name] = formData.get(field.name) ?? "";
    }
  }

  const result = schemaForEntity(entity).safeParse(raw);

  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { data: raw, errors };
  }

  const data: Record<string, unknown> = { ...result.data };
  for (const field of entity.fields) {
    if (field.relation && (data[field.name] === "" || data[field.name] === undefined)) {
      data[field.name] = null;
    }
    if ((field.type === "text" || field.type === "textarea" || field.type === "email" || field.type === "tel") && data[field.name] === "") {
      data[field.name] = null;
    }
    if ((field.type === "date" || field.type === "datetime") && data[field.name] === "") {
      data[field.name] = null;
    }
  }

  return { data, errors: {} };
}

export function toDateTimeISO(value: unknown): string | null {
  if (!value || typeof value !== "string") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function toInputDateTime(value: unknown): string {
  if (!value || typeof value !== "string") return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
