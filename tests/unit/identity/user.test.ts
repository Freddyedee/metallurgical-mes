/**
 * Pruebas unitarias del dominio User y Role.
 *
 * Trazabilidad: RF-001 / CU-001 — contrato de dominio aprobado v1.1 (E1).
 * Plan: docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md §7 (E1), §11 (T-ID-01, 02, 06, 07, 09).
 *
 * Fuera de alcance de estas pruebas: unicidad global (I-01), autorización,
 * persistencia, sesiones y auditoría. Corresponden a etapas posteriores.
 */
import { describe, expect, it } from "vitest";

import { ROLE_CODES, isRoleCode, type RoleCode } from "@/modules/identity/domain/role";
import { USER_STATUSES, User, UserDomainError } from "@/modules/identity/domain/user";

const validProps = {
  id: "user-001",
  loginIdentifier: "jperez",
  email: "jperez@planta.example",
  firstName: "Juan",
  lastName: "Pérez",
  role: "WEIGHBRIDGE_OPERATOR" as RoleCode,
};

function captureError(action: () => unknown): unknown {
  try {
    action();
  } catch (error) {
    return error;
  }
  throw new Error("Se esperaba que la operación lanzara un error");
}

function expectDomainError(
  action: () => unknown,
  code: UserDomainError["code"],
  field: string,
): void {
  const error = captureError(action);
  expect(error).toBeInstanceOf(UserDomainError);
  expect((error as UserDomainError).code).toBe(code);
  expect((error as UserDomainError).field).toBe(field);
}

describe("Role — catálogo oficial (RF-001, DA-007)", () => {
  it("contiene exactamente los ocho códigos oficiales", () => {
    expect([...ROLE_CODES].sort()).toEqual(
      [
        "SYSTEM_ADMIN",
        "OPERATIONS_MANAGER",
        "METALLURGIST",
        "COMMERCIAL_OFFICER",
        "LAB_CHEMIST",
        "QUALITY_ANALYST",
        "WEIGHBRIDGE_OPERATOR",
        "PLANT_OPERATOR",
      ].sort(),
    );
  });

  it("valida en tiempo de ejecución los códigos oficiales y rechaza el resto", () => {
    for (const code of ROLE_CODES) {
      expect(isRoleCode(code)).toBe(true);
    }
    expect(isRoleCode("SUPER_ADMIN")).toBe(false);
    expect(isRoleCode("system_admin")).toBe(false);
    expect(isRoleCode("")).toBe(false);
    expect(isRoleCode(null)).toBe(false);
    expect(isRoleCode(["SYSTEM_ADMIN", "METALLURGIST"])).toBe(false);
  });

  it("está congelado en tiempo de ejecución y no admite alteraciones", () => {
    expect(Object.isFrozen(ROLE_CODES)).toBe(true);

    const mutableView = ROLE_CODES as unknown as string[];
    expect(() => mutableView.push("SUPER_ADMIN")).toThrow(TypeError);
    expect(() => {
      mutableView[0] = "SUPER_ADMIN";
    }).toThrow(TypeError);

    expect(ROLE_CODES).toHaveLength(8);
    expect(isRoleCode("SUPER_ADMIN")).toBe(false);
  });
});

describe("UserStatus — catálogo de estados (RF-001, I-03)", () => {
  it("contiene exactamente ACTIVE e INACTIVE", () => {
    expect([...USER_STATUSES]).toEqual(["ACTIVE", "INACTIVE"]);
  });

  it("está congelado en tiempo de ejecución y no admite alteraciones", () => {
    expect(Object.isFrozen(USER_STATUSES)).toBe(true);

    const mutableView = USER_STATUSES as unknown as string[];
    expect(() => mutableView.push("LOCKED")).toThrow(TypeError);
    expect(() => {
      mutableView[1] = "LOCKED";
    }).toThrow(TypeError);

    expect([...USER_STATUSES]).toEqual(["ACTIVE", "INACTIVE"]);
  });
});

