// api/keep-alive.ts
import { createClient } from '@supabase/supabase-js';

declare const process: {
  env: Record<string, string | undefined>;
};

export default async function handler(req: any, res: any) {
  // Optional: Schutz vor unbefugten Aufrufen über ein Secret
  if (
    process.env.CRON_SECRET &&
    req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase-Umgebungsvariablen fehlen' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // head: true erzeugt Datenbank-Aktivität, ohne Datensätze herunterzuladen.
  const { error } = await supabase
    .from('pages')
    .select('id', { count: 'exact', head: true });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({
    status: 'Supabase-Verbindung erfolgreich',
    timestamp: new Date().toISOString(),
  });
}
