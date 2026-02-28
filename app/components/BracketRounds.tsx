"use client";

import { Player, Match } from "../types";

interface BracketRoundsProps {
  matches: Match[];
  players: Player[];
  completedMatches: Match[];
  onMatchClick: (matchId: string) => void;
}

export function BracketRounds({
  matches,
  players,
  completedMatches,
  onMatchClick,
}: BracketRoundsProps) {
  const getPlayerName = (id: number) =>
    players.find((p) => p.id === id)?.name || "?";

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
        className={`p-2 rounded border-2 text-xs cursor-pointer transition-all ${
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
            <p className="font-semibold text-center">
              {getPlayerName(match.player1Id)}
            </p>
            <p className="text-gray-400 text-center">vs</p>
            <p className="font-semibold text-center">
              {getPlayerName(match.player2Id)}
            </p>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="relative pt-0" style={{ paddingLeft: 0 }}>
      {/* Round 1 - 8 matches */}
      <div
        style={{
          position: "absolute",
          left: "0px",
          top: "0px",
          width: "200px",
        }}
      >
        <div className="space-y-2">
          {matches.slice(0, 8).map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              borderColor="border-green-500"
              bgColor="bg-green-900/30"
              textColor="text-green-400"
            />
          ))}
        </div>
      </div>

      {/* Round 2 - 4 matches */}
      <div
        style={{
          position: "absolute",
          left: "400px",
          top: "40px",
          width: "160px",
        }}
      >
        <div className="space-y-12">
          {matches.slice(8, 12).map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              borderColor="border-yellow-500"
              bgColor="bg-yellow-900/30"
              textColor="text-yellow-400"
            />
          ))}
        </div>
      </div>

      {/* Round 3 - 2 matches (Semi-finals) */}
      {completedMatches.length >= 8 && (
        <div
          style={{
            position: "absolute",
            left: "760px",
            top: "130px",
            width: "160px",
          }}
        >
          <div className="space-y-32">
            {matches.slice(12, 14).map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                borderColor="border-orange-500"
                bgColor="bg-orange-900/30"
                textColor="text-orange-400"
              />
            ))}
          </div>
        </div>
      )}

      {/* Finals */}
      {completedMatches.length >= 12 && (
        <div
          style={{
            position: "absolute",
            left: "1120px",
            top: "310px",
            width: "180px",
          }}
        >
          {matches.slice(14, 16).map((match) => {
            const winner = match.winner
              ? match.winner === match.player1Id
                ? getPlayerName(match.player1Id)
                : getPlayerName(match.player2Id)
              : null;
            const isCompleted = match.winner !== undefined;

            return (
              <div
                key={match.id}
                className={`p-3 rounded border-3 text-sm cursor-pointer transition-all ${
                  isCompleted
                    ? "border-red-500 bg-red-900/30"
                    : "border-red-600 bg-gray-700 hover:border-red-400"
                }`}
                onClick={() => onMatchClick(match.id)}
              >
                {isCompleted ? (
                  <>
                    <p className="font-bold text-red-400 text-center">
                      👑 ZWYCIĘZCA 👑
                    </p>
                    <p className="font-bold text-red-300 text-center mt-1">
                      {winner}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-center mb-1">⚡ FINAŁ ⚡</p>
                    <p className="font-semibold text-center">
                      {getPlayerName(match.player1Id)}
                    </p>
                    <p className="text-gray-400 text-center">vs</p>
                    <p className="font-semibold text-center">
                      {getPlayerName(match.player2Id)}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
