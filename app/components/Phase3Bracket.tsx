"use client";

import { useState } from "react";
import { Player, Match } from "../types";
import { MatchEditor } from "./MatchEditor";

interface Phase3BracketProps {
  matches: Match[];
  players: Player[];
  onRecordResult: (
    matchId: string,
    winnerId: number,
    p1Time: number,
    p2Time: number,
  ) => void;
}

export function Phase3Bracket({
  matches,
  players,
  onRecordResult,
}: Phase3BracketProps) {
  const [editingMatch, setEditingMatch] = useState<string | null>(null);
  const [times, setTimes] = useState<
    Record<string, { p1: string; p2: string }>
  >({});

  const completedMatches = matches.filter((m) => m.winner !== undefined);

  const handleRecordResult = (
    matchId: string,
    winnerId: number,
    p1Time: number,
    p2Time: number,
  ) => {
    onRecordResult(matchId, winnerId, p1Time, p2Time);
    setEditingMatch(null);
  };

  const editingMatchData = matches.find((m) => m.id === editingMatch);

  const getPlayerName = (id: number) =>
    players.find((p) => p.id === id)?.name || "?";

  const onMatchClick = (matchId: string) => {
    setEditingMatch(matchId);
    setTimes({ [matchId]: { p1: "", p2: "" } });
  };

  const MatchCard = ({
    match,
    borderColor,
    bgColor,
    textColor,
  }: {
    match: Match;
    borderColor: string;
    bgColor: string;
    textColor: string;
  }) => {
    const winner = match.winner
      ? match.winner === match.player1Id
        ? getPlayerName(match.player1Id)
        : getPlayerName(match.player2Id)
      : null;
    const isCompleted = match.winner !== undefined;

    return (
      <div
        className={`p-2 rounded border-2 text-xs cursor-pointer transition-all w-40 ${
          isCompleted
            ? borderColor + " " + bgColor
            : "border-gray-600 bg-gray-700 hover:border-red-500"
        }`}
        onClick={() => onMatchClick(match.id)}
      >
        {isCompleted ? (
          <p className={`font-semibold text-center ${textColor}`}>{winner} ✓</p>
        ) : (
          <>
            <p className="font-semibold text-center text-xs">
              {getPlayerName(match.player1Id)}
            </p>
            <p className="text-gray-400 text-center text-xs">vs</p>
            <p className="font-semibold text-center text-xs">
              {getPlayerName(match.player2Id)}
            </p>
          </>
        )}
      </div>
    );
  };

  const matchHeight = 60;
  const gapSize = 20;
  const colWidth = 220;
  // Restore the 4-match round for a true ladder: 8, 4, 2, 1
  const rounds = [8, 4, 2, 1];

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-4 shadow-xl">
        <p className="text-lg font-semibold mb-2">Faza 3 (Drabinka)</p>
        <p className="text-gray-400">
          Ukończone: {completedMatches.length}/{matches.length}
        </p>
      </div>
      <div
        className="bg-gray-800 rounded-lg p-8 shadow-xl relative"
        style={{ height: 750, overflow: "hidden" }}
      >
        {/* Bracket grid */}
        <div style={{ position: "relative", zIndex: 2, width: colWidth * 3 }}>
          {/* Rounds */}
          {rounds.map((matchesInRound, roundIdx) => (
            <div
              key={`round-${roundIdx}`}
              style={{
                position: "absolute",
                left: colWidth * roundIdx,
                top: 0,
                width: colWidth,
                height: 900,
              }}
            >
              {[...Array(matchesInRound)].map((_, i) => {
                const matchIdx =
                  rounds.slice(0, roundIdx).reduce((a, b) => a + b, 0) + i;
                const match = matches[matchIdx];
                if (!match) return null;
                let y;
                if (roundIdx === 0) {
                  // 8 matches, evenly spaced
                  y = 40 + i * (matchHeight + gapSize);
                } else if (roundIdx === 1) {
                  // 4 matches, each centered between two matches from previous round
                  y = 40 + (i * 2 + 0.5) * (matchHeight + gapSize);
                } else if (roundIdx === 2) {
                  // 2 matches, each centered between two matches from previous round
                  y = 40 + (i * 4 + 1.5) * (matchHeight + gapSize);
                } else if (roundIdx === 3) {
                  // Final, center to align with all previous
                  y = 40 + 3.5 * (matchHeight + gapSize);
                }
                let borderColor = "border-gray-600",
                  bgColor = "bg-gray-700",
                  textColor = "text-white";
                if (roundIdx === 0) {
                  borderColor = "border-green-500";
                  bgColor = "bg-green-900/30";
                  textColor = "text-green-400";
                }
                if (roundIdx === 1) {
                  borderColor = "border-yellow-500";
                  bgColor = "bg-yellow-900/30";
                  textColor = "text-yellow-400";
                }
                if (roundIdx === 2) {
                  borderColor = "border-blue-500";
                  bgColor = "bg-blue-900/30";
                  textColor = "text-blue-400";
                }
                if (roundIdx === 3) {
                  borderColor = "border-red-500";
                  bgColor = "bg-red-900/30";
                  textColor = "text-red-400";
                }
                return (
                  <div
                    key={match.id}
                    style={{
                      position: "absolute",
                      top: y,
                      left: 0,
                      width: 180,
                    }}
                  >
                    <MatchCard
                      match={match}
                      borderColor={borderColor}
                      bgColor={bgColor}
                      textColor={textColor}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {/* Match Editor Modal */}
      {editingMatch && editingMatchData && (
        <MatchEditor
          match={editingMatchData}
          players={players}
          times={times}
          onRecordResult={handleRecordResult}
          onCancel={() => setEditingMatch(null)}
          setTimes={setTimes}
        />
      )}
    </div>
  );
}
