import { createClient } from "@supabase/supabase-js";

// Client com service_role — SOMENTE no servidor. Ignora o RLS, então é usado
// apenas para o acesso da criança (que não tem conta no Supabase Auth),
// sempre com o filho_id vindo de um cookie de sessão assinado e verificado.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
