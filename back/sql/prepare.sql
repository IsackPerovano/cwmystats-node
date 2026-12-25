-- Para a base existente. Aplicar com os workers antigos parados.

BEGIN;

ALTER TABLE public."User"
    ADD COLUMN IF NOT EXISTS expires_at timestamptz,
    ADD COLUMN IF NOT EXISTS import_id uuid;

-- Remove o valor padrão da expiração.
ALTER TABLE public."User"
    ALTER COLUMN expires_at DROP DEFAULT;

ALTER TABLE public."Challanges"
    ADD COLUMN IF NOT EXISTS details_ready boolean NOT NULL DEFAULT false;

-- Uma duplicata pré-existente deve interromper a preparação,
-- sem apagar dados.

CREATE UNIQUE INDEX IF NOT EXISTS "Challanges_Tags_challange_id_tags_id_key"
    ON public."Challanges_Tags"(challange_id, tags_id);

CREATE INDEX IF NOT EXISTS "Challanges_Tags_tags_id_idx"
    ON public."Challanges_Tags"(tags_id);

CREATE INDEX IF NOT EXISTS "User_expires_at_idx"
    ON public."User"(expires_at);

CREATE INDEX IF NOT EXISTS "User_Completed_challange_id_idx"
    ON public."User_Completed"(challange_id);

CREATE INDEX IF NOT EXISTS "User_Completed_user_id_completedAt_idx"
    ON public."User_Completed"(user_id, "completedAt");

CREATE INDEX IF NOT EXISTS "User_Completed_user_id_language_idx"
    ON public."User_Completed"(user_id, language);

ALTER TABLE public."User_Completed"
    DROP CONSTRAINT "User_Completed_user_id_fkey",
    ADD CONSTRAINT "User_Completed_user_id_fkey"
        FOREIGN KEY (user_id)
        REFERENCES public."User"(id_user)
        ON DELETE CASCADE
        ON UPDATE NO ACTION;

COMMIT;