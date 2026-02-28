"use client";

import { useState } from "react";
import { Player, Match } from "../types";

interface MatchEditorProps {
  match: Match;
  players: Player[];
  times: Record<string, { p1: string; p2: string }>;
  onRecordResult: (
    matchId: string,
    winnerId: number,
    p1Time: number,
    p2Time: number,
  ) => void;
  onCancel: () => void;
  setTimes: (times: Record<string, { p1: string; p2: string }>) => void;
}

export function MatchEditor({
  match,
  players,
  times,
  onRecordResult,
  onCancel,
  setTimes,
}: MatchEditorProps) {
  const getPlayerName = (id: number) =>
    players.find((p) => p.id === id)?.name || "?";

  const handleRecordResult = (winnerId: number) => {
    const p1Time = parseInt(times[match.id]?.p1 || "0") || 0;
    const p2Time = parseInt(times[match.id]?.p2 || "0") || 0;
    onRecordResult(match.id, winnerId, p1Time, p2Time);
  };

  const isPhase3 = match.phase === 3;
  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-xl border-2 border-red-500">
      <div className="space-y-4">
        <h4 className="text-lg font-bold">
          {getPlayerName(match.player1Id)} vs {getPlayerName(match.player2Id)}
        </h4>
        {!isPhase3 && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-400">
                Czas {getPlayerName(match.player1Id)}
              </label>
              <input
                type="number"
                value={times[match.id]?.p1 || ""}
                onChange={(e) =>
                  setTimes({
                    ...times,
                    [match.id]: {
                      ...times[match.id],
                      p1: e.target.value,
                    },
                  })
                }
                placeholder="Wpisz czas"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400">
                Czas {getPlayerName(match.player2Id)}
              </label>
              <input
                type="number"
                value={times[match.id]?.p2 || ""}
                onChange={(e) =>
                  setTimes({
                    ...times,
                    [match.id]: {
                      ...times[match.id],
                      p2: e.target.value,
                    },
                  })
                }
                placeholder="Wpisz czas"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleRecordResult(match.player1Id)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
          >
            {getPlayerName(match.player1Id)} wygrywa
          </button>
          <button
            onClick={() => handleRecordResult(match.player2Id)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
          >
            {getPlayerName(match.player2Id)} wygrywa
          </button>
        </div>
        <button
          onClick={onCancel}
          className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
        >
          Anuluj
        </button>
      </div>
    </div>
  );
}
