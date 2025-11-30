import express from "express";
import { OpenRouter } from "@openrouter/sdk";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const openrouter = new OpenRouter({
  apiKey: process.env.API_KEY
});

// Middleware
app.use(express.json());
app.use(express.static("public"));

// Rota GET para servir a página inicial
app.get("/", (req, res) => {
  res.sendFile("public/index.html", { root: "." });
});

// Rota POST para processar a pergunta e fazer streaming da resposta
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || message.trim() === "") {
    return res.status(400).json({ error: "Mensagem vazia" });
  }

  // Configurar headers para streaming
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await openrouter.chat.send({
      model: process.env.MODEL,
      messages: [
        {
          role: "system",
          content: process.env.SYSTEM_PROMPT || "Você é um assistente helpful."
        },
        {
          role: "user",
          content: message
        }
      ],
      stream: true,
      streamOptions: {
        includeUsage: true
      }
    });

    let reasoningTokens = null;

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ type: "content", data: content })}\n\n`);
      }

      if (chunk.usage?.reasoningTokens) {
        reasoningTokens = chunk.usage.reasoningTokens;
      }
    }

    if (reasoningTokens !== null) {
      res.write(`data: ${JSON.stringify({ type: "usage", reasoningTokens })}\n\n`);
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    console.error("Erro ao processar mensagem:", error);
    res.write(`data: ${JSON.stringify({ type: "error", error: error.message })}\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
