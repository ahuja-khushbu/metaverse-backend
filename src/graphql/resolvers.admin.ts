import { listFlags } from "../services/service.flags.js";
import { listTransactions } from "../services/service.bank.js";
import {
  adminCreateCurrency,
  adminToggleFlag,
  adminSetUserRole,
  adminLockAccount,
} from "../services/service.admin.js";

function requireAdmin(ctx: any) {
  if (!ctx?.user || ctx.user.role !== "admin") throw new Error("Forbidden");
}

export const adminResolvers = {
  Query: {
    featureFlags: (_: any, __: any, ctx: any) => listFlags(),
    accountTransactions: (_: any, { accountId, limit }: any, ctx: any) => {
      if (!ctx.user) throw new Error("Unauthorized");
      return listTransactions(accountId, limit ?? 20);
    },
  },
  Mutation: {
    adminCreateCurrency: async (
      _: any,
      { code, name, precision }: any,
      ctx: any
    ) => {
      requireAdmin(ctx);
      await adminCreateCurrency({ code, name, precision });
      return true;
    },
    adminToggleFlag: (_: any, { key }: any, ctx: any) => {
      requireAdmin(ctx);
      return adminToggleFlag(key);
    },
    adminSetUserRole: async (_: any, { userId, role }: any, ctx: any) => {
      requireAdmin(ctx);
      await adminSetUserRole(userId, role);
      return true;
    },
    adminLockAccount: async (_: any, { accountId, locked }: any, ctx: any) => {
      requireAdmin(ctx);
      await adminLockAccount(accountId, locked);
      return true;
    },
  },
  FeatureFlag: {
    id: (f: any) => String(f._id),
  },
};
