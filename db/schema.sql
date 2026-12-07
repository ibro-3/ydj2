-- Yellow Djibouti — MySQL schema.
-- Apply with:  mysql -u <user> -p < db/schema.sql        (creates the database)
-- Docker:      mounted as /docker-entrypoint-initdb.d/001_schema.sql (see docker-compose.yml)
-- App seed:    npm run db:seed  (db/seed.mjs replays this file minus the
--              CREATE DATABASE / USE lines, then upserts db/seed-data.json)

CREATE DATABASE IF NOT EXISTS yellow_djibouti
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE yellow_djibouti;

CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  icon VARCHAR(512) NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS businesses (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description MEDIUMTEXT NOT NULL,
  paragraphs JSON NULL,
  -- Category is normalized via category_id; category_name keeps the harvested
  -- label as a fallback so a business survives its category being removed.
  category_name VARCHAR(255) NOT NULL,
  category_id INT NULL,
  address VARCHAR(512) NOT NULL,
  district VARCHAR(128) NULL,
  phone VARCHAR(32) NULL,
  whatsapp VARCHAR(32) NULL,
  email VARCHAR(255) NULL,
  website VARCHAR(512) NULL,
  rating DECIMAL(3, 1) NULL,
  reviews_count INT NOT NULL DEFAULT 0,
  image VARCHAR(512) NULL,
  hours JSON NULL,
  socials JSON NULL,
  gallery JSON NULL,
  lat DECIMAL(10, 6) NULL,
  lng DECIMAL(10, 6) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_businesses_category (category_id),
  INDEX idx_businesses_name (name),
  CONSTRAINT fk_businesses_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS posts (
  id INT PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  title VARCHAR(512) NOT NULL,
  category VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  date VARCHAR(64) NOT NULL,
  date_iso DATE NULL,
  image VARCHAR(512) NULL,
  content_html MEDIUMTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

-- User-submitted reviews. author_email is PII: stored for moderation/contact,
-- never selected into public API responses (see src/server/data.ts).
-- status lets an operator move to moderated publishing with a column update.
CREATE TABLE IF NOT EXISTS reviews (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  business_id INT NOT NULL,
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255) NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT NOT NULL,
  status ENUM ('pending', 'published') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_reviews_business (business_id, created_at DESC),
  CONSTRAINT fk_reviews_business
    FOREIGN KEY (business_id) REFERENCES businesses (id)
    ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(512) NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_messages_created (created_at DESC)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Business signup submissions (« inscription_annuaire » plans). A submission
-- is NOT a live listing: an operator reviews it and creates the business row.
CREATE TABLE IF NOT EXISTS business_signups (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  plan_id INT NULL,
  plan_name VARCHAR(128) NULL,
  business_name VARCHAR(255) NOT NULL,
  category_id INT NULL,
  phone VARCHAR(32) NOT NULL,
  email VARCHAR(255) NOT NULL,
  website VARCHAR(512) NULL,
  address VARCHAR(512) NOT NULL,
  description TEXT NULL,
  status ENUM ('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_business_signups_status (status, created_at DESC),
  CONSTRAINT fk_business_signups_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;
