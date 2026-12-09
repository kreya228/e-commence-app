import "./load-env";
import { readFile } from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/mongodb";
import Product, { type IProduct } from "../src/models/Product";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(record: JsonRecord, field: string, index: number) {
  const value = record[field];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Record ${index}: "${field}" must be a non-empty string.`);
  }

  return value.trim();
}

function optionalString(record: JsonRecord, field: string, index: number) {
  const value = record[field];

  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new Error(`Record ${index}: "${field}" must be a string.`);
  }

  return value.trim() || undefined;
}

function numberValue(
  record: JsonRecord,
  field: string,
  index: number,
  defaultValue: number,
  minimum: number,
  maximum = Number.POSITIVE_INFINITY,
) {
  const value = record[field] ?? defaultValue;

  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new Error(
      `Record ${index}: "${field}" must be a number between ${minimum} and ${maximum}.`,
    );
  }

  return value;
}

function validateImages(value: unknown, index: number): string[] {
  if (value === undefined) {
    return [];
  }
  if (
    !Array.isArray(value) ||
    !value.every((image) => typeof image === "string" && image.trim() !== "")
  ) {
    throw new Error(`Record ${index}: "images" must be an array of strings.`);
  }

  return value.map((image: string) => image.trim());
}

function validateVariants(value: unknown, index: number): IProduct["variants"] {
  if (value === undefined) {
    return [];
  }
  if (!Array.isArray(value)) {
    throw new Error(`Record ${index}: "variants" must be an array.`);
  }

  return value.map((variant, variantIndex) => {
    const variantRecord = isRecord(variant) ? variant : null;
    if (!variantRecord) {
      throw new Error(
        `Record ${index}: variant ${variantIndex + 1} must be an object.`,
      );
    }

    return {
      name: requiredString(variantRecord, "name", index),
      value: requiredString(variantRecord, "value", index),
      sku: optionalString(variantRecord, "sku", index),
      priceAdjustment: numberValue(
        variantRecord,
        "priceAdjustment",
        index,
        0,
        0,
      ),
      stock: numberValue(variantRecord, "stock", index, 0, 0),
    };
  });
}

export function validateProduct(value: unknown, index: number): IProduct {
  if (!isRecord(value)) {
    throw new Error(`Record ${index}: product must be an object.`);
  }

  const isActive = value.isActive ?? true;
  if (typeof isActive !== "boolean") {
    throw new Error(`Record ${index}: "isActive" must be a boolean.`);
  }

  const numReviews = numberValue(value, "numReviews", index, 0, 0);
  if (!Number.isInteger(numReviews)) {
    throw new Error(`Record ${index}: "numReviews" must be an integer.`);
  }

  const discountPrice =
    value.discountPrice !== undefined && value.discountPrice !== null
      ? numberValue(value, "discountPrice", index, 0, 0)
      : undefined;

  return {
    name: requiredString(value, "name", index),
    description: requiredString(value, "description", index),
    price: numberValue(value, "price", index, Number.NaN, 0),
    discountPrice,
    stock: numberValue(value, "stock", index, 0, 0),
    category: requiredString(value, "category", index),
    subCategory: optionalString(value, "subCategory", index),
    brand: optionalString(value, "brand", index),
    featured: value.featured === true,
    images: validateImages(value.images, index),
    variants: validateVariants(value.variants, index),
    rating: numberValue(value, "rating", index, 0, 0, 5),
    numReviews,
    isActive,
  };
}

async function readProducts(): Promise<unknown[]> {
  const productFile = path.resolve(process.cwd(), "product.json");
  let contents: string;

  try {
    contents = await readFile(productFile, "utf8");
  } catch (error) {
    if (
      isRecord(error) &&
      error.code === "ENOENT"
    ) {
      throw new Error(
        `No product.json was found at ${productFile}. Add the existing product dataset before running the product seed.`,
        { cause: error },
      );
    }
    throw error;
  }

  const parsed: unknown = JSON.parse(contents);
  if (!Array.isArray(parsed)) {
    throw new Error("product.json must contain a JSON array of products.");
  }

  return parsed;
}

async function main() {
  let connected = false;

  try {
    const records = await readProducts();
    const products: IProduct[] = [];
    const identities = new Set<string>();
    let invalidCount = 0;
    let duplicateCount = 0;

    records.forEach((record, index) => {
      try {
        const product = validateProduct(record, index + 1);
        const identity = JSON.stringify([
          product.name.toLowerCase(),
          product.category.toLowerCase(),
          product.brand?.toLowerCase() ?? "",
        ]);

        if (identities.has(identity)) {
          duplicateCount += 1;
          console.warn(`Record ${index + 1}: duplicate product skipped.`);
          return;
        }

        identities.add(identity);
        products.push(product);
      } catch (error) {
        invalidCount += 1;
        console.error(`Record ${index + 1}:`, error);
      }
    });

    if (products.length === 0) {
      throw new Error("No valid, unique products were found to import.");
    }

    await connectToDatabase();
    connected = true;

    const result = await Product.bulkWrite(
      products.map((product) => ({
        updateOne: {
          filter: {
            name: product.name,
            category: product.category,
            brand: product.brand ?? { $in: [null, ""] },
          },
          update: { $set: product },
          upsert: true,
        },
      })),
    );

    const importedCount = result.upsertedCount + result.matchedCount;
    console.info(`Successfully imported ${importedCount} products.`);
    if (duplicateCount > 0) {
      console.info(`Skipped ${duplicateCount} duplicate dataset records.`);
    }
    if (invalidCount > 0) {
      console.error(`Skipped ${invalidCount} invalid dataset records.`);
      process.exitCode = 1;
    }
  } finally {
    if (connected) {
      await mongoose.disconnect();
    }
  }
}

main().catch((error: unknown) => {
  console.error("Product seed failed:", error);
  process.exitCode = 1;
});
