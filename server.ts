import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const GEMINI_MODEL = "gemini-4-hydrogen";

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
      const { projectName, category, location, cost, expectedRoi } = req.body || {};
      if (!projectName || typeof projectName !== "string") {
        res.status(400).json({ error: "Le nom du projet est requis." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: "Clé API Gemini absente côté serveur." });
        return;
      }

      const prompt = `Réalise une étude de faisabilité agricole et agro-industrielle experte pour le projet au Mali intitulé "${projectName}".
Filière : ${category || "Agriculture"}
Localisation au Mali : ${location || "Mali"}
Coût total d'investissement : ${Number(cost || 0).toLocaleString("fr-FR")} XOF
Rentabilité cible annoncée (ROI) : ${expectedRoi || 18}%

Rédige impérativement toute l'analyse en français clair et précis, adapté au contexte économique du Mali et de l'espace OHADA / UEMOA.`;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              marketDemand: {
                type: Type.STRING,
                description: "Analyse concise de la demande locale malienne et des débouchés d'exportation UEMOA.",
              },
              climaticRisk: {
                type: Type.STRING,
                description: "Analyse des risques climatiques, pluviométriques et solutions d'irrigation au Mali.",
              },
              operationalTimeline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    month: { type: Type.STRING },
                  },
                  required: ["title", "month"],
                },
                description: "3 à 4 étapes opérationnelles clés avec échéance mensuelle.",
              },
              financialViabilityScore: {
                type: Type.NUMBER,
                description: "Note globale de viabilité financière sur 100 (entre 60 et 98).",
              },
              expertRecommendation: {
                type: Type.STRING,
                description: "Recommandation finale synthétique à destination des investisseurs.",
              },
            },
            required: [
              "marketDemand",
              "climaticRisk",
              "operationalTimeline",
              "financialViabilityScore",
              "expertRecommendation",
            ],
          },
          systemInstruction:
            "Tu es un agro-économiste senior et conseiller en financement participatif agricole spécialisé au Mali et dans la zone OHADA/UEMOA. Fournis des évaluations rigoureuses, pragmatiques et rédigées exclusivement en français.",
        },
      });

      const text = response.text || "{}";
      res.json(JSON.parse(text));
    } catch (error: any) {
      console.error("Feasibility analysis error:", error);
      const status = typeof error?.status === "number" ? error.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: error?.message || "Impossible de générer l'analyse de faisabilité IA.",
      });
    }
  });

  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, projectContext, history } = req.body || {};
      if (!message || typeof message !== "string" || !message.trim()) {
        res.status(400).json({ error: "Le message est requis." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: "Clé API Gemini absente côté serveur." });
        return;
      }

      const projName = projectContext?.name || "Exploitation agricole SenePrime ML";
      const projLoc = projectContext?.location || "Mali";
      const projCat = projectContext?.category || "Agriculture";

      const systemInstruction = `Tu es l'assistant officiel du Chef de Projet sur la plateforme SenePrime ML, dédiée à l'agro-investissement participatif, aux tontines Halal et à l'assurance solidaire Takaful au Mali.
Tu représentes actuellement le projet : "${projName}" situé à ${projLoc} (filière : ${projCat}).
Réponds exclusivement en français (avec un ton professionnel, rassurant, précis et transparent) sur les conditions agronomiques au Mali, l'irrigation, le séquestre notarié UEMOA, la conformité Charia/Takaful, les rendements attendus et le suivi GPS des parcelles.`;

      const validHistory = (Array.isArray(history) ? history : []).filter(
        (h: any) => h && typeof h.text === "string" && (h.role === "user" || h.role === "model")
      );
      const firstUserIdx = validHistory.findIndex((h: any) => h.role === "user");
      const cleanHistory = firstUserIdx >= 0 ? validHistory.slice(firstUserIdx) : [];

      const contents = [
        ...cleanHistory.map((h: any) => ({
          role: h.role,
          parts: [{ text: h.text }],
        })),
        { role: "user", parts: [{ text: message.trim() }] },
      ];

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction,
        },
      });

      res.json({
        reply:
          response.text ||
          "Merci pour votre question. Notre chef de projet sur site reste mobilisé pour vous répondre en détail.",
      });
    } catch (error: any) {
      console.error("Chat error:", error);
      const status = typeof error?.status === "number" ? error.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: error?.message || "Impossible d'obtenir une réponse du conseiller projet.",
      });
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
