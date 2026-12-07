import type { RowDataPacket } from "mysql2/promise";
import seedDataJson from "../../db/seed-data.json";
import type { Dataset } from "@/lib/directory";
import type { BlogPost, Business, Category, SubmittedReview } from "@/lib/types";
import { DatabaseNotConfiguredError, execute, isDatabaseConfigured, query, withTransaction } from "./db";
import { mapBusinessRow, mapCategoryRow, mapPostRow, type BusinessRow, type CategoryRow, type PostRow } from "./mapping";
import type { BusinessSignupInput, ContactMessageInput, ReviewInput } from "./validation";

/**
 * Directory repository — the single read/write path to MySQL.
 *
 * With a database configured (DATABASE_URL / MYSQL_*), every read hits
 * MySQL (short 30s in-process cache, busted on writes). Without one, the
 * app falls back to the bundled seed snapshot in db/seed-data.json so the
 * site still renders in demos/CI; writes are refused with
 * DatabaseNotConfiguredError and the UI falls back to its previous
 * mailto:/localStorage behavior.
 *
 * All SQL is parameterized — user input never reaches a query string.
 */

const DATASET_CACHE_TTL_MS = 30_000;

interface SeedData {
  businesses: Business[];
  categories: Category[];
  posts: BlogPost[];
}

const seedData = seedDataJson as unknown as SeedData;

/** The bundled initial-import snapshot (db/seed-data.json). */
export function loadSeedDataset(): Dataset {
  return seedData;
}

let cached: { loadedAt: number; promise: Promise<Dataset> } | null = null;
let warnedUnconfigured = false;

export function invalidateDatasetCache(): void {
  cached = null;
}

async function loadFromDatabase(): Promise<Dataset> {
  const [categoryRows, businessRows, postRows] = await Promise.all([
    query<CategoryRow[] & RowDataPacket[]>(
      "SELECT id, name, icon FROM categories ORDER BY name ASC",
    ),
    query<(BusinessRow & RowDataPacket)[]>(
      `SELECT b.slug, b.name, b.description, b.paragraphs, b.category_name,
              c.name AS joined_category_name, b.category_id, b.address, b.district,
              b.phone, b.whatsapp, b.email, b.website, b.rating, b.reviews_count,
              b.image, b.hours, b.socials, b.gallery, b.lat, b.lng
         FROM businesses b
         LEFT JOIN categories c ON c.id = b.category_id
        ORDER BY b.id ASC`,
    ),
    query<PostRow[] & RowDataPacket[]>(
      `SELECT id, slug, title, category, author, date, date_iso, image, content_html
         FROM posts
        ORDER BY date_iso DESC, id DESC`,
    ),
  ]);
  return {
    categories: categoryRows.map(mapCategoryRow),
    businesses: businessRows.map(mapBusinessRow),
    posts: postRows.map(mapPostRow),
  };
}

function describeDbError(error: unknown): Error {
  const code = (error as { code?: string } | null)?.code;
  if (code === "ER_NO_SUCH_TABLE" || code === "ER_BAD_FIELD_ERROR") {
    return new Error(
      "Yellow Djibouti database tables are missing. Run `npm run db:seed` (or start MySQL with `npm run db:up`) to create and seed them.",
      { cause: error },
    );
  }
  return error instanceof Error ? error : new Error("Database query failed.", { cause: error });
}

export function getDataset(): Promise<Dataset> {
  const now = Date.now();
  if (cached && now - cached.loadedAt < DATASET_CACHE_TTL_MS) return cached.promise;

  const promise = (async (): Promise<Dataset> => {
    if (!isDatabaseConfigured()) {
      if (!warnedUnconfigured) {
        warnedUnconfigured = true;
        console.warn(
          "[yellow-djibouti] DATABASE_URL is not set — serving the bundled seed snapshot (db/seed-data.json). Set DATABASE_URL to use MySQL.",
        );
      }
      return loadSeedDataset();
    }
    try {
      return await loadFromDatabase();
    } catch (error) {
      // Never cache a failed load: the next request retries the database.
      cached = null;
      throw describeDbError(error);
    }
  })();

  cached = { loadedAt: now, promise };
  return promise;
}

export async function getBusinessBySlug(slug: string): Promise<Business | undefined> {
  const { businesses } = await getDataset();
  return businesses.find((b) => b.slug === slug);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const { posts } = await getDataset();
  return posts.find((p) => p.slug === slug);
}

interface ReviewRow extends RowDataPacket {
  author_name: string;
  rating: number;
  comment: string;
  created_at: string | Date;
}

/** Published reviews for a business. Never selects author_email. */
export async function getReviewsByBusinessSlug(slug: string): Promise<SubmittedReview[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await query<ReviewRow[]>(
    `SELECT r.author_name, r.rating, r.comment, r.created_at
       FROM reviews r
       JOIN businesses b ON b.id = r.business_id
      WHERE b.slug = ? AND r.status = 'published'
      ORDER BY r.created_at DESC, r.id DESC`,
    [slug],
  );
  return rows.map((row) => ({
    name: row.author_name,
    rating: Number(row.rating),
    text: row.comment,
    // dateStrings yields "YYYY-MM-DD HH:MM:SS"; normalize to ISO.
    // (Defensive: also accept a Date instance if driver options change.)
    date:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(String(row.created_at).replace(" ", "T") + "Z").toISOString(),
  }));
}

/**
 * Insert a review and fold it into the business's cached rating/count
 * (weighted average over the harvested baseline). Returns the stored
 * review, or null when the business does not exist.
 */
export async function createReview(
  slug: string,
  input: ReviewInput,
): Promise<SubmittedReview | null> {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
  const created = await withTransaction(async (connection) => {
    const [rows] = await connection.query<(RowDataPacket & {
      id: number; rating: string | number | null; reviews_count: number;
    })[]>(
      "SELECT id, rating, reviews_count FROM businesses WHERE slug = ? FOR UPDATE",
      [slug],
    );
    const business = rows[0];
    if (!business) return null;

    await connection.execute(
      "INSERT INTO reviews (business_id, author_name, author_email, rating, comment) VALUES (?, ?, ?, ?, ?)",
      [business.id, input.name, input.email, input.rating, input.comment],
    );

    const oldCount = Number(business.reviews_count ?? 0);
    const oldRating = business.rating === null ? null : Number(business.rating);
    const newCount = oldCount + 1;
    const newRating =
      oldRating === null || oldCount === 0
        ? input.rating
        : Math.round(((oldRating * oldCount + input.rating) / newCount) * 10) / 10;
    await connection.execute(
      "UPDATE businesses SET rating = ?, reviews_count = ? WHERE id = ?",
      [newRating, newCount, business.id],
    );
    return newRating;
  });
  if (created === null) return null;
  invalidateDatasetCache();
  return {
    name: input.name,
    rating: input.rating,
    text: input.comment,
    date: new Date().toISOString(),
  };
}

export async function createContactMessage(input: ContactMessageInput): Promise<number> {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
  const result = await execute(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
    [input.name, input.email, input.subject, input.message],
  );
  return result.insertId;
}

export async function createBusinessSignup(input: BusinessSignupInput): Promise<number> {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
  const result = await execute(
    `INSERT INTO business_signups
       (plan_id, plan_name, business_name, category_id, phone, email, website, address, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.planId,
      input.planName,
      input.businessName,
      input.categoryId,
      input.phone,
      input.email,
      input.website,
      input.address,
      input.description,
    ],
  );
  return result.insertId;
}
