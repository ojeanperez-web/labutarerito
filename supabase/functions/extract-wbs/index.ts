import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { images } = await req.json(); // images: string[] (base64 data URIs)

    if (!images || !Array.isArray(images) || images.length === 0) {
      return new Response(JSON.stringify({ error: "Envie ao menos uma imagem." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // Build multimodal content with all images
    const userContent: any[] = [
      {
        type: "text",
        text: `Analise as imagens de EAP/WBS (Estrutura Analítica do Projeto) anexadas.
Extraia TODA a hierarquia visível: temas, subtemas e tarefas, com seus códigos de numeração (ex: 6.1.2.3).
Use a tool "extract_wbs" para retornar o resultado estruturado.
Mantenha a numeração original da imagem. Se não houver numeração, crie seguindo a hierarquia.
Retorne TODOS os itens visíveis, sem omitir nenhum.`,
      },
    ];

    for (const img of images) {
      userContent.push({
        type: "image_url",
        image_url: { url: img },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content:
              "Você é um especialista em planejamento de obras e construção civil. Analise imagens de EAP/WBS e extraia a estrutura hierárquica completa usando a ferramenta fornecida.",
          },
          { role: "user", content: userContent },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_wbs",
              description:
                "Retorna a estrutura hierárquica da EAP/WBS extraída da imagem.",
              parameters: {
                type: "object",
                properties: {
                  themes: {
                    type: "array",
                    description: "Lista de temas de nível superior da EAP",
                    items: {
                      type: "object",
                      properties: {
                        code: {
                          type: "string",
                          description: "Código numérico do item (ex: 6, 6.1, 6.1.2)",
                        },
                        name: {
                          type: "string",
                          description: "Nome do item",
                        },
                        children: {
                          type: "array",
                          description: "Subitens (subtemas ou tarefas)",
                          items: {
                            type: "object",
                            properties: {
                              code: { type: "string" },
                              name: { type: "string" },
                              children: {
                                type: "array",
                                items: {
                                  type: "object",
                                  properties: {
                                    code: { type: "string" },
                                    name: { type: "string" },
                                    children: {
                                      type: "array",
                                      items: {
                                        type: "object",
                                        properties: {
                                          code: { type: "string" },
                                          name: { type: "string" },
                                        },
                                        required: ["code", "name"],
                                        additionalProperties: false,
                                      },
                                    },
                                  },
                                  required: ["code", "name"],
                                  additionalProperties: false,
                                },
                              },
                            },
                            required: ["code", "name"],
                            additionalProperties: false,
                          },
                        },
                      },
                      required: ["code", "name"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["themes"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_wbs" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de requisições excedido. Tente novamente em alguns instantes." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos de IA esgotados. Adicione créditos ao workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "Erro ao processar imagem com IA." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const result = await response.json();
    const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall || toolCall.function.name !== "extract_wbs") {
      return new Response(
        JSON.stringify({ error: "IA não retornou a estrutura esperada." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const wbs = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(wbs), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("extract-wbs error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
