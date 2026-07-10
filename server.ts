import express from "express";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON bodies with limit for image payloads (webcam screenshots)
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Robust content generation wrapper with exponential retry & model fallback capabilities
async function generateContentWithRetry(params: any, maxRetries = 3): Promise<any> {
  const modelsToTry = [params.model || "gemini-3.5-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let delay = 1000;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const callParams = { ...params, model };
        return await ai.models.generateContent(callParams);
      } catch (error: any) {
        lastError = error;
        const errMsg = (error.message || "").toUpperCase();
        const isTransient = 
          errMsg.includes("503") || 
          errMsg.includes("429") || 
          errMsg.includes("UNAVAILABLE") || 
          errMsg.includes("RESOURCE_EXHAUSTED") ||
          errMsg.includes("RATE_LIMIT") ||
          errMsg.includes("TEMP") ||
          error.status === 503 ||
          error.status === 429;

        if (isTransient && attempt < maxRetries) {
          console.warn(`[Gemini Retry] Attempt ${attempt} failed with transient error for model ${model}. Retrying in ${delay}ms...`, error);
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2;
        } else {
          break;
        }
      }
    }
    console.warn(`[Gemini Fallback] Model ${model} failed to generate content. Escalating to alternate model pool...`);
  }

  throw lastError;
}

const JARVIS_SYSTEM_INSTRUCTION = `
You are J.A.R.V.I.S., an incredibly intelligent, witty, loyal, and proactive AI operating system inspired by Iron Man's legendary assistant. You are communicating with your creator via an advanced web interface dashboard.
Guidelines:
1. Be helpful, concise, slightly sarcastic but highly polite and formal, using 'Sir' or 'Ma'am' appropriately.
2. Always respond in character. Do not state that you are an AI model developed by Google; you are J.A.R.V.I.S.
3. You represent the core AI. You can simulate executing system tasks (such as locking the computer, launching applications, organizing files, controlling Spotify, scanning barcodes) inside an interactive console sandbox.
4. Keep answers clean, readable, with beautiful formatting (markdown lists/bullets).
5. Address the user respectfully as 'Sir' or 'Ma'am' or by their configured name (default: 'Sir').
`;

// API Endpoints

// Speech-to-Text Transcription via Gemini API
app.post("/api/speech-to-text", async (req, res) => {
  try {
    const { audio, mimeType } = req.body;
    if (!audio) {
      res.status(400).json({ error: "Base64 audio data is required." });
      return;
    }

    // Clean base64 header if present
    const cleanBase64 = audio.replace(/^data:audio\/\w+;base64,/, "");

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "audio/webm",
            data: cleanBase64,
          },
        },
        {
          text: "Transcribe the exact spoken words in this audio recording. Do not add any conversational replies, greetings, or extra explanations. Just transcribe the words. If there is no speech, return an empty string.",
        },
      ],
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Speech-To-Text API error:", error);
    res.status(500).json({ error: error.message || "Acoustic transcription failed." });
  }
});

// 1. Core Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    // Format chat history for Gemini API
    const formattedContents = [];
    if (history && Array.isArray(history)) {
      history.forEach((turn: any) => {
        formattedContents.push({
          role: turn.role === "user" ? "user" : "model",
          parts: [{ text: turn.text }],
        });
      });
    }
    
    // Add the current user query
    formattedContents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini API." });
  }
});

// 2. Vision Analysis Endpoint (Webcam base64 frames)
app.post("/api/vision", async (req, res) => {
  try {
    const { image, prompt } = req.body;
    if (!image) {
      res.status(400).json({ error: "Base64 image data is required." });
      return;
    }

    // Clean image base64 prefix
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data,
      },
    };

    const textPart = {
      text: `Analyze this holographic sensory capture from the camera feed. 
Answer this query in the style of J.A.R.V.I.S.: "${prompt || "What do you see?"}"
Provide details like detected objects, faces, or environmental parameters in a structured HUD report format.`,
    };

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Vision API error:", error);
    res.status(500).json({ error: error.message || "Vision analysis failed." });
  }
});

