"use client";

import { Trash2 } from "lucide-react";
import { deleteUser, updateUser } from "@/lib/actions";

type Usuario = {
  id: string;
  nome: string;
  email: string;
  role: "admin" | "user";
  ativo: boolean;
  criado_em: string;
};

export function UserTable({ usuarios, currentUserId }: { usuarios: Usuario[]; currentUserId: string }) {
  return (
    <div className="app-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="app-table w-full min-w-[640px]">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Perfil</th>
              <th>Status</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => {
              const isSelf = usuario.id === currentUserId;
              return (
                <tr key={usuario.id}>
                  <td className="font-medium">
                    {usuario.nome}
                    {isSelf && <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">(você)</span>}
                  </td>
                  <td>{usuario.email}</td>
                  <td>
                    <form action={updateUser} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={usuario.id} />
                      {usuario.ativo && <input type="hidden" name="ativo" value="on" />}
                      <select
                        name="role"
                        defaultValue={usuario.role}
                        disabled={isSelf}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs outline-none focus:border-sky-500"
                      >
                        <option value="user">Operador</option>
                        <option value="admin">Administrador</option>
                      </select>
                      <button
                        type="submit"
                        disabled={isSelf}
                        className="rounded-lg px-2 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-40"
                      >
                        Salvar
                      </button>
                    </form>
                  </td>
                  <td>
                    <form action={updateUser}>
                      <input type="hidden" name="id" value={usuario.id} />
                      <input type="hidden" name="role" value={usuario.role} />
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <input
                          type="checkbox"
                          name="ativo"
                          defaultChecked={usuario.ativo}
                          disabled={isSelf}
                          onChange={(event) => event.currentTarget.form?.requestSubmit()}
                        />
                        {usuario.ativo ? "Ativo" : "Inativo"}
                      </label>
                    </form>
                  </td>
                  <td className="text-right">
                    <form action={deleteUser}>
                      <input type="hidden" name="id" value={usuario.id} />
                      <button
                        type="submit"
                        disabled={isSelf}
                        className="rounded-lg p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40"
                        title="Excluir acesso"
                        onClick={(event) => {
                          if (!window.confirm("Deseja realmente excluir este acesso?")) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
