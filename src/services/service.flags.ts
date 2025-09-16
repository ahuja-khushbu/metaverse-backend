import { FeatureFlag } from "../models/model.featureFlag.js";

export async function listFlags() {
  return FeatureFlag.find().lean();
}

export async function getFlag(key: string) {
  return FeatureFlag.findOne({ key }).lean();
}
