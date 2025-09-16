import { connectDB, disconnectDB } from "../config/db.js";
import { Currency } from "../models/model.currency.js";
import { FeatureFlag } from "../models/model.featureFlag.js";
import { User } from "../models/model.user.js";
import { Vendor } from "../models/model.vendor.js";
import { Shop } from "../models/model.shop.js";
import { BankAccount } from "../models/model.bankAccount.js";
import { hashPassword } from "../utils/crypto.js";

async function main() {
  await connectDB();

  await Currency.updateOne(
    { code: "VIBE" },
    { $setOnInsert: { name: "VibeCoin", precision: 2 } },
    { upsert: true }
  );
  await FeatureFlag.updateOne(
    { key: "commerce.checkout" },
    { $set: { enabled: true } },
    { upsert: true }
  );

  // Users
  const [admin] = await User.create([
    {
      email: "admin@meta.local",
      name: "Admin",
      passwordHash: await hashPassword("Admin@123"),
      role: "admin",
    },
  ]);
  const [seller] = await User.create([
    {
      email: "seller@meta.local",
      name: "Seller",
      passwordHash: await hashPassword("Seller@123"),
      role: "vendor",
    },
  ]);
  const [player] = await User.create([
    {
      email: "player@meta.local",
      name: "Player",
      passwordHash: await hashPassword("Player@123"),
      role: "user",
    },
  ]);

  const vibe = await Currency.findOne({ code: "VIBE" });

  // Accounts
  const [aAdmin, aSeller, aPlayer] = await BankAccount.create([
    { owner: admin._id, ownerType: "user", currency: vibe!._id, balance: 1000 },
    {
      owner: seller._id,
      ownerType: "user",
      currency: vibe!._id,
      balance: 1000,
    },
    { owner: player._id, ownerType: "user", currency: vibe!._id, balance: 500 },
  ]);

  // Vendor + shop
  const [vendor] = await Vendor.create([
    { user: seller._id, displayName: "SellerCo" },
  ]);
  await Shop.create([
    {
      vendor: vendor._id,
      name: "SellerCo Main",
      items: [],
      location: { lat: 0, lng: 0 },
    },
  ]);

  console.log("Seeded scenario with admin/seller/player, accounts, shop");
  await disconnectDB();
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
