import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { school_name, school_email, sender_name, sender_email, sender_phone, subject, message } = await req.json();

    if (!school_email || !message) {
      return new Response(JSON.stringify({ error: "Missing school_email or message" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const client = new SMTPClient({
      connection: {
        hostname: Deno.env.get("SMTP_HOST") ?? "",
        port: Number(Deno.env.get("SMTP_PORT") ?? "587"),
        tls: true,
        auth: {
          username: Deno.env.get("SMTP_USER") ?? "",
          password: Deno.env.get("SMTP_PASS") ?? "",
        },
      },
    });

    const fromAddress = Deno.env.get("SMTP_FROM") ?? "no-reply@shulehub.us.ci";
    const adminEmail = Deno.env.get("SHULEHUB_ADMIN_EMAIL") ?? "admin@shulehub.us.ci";

    const bodyText = `Ujumbe mpya kutoka tovuti ya ${school_name}\n\nJina: ${sender_name}\nBarua pepe: ${sender_email}\nSimu: ${sender_phone}\n\nKichwa: ${subject}\n\nUjumbe:\n${message}`;

    // 1. Tuma kwa shule husika
    await client.send({
      from: fromAddress,
      to: school_email,
      subject: `[Mawasiliano] ${subject}`,
      content: bodyText,
    });

    // 2. Tuma kwa ShuleHub admin
    await client.send({
      from: fromAddress,
      to: adminEmail,
      subject: `[ShuleHub] Ujumbe mpya kutoka ${school_name}`,
      content: bodyText,
    });

    // 3. (Hiari) uthibitisho kwa mtumaji
    if (sender_email) {
      await client.send({
        from: fromAddress,
        to: sender_email,
        subject: `Ujumbe wako umepokelewa na ${school_name}`,
        content: `Habari ${sender_name},\n\nUjumbe wako umepokelewa na ${school_name}. Tutawasiliana nawe hivi karibuni.\n\nUjumbe wako:\n${message}`,
      });
    }

    await client.close();

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err?.message || String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
