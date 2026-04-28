export type AppRole = "ADMIN" | "CLIENTE";

export type SessionUser = {
  id: number;
  email: string;
  role: AppRole;
  nombre: string | null;
  usuario: string | null;
};

export type JwtSessionPayload = {
  sub: string;
  role: AppRole;
};
