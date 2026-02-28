"use client";

import { Player, Match } from "../types";

interface BracketLinesProps {
  matches: Match[];
}

export function BracketLines({ matches }: BracketLinesProps) {
  return (
    <svg
      width="100%"
      height="800"
      style={{ minWidth: "1200px" }}
      className="absolute"
    >
      <defs>
        <style>{`
          .bracket-line {
            stroke: #4B5563;
            stroke-width: 2;
            fill: none;
          }
          .bracket-line-active {
            stroke: #10B981;
            stroke-width: 2;
            fill: none;
          }
        `}</style>
      </defs>

      {/* Round 1 to Round 2 connections */}
      {matches.slice(0, 8).map((match, idx) => {
        const isCompleted = match.winner !== undefined;
        const y1 = 40 + idx * 90;
        const y2 = 85 + Math.floor(idx / 2) * 180;
        const x1 = 220;
        const x2 = 400;
        return (
          <g key={`line-r1-r2-${idx}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x1 + 40}
              y2={y1}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
            <path
              d={`M ${x1 + 40} ${y1} Q ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
            <line
              x1={(x1 + x2) / 2}
              y1={y2}
              x2={x2 - 40}
              y2={y2}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
          </g>
        );
      })}

      {/* Round 2 to Round 3 connections */}
      {matches.slice(8, 12).map((match, idx) => {
        const isCompleted = match.winner !== undefined;
        const y1 = 85 + idx * 180;
        const y2 = 175 + Math.floor(idx / 2) * 360;
        const x1 = 580;
        const x2 = 760;
        return (
          <g key={`line-r2-r3-${idx}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x1 + 40}
              y2={y1}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
            <path
              d={`M ${x1 + 40} ${y1} Q ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
            <line
              x1={(x1 + x2) / 2}
              y1={y2}
              x2={x2 - 40}
              y2={y2}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
          </g>
        );
      })}

      {/* Round 3 to Finals connections */}
      {matches.slice(12, 14).map((match, idx) => {
        const isCompleted = match.winner !== undefined;
        const y1 = 175 + idx * 360;
        const y2 = 355;
        const x1 = 940;
        const x2 = 1120;
        return (
          <g key={`line-r3-finals-${idx}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x1 + 40}
              y2={y1}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
            <path
              d={`M ${x1 + 40} ${y1} Q ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
            <line
              x1={(x1 + x2) / 2}
              y1={y2}
              x2={x2 - 40}
              y2={y2}
              className={isCompleted ? "bracket-line-active" : "bracket-line"}
            />
          </g>
        );
      })}
    </svg>
  );
}
