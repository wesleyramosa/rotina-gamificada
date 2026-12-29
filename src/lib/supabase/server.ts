import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client do Supabase para uso no servidor (Server Components, Route Handlers,
// Server Actions). Respeita o RLS usando a sessão do responsável logado.
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // chamado de um Server Component — pode ser ignorado se há middleware
            // atualizando a sessão.
          }
        },
      },
    }
  );
}
