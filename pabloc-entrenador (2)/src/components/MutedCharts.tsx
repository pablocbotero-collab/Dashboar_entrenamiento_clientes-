import React from "react";
import { WeightEntry, HistoryEntry } from "../types";

// Helper to convert date strings to shorter human dates, e.g. "Jun 01"
function formatDateShort(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const monthIdx = parseInt(parts[1]) - 1;
  const day = parts[2];
  const monthsShort = [
    "Ene", "Feb", "Mar", "Abr", "May", "Jun",
    "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
  ];
  return `${monthsShort[monthIdx] || parts[1]} ${day}`;
}

interface LineChartProps {
  data: WeightEntry[];
  range: string;
}

export function WeightLineChart({ data, range }: LineChartProps) {
  // Sort by date ascending
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
  
  // Filter by range
  let filtered = sorted;
  if (range === "6m") {
    const limit = new Date("2026-05-29");
    limit.setMonth(limit.getMonth() - 6);
    filtered = sorted.filter(d => new Date(d.date) >= limit);
  } else if (range === "3m") {
    const limit = new Date("2026-05-29");
    limit.setMonth(limit.getMonth() - 3);
    filtered = sorted.filter(d => new Date(d.date) >= limit);
  }

  if (filtered.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center border border-white/10 border-dashed rounded-xl text-slate-400 text-sm backdrop-blur-md bg-white/5">
        No hay registros de peso suficientes en este rango.
      </div>
    );
  }

  // Find min and max
  const weights = filtered.map(d => d.kg);
  let minVal = Math.min(...weights) - 1.5;
  let maxVal = Math.max(...weights) + 1.5;
  if (minVal === maxVal) {
    minVal -= 2;
    maxVal += 2;
  }
  const valRange = maxVal - minVal;

  const width = 600;
  const height = 220;
  const paddingX = 45;
  const paddingY = 25;

  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  // Calculate coordinates
  const points = filtered.map((d, index) => {
    const x = paddingX + (index / (filtered.length - 1 || 1)) * chartW;
    const y = height - paddingY - ((d.kg - minVal) / valRange) * chartH;
    return { x, y, value: d.kg, date: d.date };
  });

  // Create path using basic bezier curves or direct lines
  let linePath = "";
  let areaPath = "";
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y}`;
    points.forEach((p, idx) => {
      if (idx > 0) linePath += ` L ${p.x} ${p.y}`;
    });
    
    // area bounding
    areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
  }

  return (
    <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-1 backdrop-blur-md">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        <defs>
          <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>

        {/* Grid lines & Y Axis Labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const y = paddingY + r * chartH;
          const val = maxVal - r * valRange;
          return (
            <g key={i}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={paddingX - 10}
                y={y + 4}
                fill="rgba(255, 255, 255, 0.4)"
                fontSize="10"
                textAnchor="end"
                className="font-mono"
              >
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* X Axis Label */}
        {points.map((p, idx) => {
          // Show label if it's start, middle, or end to prevent clutter
          const shouldShowLabel =
            filtered.length <= 6 ||
            idx === 0 ||
            idx === filtered.length - 1 ||
            (filtered.length > 6 && idx === Math.floor(filtered.length / 2));
            
          if (!shouldShowLabel) return null;

          return (
            <text
              key={idx}
              x={p.x}
              y={height - 5}
              fill="rgba(255, 255, 255, 0.4)"
              fontSize="10"
              textAnchor="middle"
              className="font-mono"
            >
              {formatDateShort(p.date)}
            </text>
          );
        })}

        {/* Highlighted Gradient Fill */}
        {areaPath && (
          <path d={areaPath} fill="url(#gradientArea)" />
        )}

        {/* Main Line */}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Dots on line */}
        {points.map((p, idx) => (
          <g key={idx} className="group cursor-pointer">
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="#34d399"
              stroke="#0f172a"
              strokeWidth="2"
            />
            {/* Hover tooltip anchor */}
            <circle
              cx={p.x}
              cy={p.y}
              r="8"
              fill="transparent"
              className="hover:fill-emerald-400/20 transition-colors"
            />
            <title>{`${p.value} kg\n${formatDateShort(p.date)}`}</title>
          </g>
        ))}
      </svg>
    </div>
  );
}


interface VolChartProps {
  history: HistoryEntry[];
  mode: string; // 'monthly' | 'day'
}

export function VolumeBarChart({ history, mode }: VolChartProps) {
  if (history.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center border border-white/10 border-dashed rounded-xl text-slate-400 text-sm backdrop-blur-md bg-white/5">
        Se requiere completar entrenamientos e ingresar pesos para ver las estadísticas de volumen.
      </div>
    );
  }

  let labels: string[] = [];
  let values: number[] = [];
  let colors: string[] = [];

  if (mode === "monthly") {
    // Group volume by period key (e.g. "2026-6")
    const grouped: { [key: string]: number } = {};
    const months = [
      "Ene", "Feb", "Mar", "Abr", "May", "Jun",
      "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
    ];

    history.forEach((h) => {
      const parts = h.period.split("-");
      const year = parts[0];
      const monthIdx = parseInt(parts[1]) - 1;
      const label = `${months[monthIdx] || parts[1]} ${year}`;

      let vol = 0;
      h.data.exercises.forEach((ex) => {
        ex.weights.forEach((w) => {
          const n = parseFloat(w);
          if (n > 0) {
            vol += n * ex.reps;
          }
        });
      });

      grouped[label] = (grouped[label] || 0) + vol;
    });

    labels = Object.keys(grouped);
    values = Object.values(grouped);
    colors = Array(labels.length).fill("rgba(99, 102, 241, 0.8)"); // Indigo-500
  } else {
    // Group by Day Index (Day 1, Day 2, Day 3, Day 4)
    const dayNames = ["Día 1: Pierna", "Día 2: Brazo", "Día 3: Core/Pierna", "Día 4: Pierna 2"];
    const totals = [0, 0, 0, 0];

    history.forEach((h) => {
      let vol = 0;
      h.data.exercises.forEach((ex) => {
        ex.weights.forEach((w) => {
          const n = parseFloat(w);
          if (n > 0) {
            vol += n * ex.reps;
          }
        });
      });
      if (h.day >= 0 && h.day < 4) {
        totals[h.day] += vol;
      }
    });

    labels = dayNames;
    values = totals;
    colors = [
      "rgba(99, 102, 241, 0.85)",  // indigo
      "rgba(16, 185, 129, 0.85)", // emerald
      "rgba(139, 92, 246, 0.85)", // violet
      "rgba(20, 184, 166, 0.85)"  // teal
    ];
  }

  const maxVal = Math.max(...values, 100);
  const width = 600;
  const height = 220;
  const paddingX = 45;
  const paddingY = 25;

  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  return (
    <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-1 backdrop-blur-md">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        {/* Grid lines and Y ticks */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const y = paddingY + r * chartH;
          const val = maxVal - r * maxVal;
          return (
            <g key={i}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={paddingX - 10}
                y={y + 4}
                fill="rgba(255, 255, 255, 0.4)"
                fontSize="10"
                textAnchor="end"
                className="font-mono"
              >
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {/* Bar plotting */}
        {labels.map((lbl, idx) => {
          const barW = Math.min(45, chartW / (labels.length || 1) - 15);
          const barX = paddingX + (idx / (labels.length || 1)) * chartW + (chartW / (labels.length || 1) - barW) / 2;
          const barVal = values[idx] || 0;
          const barH = (barVal / maxVal) * chartH;
          const barY = height - paddingY - barH;

          return (
            <g key={idx}>
              {/* Bar Rect */}
              <rect
                x={barX}
                y={barY}
                width={barW}
                height={Math.max(2, barH)}
                fill={colors[idx] || "#6366f1"}
                rx="4"
                className="hover:opacity-80 transition-opacity cursor-pointer"
              >
                <title>{`${lbl}\n${Math.round(barVal)} lbs × reps`}</title>
              </rect>

              {/* Value Indicator on Bar */}
              {barVal > 0 && (
                <text
                  x={barX + barW / 2}
                  y={barY - 5}
                  fill="rgba(255, 255, 255, 0.6)"
                  fontSize="9"
                  textAnchor="middle"
                  className="font-mono"
                >
                  {Math.round(barVal)}
                </text>
              )}

              {/* X Text Label */}
              <text
                x={barX + barW / 2}
                y={height - 5}
                fill="rgba(255, 255, 255, 0.5)"
                fontSize="10"
                textAnchor="middle"
                className="font-medium"
              >
                {lbl.length > 12 ? lbl.substring(0, 10) + ".." : lbl}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
