"use server";

import { prisma } from "@/lib/db";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { emailSchema, nameSchema, passwordSchema } from "@/lib/validation";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { rateLimit, requestClientKey } from "@/lib/rate-limit";

export type AuthState = { error?: string };

export async function setupAccount(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const name = nameSchema.safeParse(formData.get("name"));
  const password = passwordSchema.safeParse(formData.get("password"));

  if (!email.success || !name.success || !password.success) {
    return { error: "Enter your name, a valid email, and a password of at least 8 characters." };
  }

  const requestHeaders = await headers();
  if (!rateLimit(`setup:${requestClientKey(requestHeaders.get("x-forwarded-for"))}`, 5)) {
    return { error: "Too many setup attempts. Please try again later." };
  }

  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    return { error: "This planner already has an account. Please sign in." };
  }

  const existingUser = await prisma.user.findUnique({ where: { email: email.data } });
  if (existingUser) return { error: "That email is already registered." };

  try {
    const user = await prisma.$transaction(async (tx) => {
      await tx.appState.create({ data: { id: 1 } });
      return tx.user.create({
        data: {
          email: email.data,
          name: name.data,
          passwordHash: hashPassword(password.data),
        },
      });
    });

    await createSession(user.id);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "This planner has already been set up. Please sign in." };
    }
    throw error;
  }
  redirect("/");
}

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const password = passwordSchema.safeParse(formData.get("password"));

  if (!email.success || !password.success) {
    return { error: "Enter a valid email and password." };
  }

  const requestHeaders = await headers();
  if (!rateLimit(`login:${requestClientKey(requestHeaders.get("x-forwarded-for"))}:${email.data}`, 10)) {
    return { error: "Too many sign-in attempts. Please try again later." };
  }

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user || !verifyPassword(password.data, user.passwordHash)) {
    return { error: "Incorrect email or password." };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
