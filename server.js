const http = require("http");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;

const WEBSITE = "https://dark-cub-i7uda.ship.place";

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", WEBSITE);
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      status: "online",
      name: "WILLIAMS AI"
    }));
  }

  if (req.url !== "/api/chat" || req.method !== "POST") {
    res.writeHead(404);
    return res.end("Not found");
  }

  if (!API_KEY) {
    res.writeHead(500);
    return res.end(JSON.stringify({
      error: "AI API key is not configured"
    }));
  }

  try {
    let body = "";

    for await (const chunk of req) {
      body += chunk;
      if (body.length > 100000) {
        res.writeHead(413);
        return res.end("Message too large");
      }
    }

    const data = JSON.parse(body);

    if (!data.message || typeof data.message !== "string") {
      res.writeHead(400);
      return res.end(JSON.stringify({
        error: "Please enter a message"
      }));
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-6.3-astra",
          instructions:
            "You are WILLIAMS AI, a helpful, intelligent and friendly AI assistant. Give clear, accurate and useful answers.",
          input: data.message
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error("AI service request failed");
    }

    res.writeHead(200, {
      "Content-Type": "application/json"
    });

    res.end(JSON.stringify({
      reply: result.output
        ?.flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n") || "Please try again."
    }));

  } catch (error) {
    res.writeHead(500, {
      "Content-Type": "application/json"
    });

    res.end(JSON.stringify({
      error: "WILLIAMS AI encountered an error."
    }));
  }
});

server.listen(PORT, () => {
  console.log("WILLIAMS AI backend is running!");
});
