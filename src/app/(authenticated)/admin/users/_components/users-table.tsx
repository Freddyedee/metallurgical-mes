import Link from "next/link";
import type { AdminUserDto } from "@/modules/identity/application/dto/admin-user.dto";
import { getRoleName } from "@/modules/identity/domain/role";

export interface UsersTableProps {
  readonly users: readonly AdminUserDto[];
  readonly canReadUser: boolean;
}

export function UsersTable({ users, canReadUser }: UsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No hay cuentas registradas.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <tr>
            <th scope="col" className="px-4 py-3">Nombre</th>
            <th scope="col" className="px-4 py-3">Identificador</th>
            <th scope="col" className="px-4 py-3">Correo</th>
            <th scope="col" className="px-4 py-3">Rol</th>
            <th scope="col" className="px-4 py-3">Estado</th>
            {canReadUser ? (
              <th scope="col" className="px-4 py-3 text-right">Acciones</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">
                {user.firstName} {user.lastName}
              </td>
              <td className="px-4 py-3 font-mono text-slate-700">{user.loginIdentifier}</td>
              <td className="px-4 py-3 text-slate-700">{user.email}</td>
              <td className="px-4 py-3 text-slate-700">{getRoleName(user.role)}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    user.status === "ACTIVE"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {user.status === "ACTIVE" ? "Activa" : "Inactiva"}
                </span>
              </td>
              {canReadUser ? (
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="font-medium text-sky-700 hover:text-sky-900 underline-offset-2 hover:underline"
                  >
                    Administrar
                  </Link>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
