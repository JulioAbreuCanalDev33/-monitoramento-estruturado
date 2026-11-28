"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { EntityDef, FieldDef } from "@/lib/entities";
import type { FormState } from "@/lib/form-state";
import { initialFormState } from "@/lib/form-state";
import { toInputDateTime } from "@/lib/validation";
import { SubmitButton } from "@/components/SubmitButton";

type Action = (prevState: FormState, formData: FormData) => Promise<FormState>;

type Props = {
  entity: EntityDef;
  action: Action;
  values?: Record<string, unknown>;
  selectOptions: Record<string, { value: string; label: string }[]>;
  mode: "create" | "edit";
};

function renderField(
  field: FieldDef,
  value: unknown,
  error?: string,
  options?: { value: string; label: string }[],
) {
  const id = `campo-${field.name}`;
  const baseClass = "app-input";
  const describedBy = error ? `${id}-erro` : undefined;
  const common = {
    id,
    name: field.name,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    className: baseClass,
  };

  let input: React.ReactNode;

  if (field.type === "textarea") {
    input = <textarea {...common} rows={4} defaultValue={typeof value === "string" ? value : ""} placeholder={field.placeholder} />;
  } else if (field.type === "select") {
    const current = typeof value === "string" ? value : "";
    input = (
      <select {...common} defaultValue={current}>
        <option value="">{field.required ? "Selecione..." : "Nenhum"}</option>
        {(options ?? field.options ?? []).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === "boolean") {
    input = (
      <label className="inline-flex items-center gap-2 pt-2">
        <input
          type="checkbox"
          id={id}
          name={field.name}
          defaultChecked={Boolean(value)}
          className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-sky-700 dark:text-sky-300 focus:ring-sky-500"
        />
        <span className="text-sm text-slate-700 dark:text-slate-300">Sim</span>
      </label>
    );
  } else if (field.type === "datetime") {
    input = <input {...common} type="datetime-local" defaultValue={toInputDateTime(value)} />;
  } else if (field.type === "date") {
    input = <input {...common} type="date" defaultValue={typeof value === "string" ? value.slice(0, 10) : ""} />;
  } else if (field.type === "number" || field.type === "money") {
    input = (
      <input
        {...common}
        type="number"
        min="0"
        step={field.type === "money" ? "0.01" : "1"}
        defaultValue={value === null || value === undefined ? "" : String(value)}
        placeholder={field.placeholder}
      />
    );
  } else if (field.type === "email") {
    input = <input {...common} type="email" defaultValue={typeof value === "string" ? value : ""} placeholder={field.placeholder} />;
  } else {
    input = <input {...common} type="text" defaultValue={typeof value === "string" ? value : ""} placeholder={field.placeholder} />;
  }

  return (
    <div key={field.name} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
      {field.type !== "boolean" && (
        <label className="app-label" htmlFor={id}>
          {field.label} {field.required && <span className="text-rose-600 dark:text-rose-400">*</span>}
        </label>
      )}
      {field.type === "boolean" && <span className="app-label block">{field.label}</span>}
      {input}
      {error && (
        <p id={`${id}-erro`} className="mt-1 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function EntityForm({ entity, action, values = {}, selectOptions, mode }: Props) {
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {entity.fields.map((field) =>
          renderField(field, values[field.name], state.fieldErrors[field.name], selectOptions[field.name]),
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 sm:flex-row sm:justify-end">
        <Link href={`/${entity.slug}`} className="app-btn-soft">
          Cancelar
        </Link>
        <div className="sm:w-56">
          <SubmitButton>{mode === "edit" ? "Atualizar registro" : "Cadastrar registro"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
