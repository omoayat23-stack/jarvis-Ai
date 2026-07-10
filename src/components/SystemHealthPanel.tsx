import React, { useState, useEffect, useRef, useMemo } from "react";
import * as d3 from "d3";
import { 
  Cpu, HardDrive, RefreshCw, Activity, AlertTriangle, Zap, Sliders, ChevronRight
} from "lucide-react";

interface DataPoint {
  time: Date;
  cpu: number;
  ram: number;
}

export const SystemHealthPanel: React.FC = () => {
  const [data, setData] = useState<DataPoint[]>([]);
  const [activeMetric, setActiveMetric] = useState<"combined" | "cpu" | "ram">("combined");
  const [samplingRate, setSamplingRate] = useState<number>(1000); // ms
  const [stressActive, setStressActive] = useState<boolean>(false);
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);
  
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 180 });

  // Handle ResizeObserver for responsive SVG
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 280),
          height: Math.max(height, 140)
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Initialize and update real-time data buffer
  useEffect(() => {
    // Seed with initial 15 points for visual continuity
    const now = Date.now();
    const initialData: DataPoint[] = Array.from({ length: 15 }, (_, i) => {
      const offset = (15 - i) * samplingRate;
      return {
        time: new Date(now - offset),
        cpu: Math.floor(10 + Math.random() * 15),
        ram: Math.floor(38 + Math.random() * 4)
      };
    });
    setData(initialData);

    const interval = setInterval(() => {
      setData((prev) => {
        const lastPoint = prev[prev.length - 1];
        const nextTime = new Date(lastPoint ? lastPoint.time.getTime() + samplingRate : Date.now());
        
        let targetCpu = 12 + Math.sin(Date.now() / 8000) * 6 + Math.random() * 6;
        let targetRam = 41.5 + Math.cos(Date.now() / 15000) * 1.5 + Math.random() * 0.8;

        if (stressActive) {
          targetCpu = Math.floor(78 + Math.random() * 14);
          targetRam = Math.floor(84 + Math.random() * 8);
        }

        const nextPoint: DataPoint = {
          time: nextTime,
          cpu: Math.min(100, Math.max(0, targetCpu)),
          ram: Math.min(100, Math.max(0, targetRam))
        };

        const updated = [...prev, nextPoint];
        // Retain last 30 data points for rolling view
        if (updated.length > 30) {
          updated.shift();
        }
        return updated;
      });
    }, samplingRate);

    return () => clearInterval(interval);
  }, [samplingRate, stressActive]);

  // Compute live analytical statistics
  const stats = useMemo(() => {
    if (data.length === 0) return { cpu: { cur: 0, avg: 0, max: 0, min: 0 }, ram: { cur: 0, avg: 0, max: 0, min: 0 } };
    
    const cpuVals = data.map(d => d.cpu);
    const ramVals = data.map(d => d.ram);
    
    return {
      cpu: {
        cur: cpuVals[cpuVals.length - 1] || 0,
        avg: cpuVals.reduce((a, b) => a + b, 0) / cpuVals.length,
        max: Math.max(...cpuVals),
        min: Math.min(...cpuVals)
      },
      ram: {
        cur: ramVals[ramVals.length - 1] || 0,
        avg: ramVals.reduce((a, b) => a + b, 0) / ramVals.length,
        max: Math.max(...ramVals),
        min: Math.min(...ramVals)
      }
    };
  }, [data]);

  // Render the D3 Chart
  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clean slate

    const { width, height } = dimensions;
    const margin = { top: 15, right: 15, bottom: 25, left: 30 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Scale axes
    const xScale = d3.scaleTime()
      .domain(d3.extent(data, (d: DataPoint) => d.time) as [Date, Date])
      .range([0, chartWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([chartHeight, 0]);

    // Gridlines helper
    const makeYGridlines = () => d3.axisLeft(yScale).ticks(5);

    // Draw gridlines
    g.append("g")
      .attr("class", "gridline opacity-10")
      .attr("color", "#00f2ff")
      .call(
        makeYGridlines()
          .tickSize(-chartWidth)
          .tickFormat(() => "")
      );

    // Style the lines
    svg.selectAll(".gridline line").style("stroke", "#00f2ff").style("stroke-width", "0.5px");

    // X-Axis (Time)
    const xAxis = d3.axisBottom<Date>(xScale)
      .ticks(6)
      .tickFormat(d3.timeFormat("%H:%M:%S"));

    g.append("g")
      .attr("transform", `translate(0,${chartHeight})`)
      .attr("class", "text-gray-500 font-mono text-[8px]")
      .call(xAxis)
      .call(g => g.select(".domain").attr("stroke", "#00f2ff").attr("stroke-opacity", "0.15"))
      .call(g => g.selectAll("line").attr("stroke", "#00f2ff").attr("stroke-opacity", "0.15"));

    // Y-Axis (Percentage)
    const yAxis = d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`);

    g.append("g")
      .attr("class", "text-gray-500 font-mono text-[8px]")
      .call(yAxis)
      .call(g => g.select(".domain").attr("stroke", "#00f2ff").attr("stroke-opacity", "0.15"))
      .call(g => g.selectAll("line").attr("stroke", "#00f2ff").attr("stroke-opacity", "0.15"));

    // Line & Area Generators (Curves smoothed monotone)
    const cpuLineGen = d3.line<DataPoint>()
      .x(d => xScale(d.time))
      .y(d => yScale(d.cpu))
      .curve(d3.curveMonotoneX);

    const ramLineGen = d3.line<DataPoint>()
      .x(d => xScale(d.time))
      .y(d => yScale(d.ram))
      .curve(d3.curveMonotoneX);

    const cpuAreaGen = d3.area<DataPoint>()
      .x(d => xScale(d.time))
      .y0(chartHeight)
      .y1(d => yScale(d.cpu))
      .curve(d3.curveMonotoneX);

    const ramAreaGen = d3.area<DataPoint>()
      .x(d => xScale(d.time))
      .y0(chartHeight)
      .y1(d => yScale(d.ram))
      .curve(d3.curveMonotoneX);

    // SVG Gradient definitions for glowing areas
    const defs = svg.append("defs");

    // CPU Area Gradient
    const cpuGrad = defs.append("linearGradient")
      .attr("id", "cpu-grad")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    cpuGrad.append("stop").attr("offset", "0%").attr("stop-color", "#00f2ff").attr("stop-opacity", "0.22");
    cpuGrad.append("stop").attr("offset", "100%").attr("stop-color", "#00f2ff").attr("stop-opacity", "0.00");

    // RAM Area Gradient
    const ramGrad = defs.append("linearGradient")
      .attr("id", "ram-grad")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    ramGrad.append("stop").attr("offset", "0%").attr("stop-color", "#bd00ff").attr("stop-opacity", "0.22");
    ramGrad.append("stop").attr("offset", "100%").attr("stop-color", "#bd00ff").attr("stop-opacity", "0.00");

    // Glow filters
    const glowFilter = defs.append("filter").attr("id", "glow").attr("x", "-20%").attr("y", "-20%").attr("width", "140%").attr("height", "140%");
    glowFilter.append("feGaussianBlur").attr("stdDeviation", "2.5").attr("result", "blur");
    glowFilter.append("feMerge").append("feMergeNode").attr("in", "blur");
    glowFilter.selectAll("feMerge").append("feMergeNode").attr("in", "SourceGraphic");

    // DRAW PATHS based on active tab view selection
    if (activeMetric === "combined" || activeMetric === "cpu") {
      // Area
      g.append("path")
        .datum(data)
        .attr("fill", "url(#cpu-grad)")
        .attr("d", cpuAreaGen);

      // Line
      g.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#00f2ff")
        .attr("stroke-width", "2")
        .attr("d", cpuLineGen)
        .attr("filter", "url(#glow)");
    }

    if (activeMetric === "combined" || activeMetric === "ram") {
      // Area
      g.append("path")
        .datum(data)
        .attr("fill", "url(#ram-grad)")
        .attr("d", ramAreaGen);

      // Line
      g.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#bd00ff")
        .attr("stroke-width", "2")
        .attr("d", ramLineGen)
        .attr("filter", "url(#glow)");
    }

    // Interactivity overlay
    const overlay = g.append("rect")
      .attr("width", chartWidth)
      .attr("height", chartHeight)
      .attr("fill", "transparent")
      .style("cursor", "crosshair");

    // Dynamic vertical hover guide line
    const hoverLine = g.append("line")
      .attr("y1", 0)
      .attr("y2", chartHeight)
      .attr("stroke", "#00f2ff")
      .attr("stroke-width", "0.75")
      .attr("stroke-dasharray", "3 3")
      .style("display", "none");

    const bisectDate = d3.bisector<DataPoint, Date>(d => d.time).left;

    overlay.on("mousemove", (event) => {
      const mouseX = d3.pointer(event)[0];
      const dateX = xScale.invert(mouseX);
      const idx = bisectDate(data, dateX, 1);
      
      const p0 = data[idx - 1];
      const p1 = data[idx];
      let point = p0;
      
      if (p0 && p1) {
        point = (dateX.getTime() - p0.time.getTime() > p1.time.getTime() - dateX.getTime()) ? p1 : p0;
      }

      if (point) {
        setHoveredPoint(point);
        const pointX = xScale(point.time);
        hoverLine
          .attr("x1", pointX)
          .attr("x2", pointX)
          .style("display", "block");
      }
    });

    overlay.on("mouseleave", () => {
      setHoveredPoint(null);
      hoverLine.style("display", "none");
    });

  }, [data, activeMetric, dimensions]);

  return (
    <div className="border border-[#00f2ff]/20 bg-black/40 p-4 font-mono text-xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-[#00f2ff] animate-pulse" />
          <span className="font-bold uppercase tracking-[0.15em] text-[#00f2ff]">Telemetry Core Performance</span>
        </div>
        <span className="text-[8px] border border-green-500/30 text-green-400 bg-green-500/5 px-2 py-0.5 uppercase tracking-widest flex items-center space-x-1">
          <span className="w-1 h-1 bg-green-400 rounded-full animate-ping" />
          <span>Real-time D3 Feed</span>
        </span>
      </div>

      {/* Visualizer Frame */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Left Side: Live Stat Cards */}
        <div className="md:col-span-4 space-y-2.5">
          {/* CPU Card */}
          <div className="bg-black/40 border border-[#00f2ff]/10 p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[9px] uppercase tracking-wider flex items-center space-x-1">
                <Cpu className="w-3 h-3 text-[#00f2ff]" />
                <span>CPU Load</span>
              </span>
              <span className="text-[#00f2ff] font-bold text-xs">{Math.round(stats.cpu.cur)}%</span>
            </div>
            
            {/* Minimal Stat Grid */}
            <div className="grid grid-cols-3 gap-1 mt-2.5 border-t border-[#00f2ff]/5 pt-1.5 text-[8px] text-gray-500">
              <div>
                <span className="block text-gray-600">AVG</span>
                <span className="font-bold text-gray-300">{Math.round(stats.cpu.avg)}%</span>
              </div>
              <div>
                <span className="block text-gray-600">MAX</span>
                <span className="font-bold text-red-400">{Math.round(stats.cpu.max)}%</span>
              </div>
              <div>
                <span className="block text-gray-600">MIN</span>
                <span className="font-bold text-emerald-400">{Math.round(stats.cpu.min)}%</span>
              </div>
            </div>
          </div>

          {/* RAM Card */}
          <div className="bg-black/40 border border-[#00f2ff]/10 p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[9px] uppercase tracking-wider flex items-center space-x-1">
                <HardDrive className="w-3 h-3 text-[#bd00ff]" />
                <span>RAM Cache</span>
              </span>
              <span className="text-[#bd00ff] font-bold text-xs">{Math.round(stats.ram.cur)}%</span>
            </div>

            {/* Minimal Stat Grid */}
            <div className="grid grid-cols-3 gap-1 mt-2.5 border-t border-[#00f2ff]/5 pt-1.5 text-[8px] text-gray-500">
              <div>
                <span className="block text-gray-600">AVG</span>
                <span className="font-bold text-gray-300">{Math.round(stats.ram.avg)}%</span>
              </div>
              <div>
                <span className="block text-gray-600">MAX</span>
                <span className="font-bold text-red-400">{Math.round(stats.ram.max)}%</span>
              </div>
              <div>
                <span className="block text-gray-600">MIN</span>
                <span className="font-bold text-emerald-400">{Math.round(stats.ram.min)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Active D3 SVG Graph Frame */}
        <div className="md:col-span-8 flex flex-col justify-between bg-black/60 border border-[#00f2ff]/15 p-2 relative">
          
          {/* Legend and View Controls */}
          <div className="flex justify-between items-center px-1 mb-1">
            <div className="flex space-x-2 text-[8px]">
              <button
                onClick={() => setActiveMetric("combined")}
                className={`px-1.5 py-0.5 border transition ${
                  activeMetric === "combined" ? "border-[#00f2ff] text-[#00f2ff] bg-[#00f2ff]/5" : "border-gray-800 text-gray-500"
                }`}
              >
                Combined
              </button>
              <button
                onClick={() => setActiveMetric("cpu")}
                className={`px-1.5 py-0.5 border transition ${
                  activeMetric === "cpu" ? "border-[#00f2ff] text-[#00f2ff] bg-[#00f2ff]/5" : "border-gray-800 text-gray-500"
                }`}
              >
                CPU
              </button>
              <button
                onClick={() => setActiveMetric("ram")}
                className={`px-1.5 py-0.5 border transition ${
                  activeMetric === "ram" ? "border-[#bd00ff] text-[#bd00ff] bg-[#bd00ff]/5" : "border-gray-800 text-gray-500"
                }`}
              >
                RAM
              </button>
            </div>

            {/* Interactive hover diagnostic readout */}
            {hoveredPoint ? (
              <div className="flex space-x-3 text-[8.5px] font-bold text-white bg-[#00f2ff]/10 border border-[#00f2ff]/20 px-2 py-0.5">
                <span className="text-[#00f2ff]">CPU: {Math.round(hoveredPoint.cpu)}%</span>
                <span className="text-[#bd00ff]">RAM: {Math.round(hoveredPoint.ram)}%</span>
              </div>
            ) : (
              <span className="text-[7.5px] text-gray-500 uppercase">Hover chart to probe temporal vectors</span>
            )}
          </div>

          {/* D3 Dynamic Canvas Wrapper */}
          <div ref={containerRef} className="w-full h-28 relative">
            <svg
              ref={svgRef}
              width={dimensions.width}
              height={dimensions.height}
              className="w-full h-full"
            />
          </div>
        </div>

      </div>

      {/* Control console panel */}
      <div className="border border-[#00f2ff]/10 bg-black/20 p-2.5 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sliders className="w-3.5 h-3.5 text-[#00f2ff]/70" />
          <span className="text-[9px] uppercase text-gray-500 tracking-wider">Operational Tweaks</span>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {/* Rate Toggles */}
          <div className="flex border border-gray-800 p-0.5 bg-black/40">
            <span className="text-[7.5px] text-gray-600 px-1.5 self-center uppercase">FREQ:</span>
            {[
              { label: "0.5s", ms: 500 },
              { label: "1.0s", ms: 1000 },
              { label: "3.0s", ms: 3000 }
            ].map((rate) => (
              <button
                key={rate.ms}
                onClick={() => setSamplingRate(rate.ms)}
                className={`px-1.5 py-0.5 text-[8.5px] font-bold transition ${
                  samplingRate === rate.ms ? "bg-[#00f2ff]/20 text-[#00f2ff]" : "text-gray-500 hover:text-white"
                }`}
              >
                {rate.label}
              </button>
            ))}
          </div>

          {/* Stress Injection Trigger */}
          <button
            onClick={() => setStressActive(!stressActive)}
            className={`px-2.5 py-1 text-[9px] font-bold border flex items-center space-x-1 transition ${
              stressActive 
                ? "bg-red-950/20 border-red-500 text-red-400 animate-pulse" 
                : "border-[#00f2ff]/30 text-[#00f2ff] hover:bg-[#00f2ff]/10"
            }`}
          >
            <Zap className={`w-3 h-3 ${stressActive ? "text-red-400 fill-red-400 animate-bounce" : ""}`} />
            <span>{stressActive ? "CEASE STRESS INJECTION" : "INJECT RE-ENTRY STRESS TEST"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