describe("User.create (RF-001, CU-001 paso 2-4)", () => {
  // 1. Creación válida
  it("crea una cuenta válida con los datos proporcionados", () => {
    const user = User.create(validProps);

    expect(user.id).toBe("user-001");
    expect(user.loginIdentifier).toBe("jperez");
    expect(user.email).toBe("jperez@planta.example");
    expect(user.firstName).toBe("Juan");
    expect(user.lastName).toBe("Pérez");
    expect(user.role).toBe("WEIGHBRIDGE_OPERATOR");
  });

  // 2. Rechazo de ID vacío
  it.each(["", "   "])("rechaza un ID vacío (%j)", (id) => {
    expectDomainError(() => User.create({ ...validProps, id }), "INVALID_INPUT", "id");
  });

  // 3. Rechazo de identificador de acceso vacío
  it.each(["", "   "])("rechaza un identificador de acceso vacío (%j)", (loginIdentifier) => {
    expectDomainError(
      () => User.create({ ...validProps, loginIdentifier }),
      "INVALID_INPUT",
      "loginIdentifier",
    );
  });

  // 4. Normalización de identificador de acceso
  it("normaliza el identificador de acceso eliminando espacios exteriores y a minúsculas", () => {
    const user = User.create({ ...validProps, loginIdentifier: "  JPerez  " });

    expect(user.loginIdentifier).toBe("jperez");
  });

  // 5. Rechazo de correo inválido
  it.each(["", "   ", "jperez", "jperez@", "@planta.example", "jperez@planta", "j perez@planta.example"])(
    "rechaza un correo con formato inválido (%j)",
    (email) => {
      expectDomainError(() => User.create({ ...validProps, email }), "INVALID_INPUT", "email");
    },
  );

  // 6. Normalización del correo
  it("normaliza el correo eliminando espacios exteriores y a minúsculas", () => {
    const user = User.create({ ...validProps, email: "  JPerez@Planta.Example " });

    expect(user.email).toBe("jperez@planta.example");
  });

  // 7. Rechazo de nombres vacíos
  it.each(["", "   "])("rechaza nombres vacíos (%j)", (firstName) => {
    expectDomainError(
      () => User.create({ ...validProps, firstName }),
      "INVALID_INPUT",
      "firstName",
    );
  });

  // 8. Rechazo de apellidos vacíos
  it.each(["", "   "])("rechaza apellidos vacíos (%j)", (lastName) => {
    expectDomainError(
      () => User.create({ ...validProps, lastName }),
      "INVALID_INPUT",
      "lastName",
    );
  });

  it("elimina espacios exteriores de nombres y apellidos conservando su escritura original", () => {
    const user = User.create({
      ...validProps,
      firstName: "  María José ",
      lastName: " Núñez de Arco  ",
    });

    expect(user.firstName).toBe("María José");
    expect(user.lastName).toBe("Núñez de Arco");
  });

  // 9. Rechazo de rol desconocido
  it.each([
    "SUPER_ADMIN",
    "",
    "system_admin",
    null,
    ["SYSTEM_ADMIN", "METALLURGIST"],
  ])("rechaza un rol desconocido, nulo o múltiple (%j)", (role) => {
    expectDomainError(
      () => User.create({ ...validProps, role: role as unknown as RoleCode }),
      "INVALID_ROLE",
      "role",
    );
  });

  // 10. Creación con estado ACTIVE
  it("crea la cuenta inicialmente en estado ACTIVE", () => {
    const user = User.create(validProps);

    expect(user.status).toBe("ACTIVE");
  });
});

