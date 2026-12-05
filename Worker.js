export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    if (request.method !== "POST") {
      return new Response("Use POST", { headers: cors });
    }
    try {
      const body = await request.json();
      const prompt = body.prompt || "a cute boy playing with a white cat";
      const fullPrompt = "cinematic video, " + prompt;
      const model = "Wan-AI/Wan2.1-T2V-1.3B";
      const url = "https://router.huggingface.co/hf-inference/models/" + model;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.HF_TOKEN,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: fullPrompt })
      });
      if (!res.ok) {
        const txt = await res.text();
        return new Response("HF error: " + txt, { status: 500, headers: cors });
      }
      const video = await res.arrayBuffer();
      return new Response(video, { headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "video/mp4" } });
    } catch (e) {
      return new Response("Error: " + String(e), { status: 500, headers: cors });
    }
  }
};
