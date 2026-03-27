import { createClient } from "@supabase/supabase-js";

// Cliente con permisos de administrador — solo usar en Server Actions / Route Handlers
// NUNCA exponer al cliente (no usar en componentes con "use client")
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
