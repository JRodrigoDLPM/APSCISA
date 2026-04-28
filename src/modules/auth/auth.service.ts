import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { LoginInput, RegisterInput } from "@/modules/auth/auth.schema";
import type { SessionUser } from "@/modules/auth/auth.types";

export async function registerUser(input: RegisterInput): Promise<SessionUser> {
  const existingUser = await prisma.usuarios.findUnique({
    where: { correo: input.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new Error("ACCOUNT_ALREADY_EXISTS");
  }

  if (input.usuario) {
    const existingUsername = await prisma.usuarios.findUnique({
      where: { usuario: input.usuario },
      select: { id: true },
    });

    if (existingUsername) {
      throw new Error("ACCOUNT_ALREADY_EXISTS");
    }
  }

  const hashedPassword = await hashPassword(input.password);

  const user = await prisma.usuarios.create({
    data: {
      correo: input.email,
      contrasena: hashedPassword,
      nombre: input.nombre ?? null,
      usuario: input.usuario ?? null,
      rol: "CLIENTE",
    },
    select: {
      id: true,
      correo: true,
      rol: true,
      nombre: true,
      usuario: true,
    },
  });

  return {
    id: user.id,
    email: user.correo,
    role: user.rol,
    nombre: user.nombre,
    usuario: user.usuario,
  };
}

export async function loginUser(input: LoginInput): Promise<SessionUser> {
  const user = await prisma.usuarios.findUnique({
    where: { correo: input.email },
    select: {
      id: true,
      correo: true,
      contrasena: true,
      rol: true,
      nombre: true,
      usuario: true,
    },
  });

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const isPasswordValid = await verifyPassword(input.password, user.contrasena);

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return {
    id: user.id,
    email: user.correo,
    role: user.rol,
    nombre: user.nombre,
    usuario: user.usuario,
  };
}
