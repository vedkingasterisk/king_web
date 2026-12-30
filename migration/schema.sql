SET NAMES utf8mb4;
SET time_zone = '+00:00';
CREATE TABLE `daily` (
  `day` DATE NOT NULL,
  `kind` VARCHAR(48) NOT NULL,
  `path` VARCHAR(700) NOT NULL,
  `total` BIGINT NULL,
  PRIMARY KEY (`day`,`kind`,`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `events` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `kind` VARCHAR(48) NOT NULL,
  `path` VARCHAR(700) NOT NULL,
  `visitor` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `session` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `channel` LONGTEXT NULL,
  `device` LONGTEXT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `by_session` (`session`,`created`),
  KEY `event_time` (`created`,`kind`),
  KEY `visit_scope` (`path`,`created` DESC),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `jobs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `kind` VARCHAR(48) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `unique_key` VARCHAR(700) NULL,
  `state` VARCHAR(48) NULL DEFAULT ('waiting'),
  `at` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  `attempts` INT NULL DEFAULT (0),
  `lease` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `error` LONGTEXT NULL,
  `updated` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `job_type` (`kind`,`state`),
  UNIQUE KEY `jobs_unique_key_key` (`unique_key`),
  KEY `ready_jobs` (`state`,`at`),
  PRIMARY KEY (`id`),
  CHECK (JSON_VALID(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `migrations` (
  `name` VARCHAR(640) NOT NULL,
  `checksum` LONGTEXT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `sections` (
  `name` VARCHAR(640) NOT NULL,
  `version` INT NULL DEFAULT (1),
  `live` INT NULL,
  `updated` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `terms` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT (LOWER(CONCAT(HEX(RANDOM_BYTES(4)),'-',HEX(RANDOM_BYTES(2)),'-4',RIGHT(HEX(RANDOM_BYTES(2)),3),'-',ELT(1+FLOOR(RAND()*4),'8','9','a','b'),RIGHT(HEX(RANDOM_BYTES(2)),3),'-',HEX(RANDOM_BYTES(6))))),
  `kind` VARCHAR(48) NOT NULL,
  `name` VARCHAR(640) NOT NULL,
  `version` INT NULL DEFAULT (1),
  `theme` LONGTEXT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY `terms_kind_name_key` (`kind`,`name`),
  CONSTRAINT `terms_kind_check` CHECK (`kind` IN ('author','category','tag','template')),
  PRIMARY KEY (`id`),
  CHECK (JSON_VALID(`theme`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `user` (
  `id` VARCHAR(191) NOT NULL,
  `name` LONGTEXT NOT NULL,
  `email` VARCHAR(320) NOT NULL,
  `emailVerified` BOOLEAN NOT NULL,
  `image` LONGTEXT NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `twoFactorEnabled` BOOLEAN NULL,
  UNIQUE KEY `user_email_key` (`email`),
  PRIMARY KEY (`id`),
  CHECK (`emailVerified` IN (0,1)),
  CHECK (`twoFactorEnabled` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `verification` (
  `id` VARCHAR(191) NOT NULL,
  `identifier` VARCHAR(700) NOT NULL,
  `value` LONGTEXT NOT NULL,
  `expiresAt` DATETIME(6) NOT NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `verification_identifier_idx` (`identifier`),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `account` (
  `id` VARCHAR(191) NOT NULL,
  `accountId` LONGTEXT NOT NULL,
  `providerId` LONGTEXT NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `accessToken` LONGTEXT NULL,
  `refreshToken` LONGTEXT NULL,
  `idToken` LONGTEXT NULL,
  `accessTokenExpiresAt` DATETIME(6) NULL,
  `refreshTokenExpiresAt` DATETIME(6) NULL,
  `scope` LONGTEXT NULL,
  `password` LONGTEXT NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL,
  KEY `account_userId_idx` (`userId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `account_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `session` (
  `id` VARCHAR(191) NOT NULL,
  `expiresAt` DATETIME(6) NOT NULL,
  `token` VARCHAR(512) NOT NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL,
  `ipAddress` LONGTEXT NULL,
  `userAgent` LONGTEXT NULL,
  `userId` VARCHAR(191) NOT NULL,
  UNIQUE KEY `session_token_key` (`token`),
  KEY `session_userId_idx` (`userId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `staff` (
  `id` VARCHAR(191) NOT NULL,
  `role` VARCHAR(48) NOT NULL,
  `active` BOOLEAN NOT NULL DEFAULT (true),
  `invited_by` VARCHAR(191) NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `staff_roles` (`role`,`active`),
  CONSTRAINT `staff_id_fkey` FOREIGN KEY (`id`) REFERENCES `user` (`id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `staff_role_check` CHECK (`role` IN ('owner','admin','publisher','editor')),
  CHECK (`active` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `twoFactor` (
  `id` VARCHAR(191) NOT NULL,
  `secret` VARCHAR(700) NOT NULL,
  `backupCodes` LONGTEXT NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `verified` BOOLEAN NULL,
  `failedVerificationCount` INT NULL,
  `lockedUntil` DATETIME(6) NULL,
  KEY `twoFactor_secret_idx` (`secret`),
  KEY `twoFactor_userId_idx` (`userId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `twoFactor_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CHECK (`verified` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `audit` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `actor` VARCHAR(191) NULL,
  `action` LONGTEXT NOT NULL,
  `target` LONGTEXT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `audit_time` (`created` DESC),
  CONSTRAINT `audit_actor_fkey` FOREIGN KEY (`actor`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `invitations` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT (LOWER(CONCAT(HEX(RANDOM_BYTES(4)),'-',HEX(RANDOM_BYTES(2)),'-4',RIGHT(HEX(RANDOM_BYTES(2)),3),'-',ELT(1+FLOOR(RAND()*4),'8','9','a','b'),RIGHT(HEX(RANDOM_BYTES(2)),3),'-',HEX(RANDOM_BYTES(6))))),
  `staff_id` VARCHAR(191) NULL,
  `actor` VARCHAR(191) NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  `accepted` DATETIME(6) NULL,
  CONSTRAINT `invitations_actor_fkey` FOREIGN KEY (`actor`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `invitations_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `media` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT (LOWER(CONCAT(HEX(RANDOM_BYTES(4)),'-',HEX(RANDOM_BYTES(2)),'-4',RIGHT(HEX(RANDOM_BYTES(2)),3),'-',ELT(1+FLOOR(RAND()*4),'8','9','a','b'),RIGHT(HEX(RANDOM_BYTES(2)),3),'-',HEX(RANDOM_BYTES(6))))),
  `owner` VARCHAR(191) NULL,
  `source` VARCHAR(600) NULL,
  `name` LONGTEXT NOT NULL,
  `mime` LONGTEXT NULL,
  `bytes` BIGINT NULL,
  `width` INT NULL,
  `height` INT NULL,
  `duration` FLOAT NULL,
  `checksum` VARCHAR(128) NULL,
  `alt` LONGTEXT NULL DEFAULT (''),
  `caption` LONGTEXT NULL DEFAULT (''),
  `rights` LONGTEXT NULL,
  `focus` INT NULL DEFAULT (50),
  `state` VARCHAR(48) NULL DEFAULT ('staging'),
  `failure` LONGTEXT NULL,
  `version` INT NULL DEFAULT (1),
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  `supersedes` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  KEY `by_predecessor` (`supersedes`),
  KEY `kept_sources` (`checksum`),
  KEY `lookup_media` (`state`,`created`),
  UNIQUE KEY `media_source_key` (`source`),
  CONSTRAINT `media_owner_fkey` FOREIGN KEY (`owner`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `posts` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT (LOWER(CONCAT(HEX(RANDOM_BYTES(4)),'-',HEX(RANDOM_BYTES(2)),'-4',RIGHT(HEX(RANDOM_BYTES(2)),3),'-',ELT(1+FLOOR(RAND()*4),'8','9','a','b'),RIGHT(HEX(RANDOM_BYTES(2)),3),'-',HEX(RANDOM_BYTES(6))))),
  `creator` VARCHAR(191) NULL,
  `version` INT NOT NULL DEFAULT (0),
  `live` INT NULL,
  `scheduled` INT NULL,
  `due` DATETIME(6) NULL,
  `published` DATETIME(6) NULL,
  `modified` DATETIME(6) NULL,
  `updated` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  `status` VARCHAR(48) NOT NULL DEFAULT ('draft'),
  KEY `archive` (`published` DESC),
  CONSTRAINT `posts_creator_fkey` FOREIGN KEY (`creator`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `posts_status_check` CHECK (`status` IN ('draft','review','changes','approved','scheduled','published','unpublished','archived'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `section_history` (
  `name` VARCHAR(640) NOT NULL,
  `version` INT NOT NULL,
  `editor` VARCHAR(191) NULL,
  `data` LONGTEXT NOT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `section_lookup` (`name`,`version` DESC),
  CONSTRAINT `section_history_editor_fkey` FOREIGN KEY (`editor`) REFERENCES `staff` (`id`),
  CONSTRAINT `section_history_name_fkey` FOREIGN KEY (`name`) REFERENCES `sections` (`name`),
  PRIMARY KEY (`name`,`version`),
  CHECK (JSON_VALID(`data`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `submissions` (
  `id` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT (LOWER(CONCAT(HEX(RANDOM_BYTES(4)),'-',HEX(RANDOM_BYTES(2)),'-4',RIGHT(HEX(RANDOM_BYTES(2)),3),'-',ELT(1+FLOOR(RAND()*4),'8','9','a','b'),RIGHT(HEX(RANDOM_BYTES(2)),3),'-',HEX(RANDOM_BYTES(6))))),
  `kind` VARCHAR(48) NOT NULL,
  `dedupe` VARCHAR(256) NULL,
  `source` LONGTEXT NULL,
  `details` LONGTEXT NOT NULL,
  `assigned` VARCHAR(191) NULL,
  `status` LONGTEXT NULL DEFAULT ('received'),
  `notes` LONGTEXT NULL DEFAULT (''),
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `inbox` (`kind`,`created`),
  UNIQUE KEY `submissions_dedupe_key` (`dedupe`),
  CONSTRAINT `submissions_assigned_fkey` FOREIGN KEY (`assigned`) REFERENCES `staff` (`id`),
  CONSTRAINT `submissions_kind_check` CHECK (`kind` IN ('inquiry','application')),
  PRIMARY KEY (`id`),
  CHECK (JSON_VALID(`details`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `attachments` (
  `submission` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `key` VARCHAR(700) NULL,
  `mime` LONGTEXT NULL,
  `bytes` INT NULL,
  UNIQUE KEY `attachments_key_key` (`key`),
  PRIMARY KEY (`submission`),
  CONSTRAINT `attachments_submission_fkey` FOREIGN KEY (`submission`) REFERENCES `submissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `deliveries` (
  `media` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `id` VARCHAR(191) NOT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT `deliveries_media_fkey` FOREIGN KEY (`media`) REFERENCES `media` (`id`),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `paths` (
  `path` VARCHAR(700) NOT NULL,
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `kind` VARCHAR(48) NOT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  UNIQUE KEY current_address ((CASE WHEN kind='article' THEN post ELSE NULL END)),
  KEY `routes_by_post` (`post`),
  CONSTRAINT `paths_kind_check` CHECK (`kind` IN ('static','legacy','article','redirect','reserved')),
  PRIMARY KEY (`path`),
  CONSTRAINT `paths_post_fkey` FOREIGN KEY (`post`) REFERENCES `posts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `revisions` (
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version` INT NOT NULL,
  `editor` VARCHAR(191) NULL,
  `data` LONGTEXT NOT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `latest_revision` (`post`,`created` DESC),
  CONSTRAINT `revisions_editor_fkey` FOREIGN KEY (`editor`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`post`,`version`),
  CONSTRAINT `revisions_post_fkey` FOREIGN KEY (`post`) REFERENCES `posts` (`id`),
  CHECK (JSON_VALID(`data`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `source_refs` (
  `source` VARCHAR(600) NOT NULL,
  `collection` VARCHAR(160) NOT NULL,
  `position` INT NOT NULL,
  KEY `source_refs_lookup` (`collection`),
  PRIMARY KEY (`source`,`collection`,`position`),
  CONSTRAINT `source_refs_source_fkey` FOREIGN KEY (`source`) REFERENCES `media` (`source`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `variants` (
  `media` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `version` INT NULL,
  `key` VARCHAR(700) NOT NULL,
  `width` INT NULL,
  `height` INT NULL,
  `bytes` BIGINT NULL,
  `mime` LONGTEXT NULL,
  CONSTRAINT `variants_media_fkey` FOREIGN KEY (`media`) REFERENCES `media` (`id`),
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `comments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `version` INT NULL,
  `editor` VARCHAR(191) NULL,
  `comment` LONGTEXT NULL,
  `created` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT `comments_editor_fkey` FOREIGN KEY (`editor`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `comments_post_fkey` FOREIGN KEY (`post`) REFERENCES `posts` (`id`),
  CONSTRAINT `comments_post_version_fkey` FOREIGN KEY (`post`,`version`) REFERENCES `revisions` (`post`,`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `legacy` (
  `path` VARCHAR(700) NOT NULL,
  `position` INT NULL,
  `listing` LONGTEXT NOT NULL,
  `wp_id` INT NULL,
  `body` LONGTEXT NULL,
  `source_date` DATETIME(6) NULL,
  `author_id` INT NULL,
  `state` LONGTEXT NULL DEFAULT ('missing'),
  `report` LONGTEXT NULL,
  UNIQUE KEY `legacy_position_key` (`position`),
  CONSTRAINT `legacy_path_fkey` FOREIGN KEY (`path`) REFERENCES `paths` (`path`),
  PRIMARY KEY (`path`),
  CHECK (JSON_VALID(`listing`)),
  CHECK (JSON_VALID(`report`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `media_refs` (
  `media` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version` INT NOT NULL,
  KEY `media_usage` (`post`,`version`),
  CONSTRAINT `media_refs_media_fkey` FOREIGN KEY (`media`) REFERENCES `media` (`id`),
  PRIMARY KEY (`media`,`post`,`version`),
  CONSTRAINT `media_refs_post_version_fkey` FOREIGN KEY (`post`,`version`) REFERENCES `revisions` (`post`,`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `post_terms` (
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version` INT NOT NULL,
  `term` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  KEY `versions_by_term` (`term`),
  PRIMARY KEY (`post`,`version`,`term`),
  CONSTRAINT `post_terms_post_version_fkey` FOREIGN KEY (`post`,`version`) REFERENCES `revisions` (`post`,`version`),
  CONSTRAINT `post_terms_term_fkey` FOREIGN KEY (`term`) REFERENCES `terms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `previews` (
  `token` VARCHAR(512) NOT NULL,
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `version` INT NULL,
  `expires` DATETIME(6) NULL,
  `creator` VARCHAR(191) NULL,
  KEY `preview_expires` (`expires`),
  CONSTRAINT `previews_creator_fkey` FOREIGN KEY (`creator`) REFERENCES `staff` (`id`),
  PRIMARY KEY (`token`),
  CONSTRAINT `previews_post_version_fkey` FOREIGN KEY (`post`,`version`) REFERENCES `revisions` (`post`,`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `redirects` (
  `path` VARCHAR(700) NOT NULL,
  `destination` VARCHAR(700) NOT NULL,
  `actor` VARCHAR(191) NULL,
  `updated` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT `redirects_actor_fkey` FOREIGN KEY (`actor`) REFERENCES `staff` (`id`),
  CONSTRAINT `redirects_destination_fkey` FOREIGN KEY (`destination`) REFERENCES `paths` (`path`),
  CONSTRAINT `redirects_path_fkey` FOREIGN KEY (`path`) REFERENCES `paths` (`path`),
  PRIMARY KEY (`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `snapshots` (
  `post` CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `version` INT NOT NULL,
  `head` LONGTEXT NOT NULL,
  `body` LONGTEXT NOT NULL,
  `generated` DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`post`,`version`),
  CONSTRAINT `snapshots_post_version_fkey` FOREIGN KEY (`post`,`version`) REFERENCES `revisions` (`post`,`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE `legacy_snapshots` (
  `path` VARCHAR(700) NOT NULL,
  `source_hash` LONGTEXT NOT NULL,
  `head` LONGTEXT NOT NULL,
  `body` LONGTEXT NOT NULL,
  `modified` DATETIME(6) NULL,
  `verified` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT `legacy_snapshots_path_fkey` FOREIGN KEY (`path`) REFERENCES `legacy` (`path`),
  PRIMARY KEY (`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
ALTER TABLE `jobs` AUTO_INCREMENT=3554;
ALTER TABLE `staff` ADD CONSTRAINT `staff_invited_by_fkey` FOREIGN KEY (`invited_by`) REFERENCES `staff` (`id`);
ALTER TABLE `audit` AUTO_INCREMENT=6;
ALTER TABLE `media` ADD CONSTRAINT `media_supersedes_fkey` FOREIGN KEY (`supersedes`) REFERENCES `media` (`id`);
ALTER TABLE `posts` ADD CONSTRAINT `posts_id_live_fkey` FOREIGN KEY (`id`,`live`) REFERENCES `revisions` (`post`,`version`);
ALTER TABLE `posts` ADD CONSTRAINT `posts_id_scheduled_fkey` FOREIGN KEY (`id`,`scheduled`) REFERENCES `revisions` (`post`,`version`);
ALTER TABLE `comments` AUTO_INCREMENT=1;
CREATE VIEW published AS SELECT p.id,p.published,p.modified,a.path,r.data,p.live FROM posts p JOIN revisions r ON r.post=p.id AND r.version=p.live JOIN paths a ON a.post=p.id AND a.kind='article';
CREATE TRIGGER revisions_update_guard BEFORE UPDATE ON `revisions` FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Revision history is immutable';
CREATE TRIGGER revisions_delete_guard BEFORE DELETE ON `revisions` FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Revision history is immutable';
CREATE TRIGGER section_history_update_guard BEFORE UPDATE ON `section_history` FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Revision history is immutable';
CREATE TRIGGER section_history_delete_guard BEFORE DELETE ON `section_history` FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Revision history is immutable';
CREATE TABLE wordpress_imports (wp_id BIGINT PRIMARY KEY,path VARCHAR(700) NOT NULL UNIQUE,post CHAR(36) CHARACTER SET ascii COLLATE ascii_bin UNIQUE,source_hash VARCHAR(128) NOT NULL,source LONGTEXT NOT NULL CHECK(JSON_VALID(source)),state VARCHAR(20) NOT NULL CHECK(state IN ('review','imported')),issues LONGTEXT NOT NULL DEFAULT ('[]') CHECK(JSON_VALID(issues)),updated DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),CHECK ((state='imported')=(post IS NOT NULL)), FOREIGN KEY(post) REFERENCES posts(id),KEY wordpress_import_state(state)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE TABLE wordpress_redirects(path VARCHAR(700) PRIMARY KEY,destination VARCHAR(700) NOT NULL CHECK(destination LIKE '/%' AND destination NOT LIKE '//%')) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin;
CREATE INDEX post_terms_version ON post_terms(post,version);
