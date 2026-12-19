import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/app/_server/authorization";
import { LoginForm } from "@/app/login/_components/login-form";
import { Alert } from "@/components/ui/alert";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  let serviceUnavailable = false;
  let existingUser = null;

  try {
    existingUser = await getAuthenticatedUser();
  } catch {
    serviceUnavailable = true;
  }

  if (existingUser) {
    redirect("/");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <main className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            MES Metalúrgico
          </p>
          <h1 className="text-2xl font-semibold text-slate-900">Iniciar sesión</h1>
          <p className="text-sm text-slate-600">
            Acceso exclusivo para personal autorizado de planta.
          </p>
        </div>

        {serviceUnavailable ? (
          <Alert variant="error" className="mb-4">
            El servicio de autenticación no está disponible en este momento. Intenta nuevamente más tarde.
          </Alert>
        ) : null}

        <LoginForm />
      </main>
    </div>
  );
}
