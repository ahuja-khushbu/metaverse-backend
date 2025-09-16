import { connectDB, disconnectDB } from "../config/db.js";
import { Currency } from "../models/model.currency.js";
import { FeatureFlag } from "../models/model.featureFlag.js";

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
  console.log("Seed complete");
  await disconnectDB();
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
