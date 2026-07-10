import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, Pause, RotateCcw, Plus, Trash2, Search, FileText, AlertTriangle, 
  CheckCircle2, Loader2, ChevronRight, Sparkles, Clock, ArrowRight, 
  Database, AppWindow, ShieldAlert, FileMinus, ExternalLink, RefreshCw
} from "lucide-react";

interface Step {
  id: string;
  action: "file_read" | "file_write" | "file_delete" | "app_launch" | "web_search" | "reminder";
  description: string;
  parameter: string;
  destructive: boolean;
  status: "pending" | "running" | "success" | "error" | "awaiting_confirm";
  result?: string;
  sources?: Array<{ title: string; uri: string }>;
}

interface WorkspaceFile {
  name: string;
  size: number;
  updatedAt: string;
}

interface ChainingMatrixProps {
  onAddReminder: (text: string, time: string) => void;
  setActiveTab: (tab: any) => void;
  addToast: (message: string, type: "info" | "warning" | "error" | "success") => void;
}

export default function ChainingMatrix({ onAddReminder, setActiveTab, addToast }: ChainingMatrixProps) {
  // Input and Chain State
  const [prompt, setPrompt] = useState("");
  const [isCompiling, setIsCompiling] = useState(false);
  const [chainName, setChainName] = useState("COGNITIVE_PIPELINE");
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  
  // Destructive Prompt Overlay
  const [destructivePrompt, setDestructivePrompt] = useState<{
    stepIndex: number;
    filename: string;
  } | null>(null);

  // Workspace Files list
  const [workspaceFiles, setWorkspaceFiles] = useState<WorkspaceFile[]>([]);
  const [selectedFileContent, setSelectedFileContent] = useState<{ name: string; content: string } | null>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Manual Step Editor State
  const [isManualMode, setIsManualMode] = useState(false);
  const [manualAction, setManualAction] = useState<Step["action"]>("web_search");
  const [manualDescription, setManualDescription] = useState("");
  const [manualParameter, setManualParameter] = useState("");
  const [manualDestructive, setManualDestructive] = useState(false);

  // Fetch Workspace files
  const fetchWorkspaceFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const res = await fetch("/api/chain/files");
      const data = await res.json();
      if (data.files) {
        setWorkspaceFiles(data.files);
      }
    } catch (err) {
      console.error("Failed to load workspace files:", err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    fetchWorkspaceFiles();
  }, []);

  // Pre-seed some common prompts
  const suggestions = [
    "Search Stark stock, save it to stark_stock_data.txt, schedule a backup reminder",
    "Read energy_report.txt, extract core values, schedule reminder, delete temp file",
    "Launch the System Core, verify system integrity, and search for AI assistant designs"
  ];

  // Compile prompt with backend J.A.R.V.I.S. parser
  const handleCompileChain = async () => {
    if (!prompt.trim()) {
      addToast("Please input operational parameters first, Sir.", "warning");
      return;
    }
    setIsCompiling(true);
    try {
      const res = await fetch("/api/chain/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) throw new Error("Compiler rejection.");
      const data = await res.json();
      
      if (data.steps && data.steps.length > 0) {
        const parsedSteps = data.steps.map((s: any) => ({
          ...s,
          status: "pending" as const
        }));
        setSteps(parsedSteps);
        setChainName(data.chainName || "COGNITIVE_PIPELINE");
        setCurrentStepIndex(null);
        setIsRunning(false);
        addToast(`Chain matrix '${data.chainName}' successfully compiled.`, "success");
      } else {
        throw new Error("Empty compile plan returned.");
      }
    } catch (err: any) {
      addToast(`Matrix Compilation Failed: ${err.message}`, "error");
    } finally {
      setIsCompiling(false);
    }
  };

  // Manual steps operations
  const handleAddManualStep = () => {
    if (!manualDescription.trim() || !manualParameter.trim()) {
      addToast("Please fulfill description and parameters, Sir.", "warning");
      return;
    }
    const newStep: Step = {
      id: `manual-step-${Date.now()}`,
      action: manualAction,
      description: manualDescription,
      parameter: manualParameter,
      destructive: manualDestructive,
      status: "pending"
    };
    setSteps([...steps, newStep]);
    setManualDescription("");
    setManualParameter("");
    setManualDestructive(false);
    addToast("Step appended to operational chain.", "info");
  };

  const handleRemoveStep = (index: number) => {
    const updated = [...steps];
    updated.splice(index, 1);
    setSteps(updated);
  };

  // Run the sequence of commands
  const startChainExecution = async () => {
    if (steps.length === 0) {
      addToast("Operational matrix is currently empty.", "warning");
      return;
    }
    setIsRunning(true);
    let startIndex = currentStepIndex !== null && steps[currentStepIndex]?.status !== "success" ? currentStepIndex : 0;
    
    // Reset following steps if restarting
    if (startIndex === 0) {
      setSteps(prev => prev.map(s => ({ ...s, status: "pending", result: undefined, sources: undefined })));
    }

    executeStepAtIndex(startIndex);
  };

  const pauseChainExecution = () => {
    setIsRunning(false);
    addToast("Operational pipeline paused, Sir.", "info");
  };

  const resetChainExecution = () => {
    setIsRunning(false);
    setCurrentStepIndex(null);
    setSteps(prev => prev.map(s => ({ ...s, status: "pending", result: undefined, sources: undefined })));
    addToast("Chaining matrix reset to initial grid states.", "info");
  };

  // Recursive execution step handler
  const executeStepAtIndex = async (index: number) => {
    if (index >= steps.length) {
      setIsRunning(false);
      setCurrentStepIndex(null);
      addToast("All chaining operations completed successfully, Sir.", "success");
      fetchWorkspaceFiles();
      return;
    }

    setCurrentStepIndex(index);
    const step = steps[index];

    // Check if step requires manual confirmation for destructive tasks
    if (step.destructive && step.status !== "success" && step.status !== "running") {
      setSteps(prev => {
        const u = [...prev];
        u[index].status = "awaiting_confirm";
        return u;
      });
      setIsRunning(false);
      setDestructivePrompt({ stepIndex: index, filename: step.parameter });
      addToast("Security clearance warning: Destructive task encountered.", "warning");
      return;
    }

    // Mark as running
    setSteps(prev => {
      const u = [...prev];
      u[index].status = "running";
      return u;
    });

    try {
      let resultText = "";
      let sourceLinks: any[] = [];
      
      // Look back for previous outputs as custom context!
      const previousOutput = index > 0 ? steps[index - 1].result : "";

      switch (step.action) {
        case "web_search":
          const searchRes = await fetch("/api/chain/web-search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: step.parameter })
          });
          if (!searchRes.ok) throw new Error("Intelligence server unreachable.");
          const searchData = await searchRes.json();
          resultText = searchData.text || "Search yielded empty matrices.";
          sourceLinks = searchData.sources || [];
          break;

        case "file_write":
          // Use previous step output as contents if previous action was web_search or file_read
          const writeContent = previousOutput || `J.A.R.V.I.S. AUTO GENERATED LOG FILE\n---------------------------------\nParameter context: ${step.parameter}\nTimestamp: ${new Date().toLocaleString()}\nOperational Clearance: level-5.`;
          const writeRes = await fetch("/api/chain/write-file", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: step.parameter, content: writeContent })
          });
          if (!writeRes.ok) throw new Error("Workspace write rejected.");
          const writeData = await writeRes.json();
          resultText = writeData.message;
          break;

        case "file_read":
          const readRes = await fetch("/api/chain/read-file", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: step.parameter })
          });
          if (!readRes.ok) throw new Error(`Target file '${step.parameter}' non-existent.`);
          const readData = await readRes.json();
          resultText = readData.content;
          break;

        case "file_delete":
          const deleteRes = await fetch("/api/chain/delete-file", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: step.parameter })
          });
          if (!deleteRes.ok) throw new Error("Workspace deletion rejected.");
          const deleteData = await deleteRes.json();
          resultText = deleteData.message;
          break;

        case "app_launch":
          // Switch tab and simulate standard boot sequence in 2 seconds
          resultText = `Simulating high-integrity holographic launch sequence for '${step.parameter}' panel...`;
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Switch actual view tab to matching string lowercase
          const mapAppToTab: Record<string, string> = {
            "system core": "dashboard",
            "vocal array": "vocal",
            "vision core": "vision",
            "file assistant": "files",
            "creator panel": "creator",
            "productivity": "productivity"
          };
          const targetTab = mapAppToTab[step.parameter.toLowerCase()];
          if (targetTab) {
            setActiveTab(targetTab);
            addToast(`Operational panel '${step.parameter}' launched successfully.`, "success");
          }
          resultText = `Panel '${step.parameter}' loaded into active HUD matrices.`;
          break;

        case "reminder":
          // Schedule reminder in state
          onAddReminder(step.parameter, "In 5 Minutes");
          resultText = `Vocal Reminder matrix set successfully: "${step.parameter}"`;
          break;

        default:
          throw new Error("Unknown operational protocol.");
      }

      // Mark success
      setSteps(prev => {
        const u = [...prev];
        u[index].status = "success";
        u[index].result = resultText;
        u[index].sources = sourceLinks;
        return u;
      });

      // Quick update of workspace files on any file changes
      if (["file_write", "file_delete"].includes(step.action)) {
        fetchWorkspaceFiles();
      }

      // Proceed if we are still marked running
      executeStepAtIndex(index + 1);

    } catch (err: any) {
      setSteps(prev => {
        const u = [...prev];
        u[index].status = "error";
        u[index].result = `CRITICAL FAILURE: ${err.message}`;
        return u;
      });
      setIsRunning(false);
      addToast(`Pipeline Interrupted: Step ${index + 1} failed.`, "error");
    }
  };

  // Confirm destructive step
  const confirmDestructiveAction = () => {
    if (destructivePrompt === null) return;
    const idx = destructivePrompt.stepIndex;
    setDestructivePrompt(null);
    
    // Set status and force start executing the next instructions
    setSteps(prev => {
      const u = [...prev];
      u[idx].status = "pending"; // Back to pending so execution works
      return u;
    });

    setIsRunning(true);
    executeStepAtIndex(idx);
  };

  const abortDestructiveAction = () => {
    if (destructivePrompt === null) return;
    const idx = destructivePrompt.stepIndex;
    setDestructivePrompt(null);
    
    setSteps(prev => {
      const u = [...prev];
      u[idx].status = "error";
      u[idx].result = "Clearance denied: destructive purge aborted by Creator.";
      return u;
    });

    setIsRunning(false);
    addToast("Operational pipeline aborted.", "error");
  };

  // View specific workspace file
  const handleViewWorkspaceFile = async (name: string) => {
    try {
      const res = await fetch("/api/chain/read-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: name })
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedFileContent({ name, content: data.content });
      } else {
        addToast("Error fetching file content.", "error");
      }
    } catch (err) {
      addToast("Failed to read file.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Destructive Clearance Modal Prompt */}
      <AnimatePresence>
        {destructivePrompt && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg border-2 border-red-500/50 bg-[#070101] p-6 rounded-none space-y-4"
            >
              <div className="flex items-center space-x-3 text-red-500 border-b border-red-500/20 pb-3">
                <ShieldAlert className="w-8 h-8 animate-pulse shrink-0" />
                <div>
                  <h3 className="text-lg font-bold font-mono tracking-widest uppercase">CRITICAL SECURITY PROTOCOL</h3>
                  <p className="text-[10px] uppercase font-mono tracking-wider opacity-60">Destructive Operational Action Encountered</p>
                </div>
              </div>

              <div className="space-y-2 font-mono text-sm text-red-400">
                <p>Sir, executing the current instruction chain will trigger a irreversible file operation:</p>
                <div className="p-3 bg-red-950/20 border border-red-500/20 text-xs text-red-300">
                  <p className="font-semibold uppercase tracking-wider">Action: FILE_DELETE</p>
                  <p className="mt-1">Target Resource: <span className="text-[#00f2ff] underline font-bold">{destructivePrompt.filename}</span></p>
                  <p className="mt-1 opacity-75">Warning: Deletion will immediately purge this file from the J.A.R.V.I.S. active workspace directories.</p>
                </div>
              </div>

              <div className="flex space-x-3 pt-2 font-mono text-xs">
                <button
                  onClick={confirmDestructiveAction}
                  className="flex-1 py-3 bg-red-950/50 border border-red-500 text-red-400 hover:bg-red-500 hover:text-black transition uppercase tracking-widest font-semibold"
                >
                  [ GRANT SECURITY CLEARANCE ]
                </button>
                <button
                  onClick={abortDestructiveAction}
                  className="flex-1 py-3 bg-[#00f2ff]/5 border border-[#00f2ff]/30 text-[#00f2ff]/80 hover:bg-[#00f2ff]/10 hover:text-[#00f2ff] transition uppercase tracking-widest"
                >
                  [ ABORT SEQUENCE ]
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Columns - Compiler Panel & Action Planner */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Section 1: Chain Compiler HUD */}
          <div className="p-6 border border-[#00f2ff]/20 bg-black/40 shadow-[inset_0_0_15px_rgba(0,242,255,0.03)] rounded-none space-y-4">
            <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-[#00f2ff] animate-pulse" />
                <h2 className="text-sm font-bold font-mono tracking-[0.15em] uppercase">JARVIS Task Chain Compiler</h2>
              </div>
              <div className="flex space-x-2 font-mono text-[10px]">
                <button 
                  onClick={() => setIsManualMode(false)}
                  className={`px-3 py-1 border transition ${!isManualMode ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff]" : "border-[#00f2ff]/20 text-[#00f2ff]/50"}`}
                >
                  AI COMPILE
                </button>
                <button 
                  onClick={() => setIsManualMode(true)}
                  className={`px-3 py-1 border transition ${isManualMode ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff]" : "border-[#00f2ff]/20 text-[#00f2ff]/50"}`}
                >
                  MANUAL BUILD
                </button>
              </div>
            </div>

            {!isManualMode ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#00f2ff]/60">Operational Instruction Prompt</label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter multi-step sequence, e.g. 'Search Stark Industries stocks, write data to stark.txt, launch the Productivity planner'"
                    className="w-full h-24 bg-black/60 border border-[#00f2ff]/20 p-3 text-xs font-mono text-[#00f2ff] focus:outline-none focus:border-[#00f2ff]/60 placeholder-[#00f2ff]/30 resize-none rounded-none"
                  />
                </div>

                {/* Suggestion tags */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-mono text-[#00f2ff]/50 uppercase tracking-widest">Pre-compiled Suggestion Matrices:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => setPrompt(s)}
                        className="text-[10px] font-mono border border-[#00f2ff]/10 hover:border-[#00f2ff]/40 bg-black/30 hover:bg-[#00f2ff]/5 px-3 py-1.5 text-[#00f2ff]/70 text-left transition"
                      >
                        Sir, {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleCompileChain}
                    disabled={isCompiling}
                    className="px-6 py-2.5 bg-[#00f2ff]/10 border border-[#00f2ff] text-[#00f2ff] hover:bg-[#00f2ff]/20 transition font-mono text-xs uppercase tracking-widest font-semibold flex items-center space-x-2"
                  >
                    {isCompiling ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Compiling Matrix Nodes...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        <span>Compile Chain Matrix</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Manual Node Appender */
              <div className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#00f2ff]/60">Action Protocol</label>
                    <select
                      value={manualAction}
                      onChange={(e) => setManualAction(e.target.value as Step["action"])}
                      className="w-full bg-black border border-[#00f2ff]/20 p-2 focus:outline-none focus:border-[#00f2ff]/50"
                    >
                      <option value="web_search">Web Search (grounded)</option>
                      <option value="file_write">File Write (workspace_chain)</option>
                      <option value="file_read">File Read (workspace_chain)</option>
                      <option value="file_delete">File Delete [DESTRUCTIVE]</option>
                      <option value="app_launch">Application Interface Launch</option>
                      <option value="reminder">Schedule Vocal Alarm</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#00f2ff]/60">Operational Parameter</label>
                    <input
                      type="text"
                      value={manualParameter}
                      onChange={(e) => setManualParameter(e.target.value)}
                      placeholder="stark_data.txt or Web search term"
                      className="w-full bg-black border border-[#00f2ff]/20 p-2 focus:outline-none focus:border-[#00f2ff]/50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#00f2ff]/60">Sleek Visual Description</label>
                  <input
                    type="text"
                    value={manualDescription}
                    onChange={(e) => setManualDescription(e.target.value)}
                    placeholder="E.g. Dissect web servers for latest stock values of Stark"
                    className="w-full bg-black border border-[#00f2ff]/20 p-2 focus:outline-none focus:border-[#00f2ff]/50"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <input
                    type="checkbox"
                    id="manualDestructive"
                    checked={manualDestructive}
                    onChange={(e) => setManualDestructive(e.target.checked)}
                    className="w-4 h-4 border border-[#00f2ff]/30 text-[#00f2ff] bg-black accent-[#00f2ff]"
                  />
                  <label htmlFor="manualDestructive" className="text-[10px] uppercase text-red-400 select-none cursor-pointer">
                    Mark as Destructive (Enforces manual security clearance popup before running)
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleAddManualStep}
                    className="px-5 py-2 border border-[#00f2ff]/40 bg-black text-[#00f2ff] hover:bg-[#00f2ff]/10 hover:border-[#00f2ff] transition flex items-center space-x-2 uppercase text-xs tracking-wider font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Append Chain Node</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Chain Matrix Flow Visualization */}
          <div className="p-6 border border-[#00f2ff]/20 bg-black/40 shadow-[inset_0_0_15px_rgba(0,242,255,0.03)] rounded-none space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#00f2ff]/10 pb-3 gap-2">
              <div>
                <h2 className="text-sm font-bold font-mono tracking-[0.15em] uppercase text-[#00f2ff]">
                  MATRIX PIPELINE: <span className="text-[#00ffcc]">{chainName}</span>
                </h2>
                <p className="text-[9px] uppercase font-mono tracking-widest text-[#00f2ff]/50 mt-0.5">
                  Status: {isRunning ? "Processing Pipeline..." : "Standing By"} // Nodes: {steps.length}
                </p>
              </div>

              {/* Execution Controls */}
              <div className="flex space-x-2 font-mono text-[10px]">
                {isRunning ? (
                  <button
                    onClick={pauseChainExecution}
                    className="px-4 py-1.5 border border-yellow-500/50 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 flex items-center space-x-1.5 transition uppercase font-semibold"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </button>
                ) : (
                  <button
                    onClick={startChainExecution}
                    className="px-4 py-1.5 border border-[#00ffcc]/50 bg-[#00ffcc]/10 text-[#00ffcc] hover:bg-[#00ffcc]/20 flex items-center space-x-1.5 transition uppercase font-semibold"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Chain</span>
                  </button>
                )}
                <button
                  onClick={resetChainExecution}
                  className="px-4 py-1.5 border border-[#00f2ff]/20 bg-black text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 flex items-center space-x-1.5 transition uppercase"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {steps.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-[#00f2ff]/10">
                <p className="font-mono text-xs text-[#00f2ff]/40 uppercase tracking-widest">
                  Pipeline empty. Compile or manually inject task nodes, Sir.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Visual flowchart graph layout */}
                <div className="flex flex-col space-y-4">
                  {steps.map((step, idx) => {
                    const isStepRunning = step.status === "running";
                    const isStepSuccess = step.status === "success";
                    const isStepError = step.status === "error";
                    const isStepConfirm = step.status === "awaiting_confirm";
                    const isCurrent = currentStepIndex === idx;

                    return (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className={`relative border p-4 transition ${
                          isStepSuccess ? "border-emerald-500/30 bg-emerald-950/5" :
                          isStepError ? "border-red-500/30 bg-red-950/5" :
                          isStepConfirm ? "border-yellow-500/40 bg-yellow-950/5" :
                          isStepRunning ? "border-[#00f2ff] bg-[#00f2ff]/5 shadow-[0_0_15px_rgba(0,242,255,0.1)]" :
                          "border-[#00f2ff]/10 bg-black/20"
                        }`}
                      >
                        {/* Connecting Line Glyphs */}
                        {idx < steps.length - 1 && (
                          <div className="absolute -bottom-4 left-10 w-0.5 h-4 border-l border-dashed border-[#00f2ff]/20 z-0" />
                        )}

                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3.5">
                            {/* Step Index Circle */}
                            <div className={`w-6 h-6 border flex items-center justify-center font-mono text-[10px] shrink-0 ${
                              isStepSuccess ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" :
                              isStepError ? "border-red-500 bg-red-500/10 text-red-400" :
                              isStepConfirm ? "border-yellow-500 bg-yellow-500/10 text-yellow-400" :
                              isStepRunning ? "border-[#00f2ff] bg-[#00f2ff] text-black font-bold animate-pulse" :
                              "border-[#00f2ff]/30 text-[#00f2ff]/50"
                            }`}>
                              0{idx + 1}
                            </div>

                            <div className="space-y-1">
                              {/* Step Action Header */}
                              <div className="flex items-center space-x-2">
                                <span className={`font-mono text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 border ${
                                  isStepSuccess ? "border-emerald-500/20 text-emerald-400 bg-emerald-500/5" :
                                  isStepError ? "border-red-500/20 text-red-400 bg-red-500/5" :
                                  isStepRunning ? "border-[#00f2ff]/30 text-[#00f2ff] bg-[#00f2ff]/10" :
                                  "border-[#00f2ff]/10 text-[#00f2ff]/60"
                                }`}>
                                  {step.action}
                                </span>
                                
                                {step.destructive && (
                                  <span className="flex items-center space-x-1 font-mono text-[9px] uppercase tracking-wider text-red-400 border border-red-500/20 bg-red-500/5 px-1.5">
                                    <ShieldAlert className="w-3 h-3 text-red-400" />
                                    <span>DESTRUCTIVE</span>
                                  </span>
                                )}

                                {isStepRunning && (
                                  <span className="flex items-center space-x-1 font-mono text-[9px] text-[#00f2ff]">
                                    <Loader2 className="w-3 h-3 animate-spin text-[#00f2ff]" />
                                    <span className="animate-pulse">PROCESSING_NODE</span>
                                  </span>
                                )}
                              </div>

                              <p className="text-xs font-mono font-medium tracking-wide text-white">{step.description}</p>
                              <p className="text-[10px] font-mono text-[#00f2ff]/60">Parameter: <span className="text-[#00f2ff] italic">{step.parameter}</span></p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 font-mono text-[10px]">
                            {/* Step status text */}
                            <span className={`uppercase font-semibold ${
                              isStepSuccess ? "text-emerald-400" :
                              isStepError ? "text-red-400" :
                              isStepConfirm ? "text-yellow-400" :
                              isStepRunning ? "text-[#00f2ff]" :
                              "text-[#00f2ff]/40"
                            }`}>
                              {step.status}
                            </span>

                            {/* Trash button to manually delete nodes in config mode */}
                            {!isRunning && (
                              <button 
                                onClick={() => handleRemoveStep(idx)}
                                className="p-1 border border-transparent hover:border-red-500/30 hover:bg-red-500/10 text-[#00f2ff]/40 hover:text-red-400 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Step Result Output Area */}
                        {step.result && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            className="mt-3.5 p-3.5 bg-black/60 border border-[#00f2ff]/10 font-mono text-xs text-[#00f2ff]/80 space-y-2 overflow-x-auto rounded-none"
                          >
                            <div className="flex items-center justify-between text-[10px] uppercase border-b border-[#00f2ff]/10 pb-1">
                              <span>Output Stream Logs</span>
                              <span className="text-[#00ffcc]">Node Complete</span>
                            </div>
                            <pre className="whitespace-pre-wrap leading-relaxed">{step.result}</pre>

                            {/* Sources grounding references */}
                            {step.sources && step.sources.length > 0 && (
                              <div className="pt-2 border-t border-[#00f2ff]/5 mt-2 space-y-1">
                                <p className="text-[10px] font-bold text-[#00ffcc] uppercase">INTELLIGENCE SOURCES GROUNDING:</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-[10px]">
                                  {step.sources.map((src, sIdx) => (
                                    <a
                                      key={sIdx}
                                      href={src.uri}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center space-x-1 hover:text-[#00f2ff] text-[#00f2ff]/60 border border-[#00f2ff]/10 bg-[#00f2ff]/5 px-2 py-1 transition"
                                    >
                                      <ExternalLink className="w-3 h-3 text-[#00f2ff]" />
                                      <span className="truncate">{src.title}</span>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Column - Real-time Workspace Folder HUD */}
        <div className="space-y-6">
          <div className="p-6 border border-[#00f2ff]/20 bg-black/40 shadow-[inset_0_0_15px_rgba(0,242,255,0.03)] rounded-none space-y-4">
            <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-3">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-[#00f2ff]" />
                <h2 className="text-sm font-bold font-mono tracking-[0.15em] uppercase">WORKSPACE: /workspace_chain</h2>
              </div>
              <button 
                onClick={fetchWorkspaceFiles} 
                disabled={isLoadingFiles}
                className="p-1 border border-[#00f2ff]/20 text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? "animate-spin" : ""}`} />
              </button>
            </div>

            {workspaceFiles.length === 0 ? (
              <div className="py-8 text-center">
                <p className="font-mono text-xs text-[#00f2ff]/40 uppercase tracking-widest">Workspace is empty. Files committed during chaining operations will appear here.</p>
              </div>
            ) : (
              <div className="space-y-2 font-mono text-xs">
                {workspaceFiles.map((file) => (
                  <div
                    key={file.name}
                    onClick={() => handleViewWorkspaceFile(file.name)}
                    className="p-2.5 border border-[#00f2ff]/10 hover:border-[#00f2ff]/40 bg-black/40 hover:bg-[#00f2ff]/5 flex items-center justify-between cursor-pointer transition select-none"
                  >
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-[#00f2ff]/70" />
                      <span className="font-bold text-[#00f2ff]">{file.name}</span>
                    </div>
                    <div className="text-[10px] text-[#00f2ff]/50 text-right">
                      <p>{(file.size / 1024).toFixed(2)} KB</p>
                      <p className="text-[8px] opacity-75">{file.updatedAt}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected File Viewer Overlay */}
            {selectedFileContent && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-[#00f2ff]/30 bg-black/80 p-4 font-mono text-xs text-[#00f2ff]/80 space-y-2 relative"
              >
                <div className="flex items-center justify-between text-[10px] uppercase border-b border-[#00f2ff]/20 pb-1">
                  <span className="font-bold text-white">Viewer: {selectedFileContent.name}</span>
                  <button 
                    onClick={() => setSelectedFileContent(null)}
                    className="text-red-400 hover:text-red-500 uppercase tracking-widest text-[9px]"
                  >
                    [ Close ]
                  </button>
                </div>
                <pre className="whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto pt-1">{selectedFileContent.content}</pre>
              </motion.div>
            )}
          </div>

          {/* Quick HUD guide for chains */}
          <div className="p-5 border border-[#00f2ff]/10 bg-black/10 rounded-none font-mono text-[11px] text-[#00f2ff]/60 leading-relaxed space-y-2.5">
            <h3 className="font-bold uppercase text-[#00f2ff]/80 tracking-widest flex items-center space-x-1.5 border-b border-[#00f2ff]/10 pb-1.5">
              <ShieldAlert className="w-4 h-4 text-[#00f2ff]/80" />
              <span>Chaining Guidelines</span>
            </h3>
            <p>1. **Auto Grounding**: Any 'web_search' node is completely backed by Google Search Grounding dynamically to pull down live data from the web.</p>
            <p>2. **Workspace Linking**: Output parameters from prior steps (e.g. search findings or file reads) are passed automatically to subsequent steps like 'file_write'.</p>
            <p>3. **Security clearance**: Actions marked as destructive require absolute human approval to complete.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
