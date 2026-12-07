#!/usr/bin/env node
/**
 * Seed the MySQL database from db/seed-data.json (the initial import of the
 * former harvested dataset) and apply db/schema.sql.
 *
 * Idempotent: every row is upserted, so re-running refreshes the seed data
 * without creating duplicates. This replaces the old Python harvest/repair
 * scripts — ongoing content changes belong in MySQL itself, not here.
 *
 * Connection: DATABASE_URL if set, else MYSQL_* vars, else the docker-compose
 * defaults (ydj @ 127.0.0.1:3306, database yellow_djibouti).
 *
 * Usage: npm run db:seed
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const here = dirname(fileURLToPath(import.meta.url));
const schemaSql = await readFile(join(here, "schema.sql"), "utf8");
const seed = JSON.parse(await readFile(join(here, "seed-data.json"), "utf8"));

function connectionConfig() {
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    const parsed = new URL(url.replace(/^mysql:\/\//, "http://"));
    const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database,
    };
  }
  return {
    host: process.env.MYSQL_HOST ?? "127.0.0.1",
    port: Number(process.env.MYSQL_PORT ?? 3306),
    user: process.env.MYSQL_USER ?? "ydj",
    password: process.env.MYSQL_PASSWORD ?? "ydj_dev_password",
    database: process.env.MYSQL_DATABASE ?? "yellow_djibouti",
  };
}

const config = connectionConfig();
if (!/^[A-Za-z0-9_]+$/.test(config.database)) {
  throw new Error(`Invalid database name: ${config.database}`);
}

const connection = await mysql.createConnection({
  host: config.host,
  port: config.port,
  user: config.user,
  password: config.password,
  charset: "utf8mb4",
  multipleStatements: true,
});

try {
  // Schema includes CREATE DATABASE + USE, which need a connection that is
  // not already attached to a (possibly nonexistent) database.
  await connection.query(schemaSql);
  await connection.query(`USE \`${config.database}\``);

  await connection.beginTransaction();

  for (const c of seed.categories) {
    const row = [c.id, c.name, c.icon ?? null];
    await connection.execute(
      `INSERT INTO categories (id, name, icon) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), icon = VALUES(icon)`,
      row,
    );
  }

  const categoryIdByName = new Map(seed.categories.map((c) => [c.name, c.id]));
  const json = (v) => JSON.stringify(v ?? []);
  for (const b of seed.businesses) {
    await connection.execute(
      `INSERT INTO businesses
         (slug, name, description, paragraphs, category_name, category_id, address,
          district, phone, whatsapp, email, website, rating, reviews_count, image,
          hours, socials, gallery, lat, lng)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name), description = VALUES(description),
         paragraphs = VALUES(paragraphs), category_name = VALUES(category_name),
         category_id = VALUES(category_id), address = VALUES(address),
         district = VALUES(district), phone = VALUES(phone),
         whatsapp = VALUES(whatsapp), email = VALUES(email),
         website = VALUES(website), rating = VALUES(rating),
         reviews_count = VALUES(reviews_count), image = VALUES(image),
         hours = VALUES(hours), socials = VALUES(socials), gallery = VALUES(gallery),
         lat = VALUES(lat), lng = VALUES(lng)`,
      [
        b.slug,
        b.name,
        b.description,
        json(b.paragraphs),
        b.category,
        categoryIdByName.get(b.category) ?? null,
        b.address,
        b.district ?? null,
        b.phone ?? null,
        b.whatsapp ?? null,
        b.email ?? null,
        b.website ?? null,
        b.rating ?? null,
        b.reviewsCount ?? 0,
        b.image ?? null,
        json(b.hours),
        JSON.stringify(b.socials ?? {}),
        json(b.gallery),
        b.coords?.lat ?? null,
        b.coords?.lng ?? null,
      ],
    );
  }

  for (const p of seed.posts) {
    await connection.execute(
      `INSERT INTO posts (id, slug, title, category, author, date, date_iso, image, content_html)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         slug = VALUES(slug), title = VALUES(title), category = VALUES(category),
         author = VALUES(author), date = VALUES(date), date_iso = VALUES(date_iso),
         image = VALUES(image), content_html = VALUES(content_html)`,
      [
        p.id,
        p.slug,
        p.title,
        p.category,
        p.author,
        p.date,
        p.dateISO || null,
        p.image ?? null,
        p.contentHtml ?? "",
      ],
    );
  }

  await connection.commit();
  console.log(
    `[db:seed] database "${config.database}" seeded: ` +
      `${seed.categories.length} categories, ${seed.businesses.length} businesses, ${seed.posts.length} posts.`,
  );
} catch (error) {
  await connection.rollback().catch(() => undefined);
  console.error("[db:seed] failed:", error);
  process.exitCode = 1;
} finally {
  await connection.end();
}
