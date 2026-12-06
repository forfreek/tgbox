CREATE TABLE `manual_intro_versions` (
	`entry_id` integer NOT NULL,
	`version` integer NOT NULL,
	`zh` text NOT NULL,
	`hant` text NOT NULL,
	`en` text NOT NULL,
	`kind` text NOT NULL,
	`actor` text NOT NULL,
	`created_at` integer NOT NULL,
	`token` text NOT NULL,
	PRIMARY KEY(`entry_id`, `version`),
	FOREIGN KEY (`entry_id`) REFERENCES `entries`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "manual_intro_kind" CHECK("manual_intro_versions"."kind" IN ('draft','published','restored'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `manual_intro_versions_token_unique` ON `manual_intro_versions` (`token`);