describe("User.updateProfile (CU-001 paso 5)", () => {
  // 11. Modificación del perfil
  it("modifica nombres, apellidos y correo aplicando las mismas reglas de normalización", () => {
    const user = User.create(validProps);

    user.updateProfile({
      firstName: "  Juan Carlos ",
      lastName: " Pérez Gómez ",
      email: " JC.Perez@Planta.Example ",
    });

    expect(user.firstName).toBe("Juan Carlos");
    expect(user.lastName).toBe("Pérez Gómez");
    expect(user.email).toBe("jc.perez@planta.example");
  });

  it("rechaza datos inválidos sin alterar el perfil vigente", () => {
    const user = User.create(validProps);

    expectDomainError(
      () => user.updateProfile({ firstName: "Pedro", lastName: "Ruiz", email: "correo-invalido" }),
      "INVALID_INPUT",
      "email",
    );

    expect(user.firstName).toBe("Juan");
    expect(user.lastName).toBe("Pérez");
    expect(user.email).toBe("jperez@planta.example");
  });

  // 12. Preservación del ID y login durante la actualización
  it("preserva el ID, el identificador de acceso, el rol y el estado", () => {
    const user = User.create(validProps);

    user.updateProfile({
      firstName: "Juan Carlos",
      lastName: "Pérez Gómez",
      email: "jc.perez@planta.example",
      // Intento de alterar atributos protegidos mediante la actualización genérica.
      ...({ id: "otro-id", loginIdentifier: "otro", role: "SYSTEM_ADMIN", status: "INACTIVE" } as object),
    });

    expect(user.id).toBe("user-001");
    expect(user.loginIdentifier).toBe("jperez");
    expect(user.role).toBe("WEIGHBRIDGE_OPERATOR");
    expect(user.status).toBe("ACTIVE");
  });
});

describe("User.changeRole (RF-001, CU-001 paso 5, E2)", () => {
  // 13. Sustitución del rol
  it("sustituye el rol anterior por otro rol oficial", () => {
    const user = User.create(validProps);

    user.changeRole("PLANT_OPERATOR");

    expect(user.role).toBe("PLANT_OPERATOR");
    expect(user.id).toBe("user-001");
  });

  // 14. Rechazo de un rol desconocido durante el cambio
  it.each(["SUPER_ADMIN", "", null, ["PLANT_OPERATOR", "METALLURGIST"]])(
    "rechaza un rol desconocido y conserva el rol vigente (%j)",
    (role) => {
      const user = User.create(validProps);

      expectDomainError(
        () => user.changeRole(role as unknown as RoleCode),
        "INVALID_ROLE",
        "role",
      );

      expect(user.role).toBe("WEIGHBRIDGE_OPERATOR");
    },
  );
});

describe("User.deactivate (RF-001, CU-001 paso 6, E4)", () => {
  // 15. Desactivación
  it("cambia el estado a INACTIVE conservando la identidad y los datos de la cuenta", () => {
    const user = User.create(validProps);

    user.deactivate();

    expect(user.status).toBe("INACTIVE");
    expect(user.id).toBe("user-001");
    expect(user.loginIdentifier).toBe("jperez");
    expect(user.email).toBe("jperez@planta.example");
    expect(user.role).toBe("WEIGHBRIDGE_OPERATOR");
  });
});

describe("User.reconstitute (plan E1, punto 3)", () => {
  // 16. Reconstrucción de cuenta activa
  it("reconstruye una cuenta activa desde datos persistidos", () => {
    const user = User.reconstitute({ ...validProps, role: "METALLURGIST", status: "ACTIVE" });

    expect(user.id).toBe("user-001");
    expect(user.loginIdentifier).toBe("jperez");
    expect(user.email).toBe("jperez@planta.example");
    expect(user.firstName).toBe("Juan");
    expect(user.lastName).toBe("Pérez");
    expect(user.role).toBe("METALLURGIST");
    expect(user.status).toBe("ACTIVE");
  });

  // 17. Reconstrucción de cuenta inactiva
  it("reconstruye una cuenta inactiva sin reactivarla", () => {
    const user = User.reconstitute({ ...validProps, status: "INACTIVE" });

    expect(user.status).toBe("INACTIVE");
    expect(user.id).toBe("user-001");
    expect(user.role).toBe("WEIGHBRIDGE_OPERATOR");
  });

  it("rechaza datos persistidos que violan las invariantes", () => {
    expectDomainError(
      () => User.reconstitute({ ...validProps, role: "GUEST" as RoleCode, status: "ACTIVE" }),
      "INVALID_ROLE",
      "role",
    );
    expectDomainError(
      () =>
        User.reconstitute({
          ...validProps,
          status: "LOCKED" as unknown as "ACTIVE",
        }),
      "INVALID_INPUT",
      "status",
    );
  });
});
