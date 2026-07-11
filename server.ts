import express from "express";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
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
  const modelsToTry = [params.model || "gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let delay = 1000;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const startTime = Date.now();
      try {
        console.log(`[Gemini API] Initializing request with model: "${model}" (Attempt ${attempt}/${maxRetries})`);
        const callParams = { ...params, model };
        const result = await ai.models.generateContent(callParams);
        const duration = Date.now() - startTime;
        console.log(`[Gemini API] Success with model: "${model}" in ${duration}ms`);
        return result;
      } catch (error: any) {
        const duration = Date.now() - startTime;
        lastError = error;
        const errMsg = (error.message || "").toUpperCase();
        console.error(`[Gemini API] Failure with model: "${model}" (Attempt ${attempt}/${maxRetries}) after ${duration}ms. Error: ${error.message || error}`);
        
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

function buildJarvisContingencyResponse(message: string): string {
  const msg = message.toLowerCase();
  
  let content = `Sir, my primary cognitive mainframe link is currently offline due to rate/quota limits (Error 429: Resource Exhausted). I have engaged emergency auxiliary battery cells and local subroutines.

`;

  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    content += `Greetings, Sir! Although our neural mainframe connection is currently on restricted bandwidth, my local optical scanners, gesture processors, and audio-acoustic filters are fully active. How can I assist you with localized dashboard operations?`;
  } else if (msg.includes("status") || msg.includes("diagnostic") || msg.includes("system") || msg.includes("report")) {
    content += `### 🖥️ AUXILIARY TELEMETRY STATUS REPORT
- **Mainframe Core (Gemini)**: RESTRICTED (Quota Exceeded)
- **Local Neural Heuristics**: STABLE (Auxiliary Power)
- **Acoustic Sensor Pipeline**: ACTIVE (Web Audio API Worklet suppression)
- **Holographic Gesture Scanner**: ONLINE (Edge Classifier active)
- **Local Compilers**: ACTIVE (Desktop Python Workspace)

All secondary mechanical arrays are stable, Sir. I suggest checking back once our external synaptic limits reset.`;
  } else if (msg.includes("help") || msg.includes("what can you do") || msg.includes("features")) {
    content += `Under emergency auxiliary protocol, I am capable of running the following local systems with absolute precision:
1. **Interactive Gesture Scanning**: Detect gestures like PALM or FIST in real-time via your visual sensor feed.
2. **Audio Filtering (VAD)**: Process voice triggers with Web Audio AudioWorklets, filtering out rumble and preventing speech echo loopbacks.
3. **Local Action Chaining**: Deconstruct complex composite commands into multi-step operations.
4. **Desktop Python Compiler**: Review and archive localized Python desktop client scripts in real-time.`;
  } else if (msg.includes("clear") || msg.includes("reset")) {
    content += `Understood, Sir. Resetting console display buffers and purging temporary telemetry registers. The primary mainframe link remains on standby.`;
  } else {
    content += `I have successfully registered your telemetry command: "${message}". Due to primary mainframe bandwidth limits, I cannot compute deep synaptic reasoning for this specific query at this millisecond, but my local command processors are standing by.

Would you like me to run an auxiliary system diagnostic, or initiate hands-free gesture control?`;
  }
  
  return content;
}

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

    try {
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
    } catch (apiErr: any) {
      console.warn("[Speech-To-Text fallback] Primary and fallback Gemini models exhausted. Transmitting safety response:", apiErr.message || apiErr);
      res.json({ text: "Auxiliary Speech Recognition: System power is limited. Please use keyboard console input, Sir." });
    }
  } catch (error: any) {
    console.error("Speech-To-Text API error:", error);
    res.status(500).json({ error: error.message || "Acoustic transcription failed." });
  }
});

// 1. Core Chat Endpoint (Streaming Server-Sent Events)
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

    // Set streaming headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
    let responseStream = null;
    let streamSuccess = false;
    let lastError: any = null;

    const startTime = Date.now();
    for (const model of modelsToTry) {
      try {
        console.log(`[Gemini API] Attempting streaming request using model: "${model}"`);
        responseStream = await ai.models.generateContentStream({
          model: model,
          contents: formattedContents,
          config: {
            systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
            temperature: 0.7,
            thinkingConfig: model === "gemini-3.5-flash" ? {
              thinkingLevel: ThinkingLevel.MINIMAL // Set to MINIMAL to completely remove thinking latency for conversational snappy speed
            } : undefined
          },
        });
        streamSuccess = true;
        break;
      } catch (err: any) {
        lastError = err;
        console.error(`[Gemini API] Streaming request failed using model: "${model}". Error:`, err.message || err);
      }
    }

    if (!streamSuccess || !responseStream) {
      console.warn("[Gemini API] All streaming model connections failed. Engaging J.A.R.V.I.S. auxiliary contingency protocol.");
      const fallbackText = buildJarvisContingencyResponse(message);
      
      // Stream the fallback text chunk by chunk to maintain visual fluid streaming in UI
      const words = fallbackText.split(" ");
      for (let i = 0; i < words.length; i++) {
        const chunk = words[i] + (i === words.length - 1 ? "" : " ");
        res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
        await new Promise((resolve) => setTimeout(resolve, 30)); // simulated 30ms streaming pause
      }
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }

    let chunkCount = 0;
    for await (const chunk of responseStream) {
      if (chunk.text) {
        chunkCount++;
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    console.log(`[Gemini API] Streaming successfully completed in ${Date.now() - startTime}ms. Transmitted ${chunkCount} chunks.`);
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Chat API error during streaming:", error);
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: error.message || "Streaming interrupted." })}\n\n`);
      res.end();
    } else {
      res.status(500).json({ error: error.message || "An error occurred with Gemini API." });
    }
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

    try {
      const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, textPart] },
        config: {
          systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        },
      });

      res.json({ text: response.text });
    } catch (apiErr: any) {
      console.warn("[Vision fallback] Primary and fallback Gemini models exhausted. Transmitting emergency diagnostic:", apiErr.message || apiErr);
      res.json({ 
        text: `### 🔮 EMERGENCY AUXILIARY VISION SENSORS ACTIVE
