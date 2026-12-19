import type { OwnProfileDto } from "@/modules/identity/application/dto/own-profile.dto";

export interface ProfileDetailsProps {
  readonly profile: OwnProfileDto;
}

const STATUS_LABELS: Readonly<Record<OwnProfileDto["status"], string>> = {
  ACTIVE: "Activa",
  INACTIVE: "Inactiva",
};

export function ProfileDetails({ profile }: ProfileDetailsProps) {
  return (
    <section
      aria-labelledby="profile-heading"
      className="rounded-lg border border-slate-200 bg-white p-6"
    >
      <div className="border-b border-slate-200 pb-4">
        <h2 id="profile-heading" className="text-xl font-semibold text-slate-900">
          Mi perfil
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Información de solo lectura de tu cuenta registrada en el MES.
        </p>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Nombre
          </dt>
          <dd className="mt-1 text-sm text-slate-900">{profile.firstName}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Apellido
          </dt>
          <dd className="mt-1 text-sm text-slate-900">{profile.lastName}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Identificador de acceso
          </dt>
          <dd className="mt-1 font-mono text-sm text-slate-900">
            {profile.loginIdentifier}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Correo electrónico
          </dt>
          <dd className="mt-1 text-sm text-slate-900">{profile.email}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Rol oficial
          </dt>
          <dd className="mt-1 text-sm text-slate-900">
            {profile.roleName}{" "}
            <span className="font-mono text-xs text-slate-500">({profile.roleCode})</span>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Estado de la cuenta
          </dt>
          <dd className="mt-1 text-sm font-medium text-emerald-700">
            {STATUS_LABELS[profile.status]}
          </dd>
        </div>
      </dl>
    </section>
  );
}
