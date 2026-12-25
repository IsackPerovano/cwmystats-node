-- Habilite Supabase Cron (pg_cron) e aplique prepare.sql antes de agendar.
SELECT cron.schedule(
    'cwmystats-expired-users',
    '*/15 * * * *',
    $cleanup$
    DELETE FROM public."User"
    WHERE import_id IS NULL AND expires_at <= now();
    $cleanup$
);
