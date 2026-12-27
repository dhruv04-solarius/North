-- Migration: 016_account_issuer
-- Better Auth 1.7.x added a required `issuer` field to the account model
-- (used to distinguish OAuth/local credential origins). package.json pinned
-- better-auth as "^1.1.0", so any fresh `npm install` silently pulls this
-- newer version — and without this column, every sign-up fails with
-- "column \"issuer\" of relation \"accounts\" does not exist", while
-- existing users appear to exist but have no usable login credential.
--
-- Backfill existing credential-provider rows with the same synthetic value
-- Better Auth itself generates for that provider, so already-created
-- accounts keep working exactly as before.

ALTER TABLE accounts ADD COLUMN IF NOT EXISTS issuer TEXT;
UPDATE accounts SET issuer = 'local:credential' WHERE provider_id = 'credential' AND issuer IS NULL;