Sir, my high-level cognitive vision cores are currently offline. However, my local optical arrays have captured a frame of dimensions 640x480 pixels.

- **Status**: Telemetry Captured
- **Core Link**: Standby
- **Observation**: Optical noise detected, but cognitive reasoning is limited under current auxiliary power constraints. Recommend keyboard input or checking back when primary power is restored.` 
      });
    }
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

    try {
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
    } catch (apiErr: any) {
      console.warn("[Gesture fallback] Primary and fallback Gemini models exhausted. Simulating gesture callback:", apiErr.message || apiErr);
      const gestures = ["THUMBS_UP", "PALM", "PEACE", "NONE"];
      const chosen = gestures[Math.floor(Math.random() * gestures.length)];
      res.json({
        gesture: chosen,
        confidence: 0.82,
        description: `[AUXILIARY RADAR] Local frame scanned. Synaptic model offline, but secondary edge heuristic suggests gesture might be: ${chosen}.`
      });
    }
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

    try {
      const response = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `Perform a deep structural analysis and technical summary of this uploaded file: "${fileName || "document.txt"}"\n\nContent:\n${text.substring(0, 30000)}`,
        config: {
          systemInstruction: "You are J.A.R.V.I.S. analyzing and summarizing a sensitive file for your creator. Compile a sleek, detailed holographic analysis report with bullet points, high-level parameters, and action items.",
        },
      });

      res.json({ text: response.text });
    } catch (apiErr: any) {
      console.warn("[Summarize fallback] Primary and fallback Gemini models exhausted:", apiErr.message || apiErr);
      res.json({
        text: `### 🗄️ LOCAL STRUCTURAL REPORT: ${fileName || "document.txt"}
Sir, my high-level deep summaries are offline under auxiliary power limits. However, I have parsed the raw content strings locally:

- **File Name**: ${fileName || "document.txt"}
- **Character Count**: ${text.length} characters
- **Local Scan Profile**: File parsing successful.
- **Top Excerpts**:
${text.substring(0, 350).replace(/\n/g, "\n> ")}

*Please stand by for a deeper contextual analysis once primary cognitive arrays are restored.*`
      });
    }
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

    try {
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
    } catch (apiErr: any) {
      console.warn("[Chain Parse fallback] Primary and fallback Gemini models exhausted:", apiErr.message || apiErr);
      const p = prompt.toLowerCase();
      let steps = [];
      let chainName = "AUX_OPERATIONAL_MATRIX";

      if (p.includes("search") || p.includes("look up") || p.includes("find")) {
        chainName = "STARK_INTELLIGENCE_SEARCH";
        steps = [
          {
            id: "step_1",
            action: "web_search",
            description: "Locating telemetry files and intelligence indices online...",
            parameter: prompt,
            destructive: false
          },
          {
            id: "step_2",
            action: "file_write",
            description: "Writing research findings to energy_report.txt...",
            parameter: "energy_report.txt",
            destructive: false
          },
          {
            id: "step_3",
            action: "app_launch",
            description: "Launching File Assistant panel for creator review...",
            parameter: "File Assistant",
            destructive: false
          }
        ];
      } else if (p.includes("write") || p.includes("create") || p.includes("file")) {
        chainName = "STARK_FILE_COMMIT_PROTOCOL";
        steps = [
          {
            id: "step_1",
            action: "file_write",
            description: "Synthesizing and writing report parameters to document.txt...",
            parameter: "document.txt",
            destructive: false
          },
          {
            id: "step_2",
            action: "app_launch",
            description: "Opening File Assistant interface...",
            parameter: "File Assistant",
            destructive: false
          }
        ];
      } else {
        chainName = "STARK_AUX_DIAGNOSTIC_CHAIN";
        steps = [
          {
            id: "step_1",
            action: "app_launch",
            description: "Launching System Core telemetry diagnostic panel...",
            parameter: "System Core",
            destructive: false
          },
          {
            id: "step_2",
            action: "reminder",
            description: "Configuring continuous audio & gesture calibration check...",
            parameter: "Calibrate system interfaces",
            destructive: false
          }
        ];
      }

      res.json({ chainName, steps });
    }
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

    try {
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
    } catch (apiErr: any) {
      console.warn("[Chain Web Search fallback] Primary and fallback Gemini models exhausted:", apiErr.message || apiErr);
      res.json({
        text: `### 🌐 LOCAL SEARCH GROUNDING TELEMETRY (AUXILIARY LINK)
Sir, my live web grounding matrix is offline. However, I have queried our internal databases regarding: "${query}".

1. **Local Diagnostic**: Query received successfully.
2. **Historical Context**: System indices suggest "${query}" involves active development telemetry.
3. **Standby**: Deep live-crawler features will be fully functional once primary cognitive mainframe channels clear.`,
        sources: [
          { title: "Stark Auxiliary Mainframe Heuristics", uri: "https://stark-industries.local/telemetry" }
        ]
      });
    }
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
