import Link from "next/link";
import { requireAuthenticatedUser } from "@/app/_server/authorization";
import { getVisibleNavigationItems } from "@/components/layout/navigation";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await requireAuthenticatedUser();
  const accessibleSections = getVisibleNavigationItems(user.actor).filter(
    (item) => item.href !== "/",
  );

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Sesión activa
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">
          {user.displayName}
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Identificador</dt>
            <dd className="mt-0.5 font-mono text-sm text-slate-900">
              {user.loginIdentifier}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Rol asignado</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {user.roleName}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="accessible-sections-heading" className="space-y-3">
        <h3 id="accessible-sections-heading" className="text-base font-semibold text-slate-900">
          Accesos disponibles
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {accessibleSections.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-slate-400"
            >
              <p className="text-sm font-semibold text-slate-900">{item.label}</p>
              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
