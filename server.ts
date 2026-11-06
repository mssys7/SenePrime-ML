import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/maps-key", (_, res) => {
    res.json({
      apiKey: process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || ""
    });
  });

  app.post("/api/gemini/feasibility", async (req, res) => {
    try {
      const { projectName, category, location, cost, expectedRoi } = req.body;
      const prompt = `Provide an expert agricultural and agro-industrial investment feasibility analysis for a project in Mali named "${projectName}". 
      Category: ${category}
      Location in Mali: ${location}
      Total Capital Cost: ${cost} XOF
      Target ROI: ${expectedRoi}%
      
      Return a JSON response with the following keys:
      - marketDemand (string describing local & export demand in West Africa)
      - climaticRisk (string analyzing weather, rainfall, or irrigation in Mali)
      - operationalTimeline (array of 3-4 milestone steps with months)
      - financialViabilityScore (number out of 100)
      - expertRecommendation (string conclusion for investors)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are a senior agricultural economist and investment advisor specializing in West African agribusiness (Mali, OHADA zone). Provide realistic, rigorous economic assessments in JSON format.",
        },
      });

      const text = response.text || "{}";
      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error("Feasibility analysis error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI feasibility analysis" });
    }
  });

  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, projectContext, history } = req.body;
      
      const systemInstruction = `You are the official Project Manager assistant for SenePrime ML, an agricultural and agro-industrial investment platform operating in Mali. 
      You are currently representing the project: "${projectContext.name}" located in ${projectContext.location}.
      Category: ${projectContext.category}.
      Be professional, transparent, reassuring, and knowledgeable about Malian agriculture, soil conditions, supply chains, and crop yields. Answer investor questions accurately.`;

      const contents = [
        ...(history || []).map((h: any) => ({
          role: h.role,
          parts: [{ text: h.text }]
        })),
        { role: "user", parts: [{ text: message }] }
      ];

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents,
        config: {
          systemInstruction,
        },
      });

      res.json({ reply: response.text || "Thank you for your question. Our project manager will follow up shortly." });
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ error: error.message || "Failed to get chat response" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (_, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  const port = 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`SenePrime ML server running on http://localhost:${port}`);
  });
}

startServer();
