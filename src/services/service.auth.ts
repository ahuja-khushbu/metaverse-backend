import mongoose from "mongoose";
import { StatusCodes } from "http-status-codes";
import { User } from "../models/model.user.js";
import { Currency } from "../models/model.currency.js";
import { BankAccount } from "../models/model.bankAccount.js";
import { AuditLog } from "../models/model.auditLog.js";
import { hashPassword, comparePassword } from "../utils/crypto.js";
import { signJwt } from "../utils/jwt.js";
import type { UserRole } from "../types/index.js";
import { AppError } from "../utils/error.js";

export async function registerUser(input: {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
}) {
  const email = input.email.toLowerCase();
  const exists = await User.findOne({ email });
  if (exists)
    throw new AppError("Email already registered", StatusCodes.CONFLICT);

  const passwordHash = await hashPassword(input.password);
  const role: UserRole = input.role ?? "user";

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const [user] = await User.create(
      [
        {
          email,
          name: input.name,
          passwordHash,
          role,
        },
      ],
      { session }
    );

    const currency = await Currency.findOne({ code: "VIBE" }).session(session);
    if (!currency)
      throw new AppError(
        "Base currency VIBE not seeded",
        StatusCodes.FAILED_DEPENDENCY
      );

    await BankAccount.create(
      [
        {
          owner: user._id,
          ownerType: "user",
          currency: currency._id,
          balance: 0,
        },
      ],
      { session }
    );

    await AuditLog.create(
      [
        {
          actor: user._id,
          action: "user.register",
          target: user._id,
          meta: { role },
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    const token = signJwt(user._id.toString(), user.role);
    return {
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (e) {
    await session.abortTransaction();
    session.endSession();
    throw e;
  }
}

export async function loginUser(input: { email: string; password: string }) {
  const email = input.email.toLowerCase();
  const user = await User.findOne({ email });
  if (!user)
    throw new AppError("Invalid credentials", StatusCodes.UNAUTHORIZED);

  const ok = await comparePassword(input.password, user.passwordHash);
  if (!ok) throw new AppError("Invalid credentials", StatusCodes.UNAUTHORIZED);

  const token = signJwt(user._id.toString(), user.role);
  await AuditLog.create({
    actor: user._id,
    action: "user.login",
    target: user._id,
  });
  return {
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

export async function getMe(userId: string) {
  const user = await User.findById(userId).select("_id email name role");
  if (!user) throw new AppError("User not found", StatusCodes.NOT_FOUND);
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
  };
}