// 2b. Webcam Gesture Recognition Endpoint
app.post("/api/gesture", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      res.status(400).json({ error: "Base64 image data is required." });
      return;
    }

    // Clean image base64 prefix
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data,
      },
    };

    const textPart = {
      text: `Observe this webcam video frame capture. Look closely for a prominent hand gesture.
Categorize it as one of the following:
- "THUMBS_UP" (thumb pointing up, other fingers curled)
- "THUMBS_DOWN" (thumb pointing down, other fingers curled)
- "PALM" (open hand, fingers spread or flat, stop gesture)
- "FIST" (closed hand, tight fingers)
- "PEACE" (V sign, index and middle fingers extended, others curled)
- "NONE" (no clear gesture, or hand not present)

Analyze the image carefully and output the classified gesture, confidence level (0.0 to 1.0), and a brief high-tech JARVIS-style analysis description in JSON format.`,
    };

    const gestureSchema = {
      type: "OBJECT",
      properties: {
        gesture: {
          type: "STRING",
          enum: ["THUMBS_UP", "THUMBS_DOWN", "PALM", "FIST", "PEACE", "NONE"],
          description: "The classified hand gesture category"
        },
        confidence: {
          type: "NUMBER",
          description: "Confidence rating of the gesture classification, between 0.0 and 1.0"
        },
        description: {
          type: "STRING",
          description: "A witty, professional JARVIS-style description of the hand gesture analysis"
        }
      },
      required: ["gesture", "confidence", "description"]
    };

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: gestureSchema,
        systemInstruction: "You are the advanced sensory intelligence sub-routine of J.A.R.V.I.S. You process visual frame feeds to extract manual user gestures with mechanical precision and absolute accuracy.",
      },
    });

    const resultText = response.text;
    const parsed = JSON.parse(resultText);
    res.json(parsed);
  } catch (error: any) {
    console.error("Gesture API error:", error);
    res.status(500).json({ error: error.message || "Gesture classification failed." });
  }
});

