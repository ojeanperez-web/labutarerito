import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PREVISION_BASE = "https://api.prevision.com.br";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const PREVISION_API_TOKEN = Deno.env.get("PREVISION_API_TOKEN");
  if (!PREVISION_API_TOKEN) {
    return new Response(
      JSON.stringify({ error: "PREVISION_API_TOKEN not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Verify JWT
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "No authorization header" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const anonClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!);
  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: authError } = await anonClient.auth.getUser(token);

  if (authError || !user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const { action } = body;

    const previsionHeaders = {
      Authorization: `Bearer ${PREVISION_API_TOKEN}`,
      "Content-Type": "application/json",
    };

    if (action === "list-projects") {
      // Fetch both construction and incorporation projects
      const [constructionRes, incorporationRes] = await Promise.allSettled([
        fetch(`${PREVISION_BASE}/construction/api/v1/projects`, { headers: previsionHeaders }),
        fetch(`${PREVISION_BASE}/incorporation/api/v1/projects`, { headers: previsionHeaders }),
      ]);

      // Debug: log raw responses
      let constructionRaw = null;
      let incorporationRaw = null;
      let constructionStatus = 0;
      let incorporationStatus = 0;

      if (constructionRes.status === "fulfilled") {
        constructionStatus = constructionRes.value.status;
        constructionRaw = await constructionRes.value.text();
        console.log("Construction API status:", constructionStatus, "body:", constructionRaw.substring(0, 500));
      } else {
        console.log("Construction API failed:", constructionRes.reason);
      }

      if (incorporationRes.status === "fulfilled") {
        incorporationStatus = incorporationRes.value.status;
        incorporationRaw = await incorporationRes.value.text();
        console.log("Incorporation API status:", incorporationStatus, "body:", incorporationRaw.substring(0, 500));
      } else {
        console.log("Incorporation API failed:", incorporationRes.reason);
      }

      let constructionProjects: any[] = [];
      let incorporationProjects: any[] = [];

      if (constructionRaw && constructionStatus === 200) {
        try {
          const parsed = JSON.parse(constructionRaw);
          constructionProjects = Array.isArray(parsed) ? parsed : parsed?.data || parsed?.results || parsed?.projects || [];
        } catch (e) { console.log("Failed to parse construction:", e); }
      }

      if (incorporationRaw && incorporationStatus === 200) {
        try {
          const parsed = JSON.parse(incorporationRaw);
          incorporationProjects = Array.isArray(parsed) ? parsed : parsed?.data || parsed?.results || parsed?.projects || [];
        } catch (e) { console.log("Failed to parse incorporation:", e); }
      }

      const projects = [
        ...constructionProjects.map((p: any) => ({ ...p, _type: "construction" })),
        ...incorporationProjects.map((p: any) => ({ ...p, _type: "incorporation" })),
      ];

      return new Response(JSON.stringify({ 
        projects,
        _debug: {
          constructionStatus,
          incorporationStatus,
          constructionCount: constructionProjects.length,
          incorporationCount: incorporationProjects.length,
        }
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "get-schedule") {
      const { prevision_project_id } = body;
      if (!prevision_project_id) {
        return new Response(JSON.stringify({ error: "prevision_project_id required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const res = await fetch(
        `${PREVISION_BASE}/construction/api/v1/projects/${prevision_project_id}/schedule`,
        { headers: previsionHeaders }
      );

      if (!res.ok) {
        const errorBody = await res.text();
        return new Response(
          JSON.stringify({ error: `Prevision API error [${res.status}]: ${errorBody}` }),
          { status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const schedule = await res.json();
      return new Response(JSON.stringify({ schedule }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "get-incorporation") {
      const { prevision_project_id } = body;
      if (!prevision_project_id) {
        return new Response(JSON.stringify({ error: "prevision_project_id required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const res = await fetch(
        `${PREVISION_BASE}/incorporation/api/v1/projects/${prevision_project_id}`,
        { headers: previsionHeaders }
      );

      if (!res.ok) {
        const errorBody = await res.text();
        return new Response(
          JSON.stringify({ error: `Prevision API error [${res.status}]: ${errorBody}` }),
          { status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const incorporation = await res.json();
      return new Response(JSON.stringify({ incorporation }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "sync-tasks") {
      const { project_id, prevision_project_id, prevision_type, activities } = body;

      if (!project_id || !prevision_project_id || !activities) {
        return new Response(JSON.stringify({ error: "project_id, prevision_project_id, and activities required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get existing tasks for this project
      const { data: existingTasks } = await supabase
        .from("tasks")
        .select("id, title, description")
        .eq("project_id", project_id);

      const existingMap = new Map(
        (existingTasks || []).map((t: any) => [t.title, t])
      );

      let created = 0;
      let updated = 0;

      for (const act of activities) {
        const taskData: any = {
          project_id,
          title: act.title || act.service || act.name || "Sem título",
          start_at: act.start_date || null,
          due_date: act.end_date || null,
          priority: act.is_critical || act.critical_path ? "critical" : "medium",
          description: [
            act.responsible ? `Responsável Prevision: ${act.responsible}` : "",
            act.physical_progress_percentage_realized != null
              ? `Progresso real: ${act.physical_progress_percentage_realized}%`
              : "",
            act.physical_progress_percentage_expected != null
              ? `Progresso esperado: ${act.physical_progress_percentage_expected}%`
              : "",
          ]
            .filter(Boolean)
            .join("\n"),
        };

        const existing = existingMap.get(taskData.title);

        if (existing) {
          await supabase
            .from("tasks")
            .update({
              start_at: taskData.start_at,
              due_date: taskData.due_date,
              priority: taskData.priority,
              description: taskData.description,
            })
            .eq("id", existing.id);
          updated++;
        } else {
          taskData.status = "BACKLOG";
          await supabase.from("tasks").insert(taskData);
          created++;
        }
      }

      // Upsert prevision_sync record
      await supabase.from("prevision_sync").upsert(
        {
          project_id,
          prevision_project_id,
          prevision_type: prevision_type || "construction",
          last_synced_at: new Date().toISOString(),
        },
        { onConflict: "project_id,prevision_project_id" }
      );

      return new Response(
        JSON.stringify({ success: true, created, updated }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("sync-prevision error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
