import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";
import { signToken } from "../lib/jwt.js";

const BCRYPT_ROUNDS = 10;

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
} as const;

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export async function registerUser(input: RegisterInput) {
  const email = input.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: { name: input.name.trim(), email, password: passwordHash },
    select: publicUserSelect,
  });

  const token = signToken({ sub: user.id, email: user.email });
  return { user, token };
}

export async function loginUser(input: LoginInput) {
  const email = input.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  // Same message whether the email exists or the password is wrong.
  if (!user) throw new AppError("Invalid email or password", 401);

  const valid = await bcrypt.compare(input.password, user.password);
  if (!valid) throw new AppError("Invalid email or password", 401);

  const token = signToken({ sub: user.id, email: user.email });
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    token,
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  if (!user) throw new AppError("User not found", 404);
  return user;
}
