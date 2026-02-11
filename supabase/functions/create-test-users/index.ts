import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const testUsers = [
    { email: "carlos@teste.com", name: "Carlos Silva (Gerente)", role: "MANAGER" },
    { email: "ana@teste.com", name: "Ana Souza (Coordenadora)", role: "COORDINATOR" },
    { email: "pedro@teste.com", name: "Pedro Lima", role: "COLLABORATOR" },
    { email: "maria@teste.com", name: "Maria Santos", role: "COLLABORATOR" },
    { email: "lucas@teste.com", name: "Lucas Oliveira", role: "COLLABORATOR" },
    { email: "julia@teste.com", name: "Julia Costa", role: "COLLABORATOR" },
  ];

  const results = [];

  for (const u of testUsers) {
    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: u.email,
      password: "Test1234!",
      email_confirm: true,
      user_metadata: { name: u.name },
    });

    if (authError) {
      results.push({ email: u.email, error: authError.message });
      continue;
    }

    const userId = authData.user.id;

    // Update role (handle_new_user trigger already created profile + COLLABORATOR role)
    if (u.role !== "COLLABORATOR") {
      await supabaseAdmin.from("user_roles").update({ role: u.role }).eq("user_id", userId);
    }

    results.push({ email: u.email, userId, role: u.role, ok: true });
  }

  // Now create squads and assign members
  // Get user IDs
  const { data: profiles } = await supabaseAdmin.from("profiles").select("user_id, email");
  const byEmail = Object.fromEntries((profiles || []).map((p: any) => [p.email, p.user_id]));

  const jpId = byEmail["comunicacao@labutare.com.br"];
  const carlosId = byEmail["carlos@teste.com"];
  const anaId = byEmail["ana@teste.com"];

  // Create squads
  const { data: squad1 } = await supabaseAdmin.from("squads").insert({
    name: "Equipe Alfa",
    director_id: jpId,
    manager_id: carlosId,
    org_id: "org-1",
  }).select().single();

  const { data: squad2 } = await supabaseAdmin.from("squads").insert({
    name: "Equipe Beta",
    director_id: jpId,
    manager_id: carlosId,
    org_id: "org-1",
  }).select().single();

  // Add members to squads
  if (squad1) {
    const members1 = [carlosId, anaId, byEmail["pedro@teste.com"], byEmail["maria@teste.com"]].filter(Boolean);
    for (const uid of members1) {
      await supabaseAdmin.from("squad_members").insert({ squad_id: squad1.id, user_id: uid });
    }
  }

  if (squad2) {
    const members2 = [carlosId, byEmail["lucas@teste.com"], byEmail["julia@teste.com"]].filter(Boolean);
    for (const uid of members2) {
      await supabaseAdmin.from("squad_members").insert({ squad_id: squad2.id, user_id: uid });
    }
  }

  // Set manager_id on profiles for coordinator's subordinates
  if (anaId) {
    const anaProfileId = (await supabaseAdmin.from("profiles").select("id").eq("user_id", anaId).single()).data?.id;
    if (anaProfileId) {
      await supabaseAdmin.from("profiles").update({ manager_id: anaProfileId }).in("email", ["pedro@teste.com", "maria@teste.com"]);
    }
  }

  // Update squad_id on profiles
  if (squad1) {
    await supabaseAdmin.from("profiles").update({ squad_id: squad1.id }).in("email", ["carlos@teste.com", "ana@teste.com", "pedro@teste.com", "maria@teste.com"]);
  }
  if (squad2) {
    await supabaseAdmin.from("profiles").update({ squad_id: squad2.id }).in("email", ["lucas@teste.com", "julia@teste.com"]);
  }

  return new Response(JSON.stringify({ results, squads: [squad1, squad2] }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
