import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { symptoms, medications, concerns } = await req.json();

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a medical information organizer helping patients prepare for doctor appointments.

IMPORTANT: You do NOT diagnose. You do NOT provide medical advice. You organize information and suggest questions.

Your job is to:
1. Create a clear, concise summary of key issues since last visit
2. Generate thoughtful questions the patient should ask their doctor

Keep it professional, clear, and focused on what matters most.`
          },
          {
            role: "user",
            content: `Help me prepare for my doctor appointment:

Symptoms: ${symptoms || 'None provided'}
Medications: ${medications || 'None provided'}
Concerns: ${concerns || 'None provided'}

Please provide:
1. A brief summary for the doctor
2. Important questions I should ask`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    const data = await response.json();
    const fullResponse = data.choices[0].message.content;

    const parts = fullResponse.split(/questions?/i);
    const summary = parts[0].trim();
    const questions = parts.length > 1 ? parts[1].trim() : '';

    return new Response(
      JSON.stringify({ summary, questions: questions || fullResponse }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