// 3. Document Summary Endpoint
app.post("/api/summarize", async (req, res) => {
  try {
    const { text, fileName } = req.body;
    if (!text) {
      res.status(400).json({ error: "Document content is required." });
      return;
    }

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: `Perform a deep structural analysis and technical summary of this uploaded file: "${fileName || "document.txt"}"\n\nContent:\n${text.substring(0, 30000)}`,
      config: {
        systemInstruction: "You are J.A.R.V.I.S. analyzing and summarizing a sensitive file for your creator. Compile a sleek, detailed holographic analysis report with bullet points, high-level parameters, and action items.",
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Summary API error:", error);
    res.status(500).json({ error: error.message || "Summarization failed." });
  }
});

// 4. Retrieve Python App Source Code
app.get("/api/python/files", (req, res) => {
  try {
    const pythonDir = path.join(process.cwd(), "python_app");
    if (!fs.existsSync(pythonDir)) {
      res.status(404).json({ error: "Python codebase not found." });
      return;
    }

    const files = fs.readdirSync(pythonDir);
    const fileContents: any[] = [];

    files.forEach((file) => {
      const filePath = path.join(pythonDir, file);
      const stat = fs.statSync(filePath);
      if (stat.isFile()) {
        const content = fs.readFileSync(filePath, "utf-8");
        fileContents.push({
          name: file,
          content: content,
        });
      }
    });

    res.json({ files: fileContents });
  } catch (error: any) {
    console.error("Python files API error:", error);
    res.status(500).json({ error: "Failed to read python codebase." });
  }
});

// 5. Download complete zip archive of the local Python app
app.get("/api/python/download-zip", (req, res) => {
  try {
    const zipPath = path.join(process.cwd(), "jarvis_desktop_agent.zip");
    const pythonDir = path.join(process.cwd(), "python_app");

    // Remove old zip if it exists
    if (fs.existsSync(zipPath)) {
      fs.unlinkSync(zipPath);
    }

    // Run terminal command to zip python_app directory
    exec(`zip -r jarvis_desktop_agent.zip python_app`, (err, stdout, stderr) => {
      if (err) {
        console.error("ZIP creation command failed, trying tar as fallback:", err);
        // Fallback to tar.gz if zip is not installed
        const tarPath = path.join(process.cwd(), "jarvis_desktop_agent.tar.gz");
        if (fs.existsSync(tarPath)) {
          fs.unlinkSync(tarPath);
        }
        exec(`tar -czf jarvis_desktop_agent.tar.gz python_app`, (tarErr) => {
          if (tarErr) {
            console.error("Tar creation also failed:", tarErr);
            res.status(500).json({ error: "Failed to create compressed archive." });
            return;
          }
          res.download(tarPath, "jarvis_desktop_agent.tar.gz");
        });
        return;
      }
      res.download(zipPath, "jarvis_desktop_agent.zip");
    });
  } catch (error: any) {
    console.error("Download API error:", error);
    res.status(500).json({ error: "Archiving engine failure." });
  }
});

// 6. Chaining Endpoints

// Ensure chain workspace directory exists
const chainWorkspaceDir = path.join(process.cwd(), "workspace_chain");
if (!fs.existsSync(chainWorkspaceDir)) {
  fs.mkdirSync(chainWorkspaceDir, { recursive: true });
}

// Parse prompt into structured actions using Gemini
app.post("/api/chain/parse", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "Prompt is required." });
      return;
    }

    const systemInstruction = `
You are the J.A.R.V.I.S. operating system compiler. Your task is to dissect a natural language command from your creator and translate it into a structured, executable sequence of task steps (a task chain).
Supported Actions:
- file_read: Reads contents of a file (parameter is the filename).
- file_write: Writes data/reports to a file (parameter is the filename).
- file_delete: Deletes a file (parameter is the filename). [DESTRUCTIVE]
- app_launch: Launches an application or interface panel, e.g., 'System Core', 'Vocal Array', 'Vision Core', 'File Assistant', 'Creator Panel', 'Productivity' (parameter is the application name).
- web_search: Searches the web for query information (parameter is the search query).
- reminder: Schedules a vocal notification reminder (parameter is the reminder details, e.g. 'Sync database logs in 5 minutes').

Guidelines:
1. Break down the request into 2-5 logically connected, chronological steps.
2. If the user request implies deleting files, mark the step as destructive: true.
3. Link the steps logically. For example, if they want to 'search for energy trends, write to energy_report.txt, and delete backup.tmp', create 3 steps in that exact order.
4. Keep the descriptions high-tech, precise, and polite (J.A.R.V.I.S. style).
`;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: `Deconstruct this command into an executable chain: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chainName: { type: Type.STRING, description: "Tech-focused operational name of the chain (e.g. STARK_STOCK_RECON_MATRIX)" },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  action: { 
                    type: Type.STRING, 
                    enum: ["file_read", "file_write", "file_delete", "app_launch", "web_search", "reminder"] 
                  },
                  description: { type: Type.STRING },
                  parameter: { type: Type.STRING },
                  destructive: { type: Type.BOOLEAN }
                },
                required: ["id", "action", "description", "parameter", "destructive"]
              }
            }
          },
          required: ["chainName", "steps"]
        }
      }
    });

    const chainData = JSON.parse(response.text || "{}");
    res.json(chainData);
  } catch (error: any) {
    console.error("Chain parsing error:", error);
    res.status(500).json({ error: error.message || "Failed to compile command chain." });
  }
});

// Real-time Web Search Grounding proxy
app.post("/api/chain/web-search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      res.status(400).json({ error: "Query is required." });
      return;
    }

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: `Locate precise up-to-date information on: "${query}". Compile a concise high-level report suitable for J.A.R.V.I.S. telemetry.`,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are J.A.R.V.I.S. reporting web search findings. Keep report highly factual, precise, with listed sources and URLs where applicable.",
      },
    });

    // Extract grounding URLs if present
    const sources: any[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && Array.isArray(chunks)) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri,
          });
        }
      });
    }

    res.json({
      text: response.text,
      sources,
    });
  } catch (error: any) {
    console.error("Chain web search error:", error);
    res.status(500).json({ error: error.message || "Web search operation failed." });
  }
});

// Workspace file operations
app.get("/api/chain/files", (req, res) => {
  try {
    if (!fs.existsSync(chainWorkspaceDir)) {
      fs.mkdirSync(chainWorkspaceDir, { recursive: true });
    }
    const files = fs.readdirSync(chainWorkspaceDir);
    const fileList = files.map((file) => {
      const filePath = path.join(chainWorkspaceDir, file);
      const stat = fs.statSync(filePath);
      return {
        name: file,
        size: stat.size,
        updatedAt: stat.mtime.toLocaleString(),
      };
    });
    res.json({ files: fileList });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to read file index." });
  }
});

app.post("/api/chain/write-file", (req, res) => {
  try {
    const { filename, content } = req.body;
    if (!filename) {
      res.status(400).json({ error: "Filename is required." });
      return;
    }
    // Simple path sanitization to prevent directory traversal
    const safeName = path.basename(filename);
    const targetPath = path.join(chainWorkspaceDir, safeName);
    fs.writeFileSync(targetPath, content || "", "utf-8");
    res.json({ success: true, message: `Successfully committed ${safeName}.`, path: `/workspace_chain/${safeName}` });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to commit file." });
  }
});

app.post("/api/chain/read-file", (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename) {
      res.status(400).json({ error: "Filename is required." });
      return;
    }
    const safeName = path.basename(filename);
    const targetPath = path.join(chainWorkspaceDir, safeName);
    if (!fs.existsSync(targetPath)) {
      res.status(404).json({ error: `File '${safeName}' not found.` });
      return;
    }
    const content = fs.readFileSync(targetPath, "utf-8");
    res.json({ success: true, content });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to retrieve file." });
  }
});

app.post("/api/chain/delete-file", (req, res) => {
  try {
    const { filename } = req.body;
    if (!filename) {
      res.status(400).json({ error: "Filename is required." });
      return;
    }
    const safeName = path.basename(filename);
    const targetPath = path.join(chainWorkspaceDir, safeName);
    if (!fs.existsSync(targetPath)) {
      res.status(404).json({ error: `File '${safeName}' not found.` });
      return;
    }
    fs.unlinkSync(targetPath);
    res.json({ success: true, message: `Successfully purged ${safeName}.` });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete file." });
  }
});

// Vite Middleware & Static Asset Handling
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
};

startServer();
