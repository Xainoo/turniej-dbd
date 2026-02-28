"use client";

import { Player, Match } from "../types";

interface PlayerSetupProps {
  players: Player[];
  newPlayerName: string;
  matches: Match[];
  onPlayerNameChange: (name: string) => void;
  onAddPlayer: () => void;
  onDeletePlayer: (id: number) => void;
  onGeneratePhase1: () => void;
}

export function PlayerSetup({
  players,
  newPlayerName,
  matches,
  onPlayerNameChange,
  onAddPlayer,
  onDeletePlayer,
  onGeneratePhase1,
}: PlayerSetupProps) {
  return (
    <div className="space-y-6">
      {/* Add Player Section */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newPlayerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && onAddPlayer()}
            placeholder="Wpisz nazwę gracza"
            className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-white placeholder-gray-400"
            maxLength={30}
          />
          <button
            onClick={onAddPlayer}
            disabled={players.length >= 20 || !newPlayerName.trim()}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
          >
            Dodaj Gracza ({players.length}/20)
          </button>
        </div>
      </div>

      {/* Generate Phase 1 Button */}
      {players.length === 20 && matches.length === 0 && (
        <div className="bg-gray-800 rounded-lg p-6 shadow-xl text-center">
          <p className="text-lg mb-4">
            Masz 20 graczy! Wygeneruj 10 losowych meczy, aby rozpocząć turniej.
          </p>
          <button
            onClick={onGeneratePhase1}
            className="px-8 py-4 bg-green-600 hover:bg-green-700 rounded-lg font-semibold text-lg transition-colors"
          >
            Generuj Fazę 1
          </button>
        </div>
      )}

      {/* Player List - Visual Ladder */}
      <div className="space-y-3">
        {players
          .sort((a, b) => {
            if (b.wins !== a.wins) return b.wins - a.wins;
            return b.time - a.time;
          })
          .map((player, index) => {
            let medalColor = "";
            let medalBg = "";
            if (index === 0) {
              medalColor = "bg-yellow-500 text-gray-900";
              medalBg = "bg-yellow-900/20";
            } else if (index === 1) {
              medalColor = "bg-gray-300 text-gray-900";
              medalBg = "bg-gray-700/50";
            } else if (index === 2) {
              medalColor = "bg-orange-500 text-gray-900";
              medalBg = "bg-orange-900/20";
            } else {
              medalColor = "bg-gray-600 text-white";
              medalBg = "bg-gray-700";
            }

            return (
              <div
                key={player.id}
                className={`${medalBg} rounded-lg p-4 border-l-4 ${
                  index === 0
                    ? "border-yellow-500"
                    : index === 1
                      ? "border-gray-300"
                      : index === 2
                        ? "border-orange-500"
                        : "border-gray-600"
                } transition-all hover:shadow-lg`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className={`${medalColor} w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-lg">{player.name}</p>
                      <div className="flex gap-4 text-sm text-gray-400">
                        <span>
                          Rekordu:{" "}
                          <span className="font-semibold text-white">
                            {player.wins}-{player.losses}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold">{player.wins}</p>
                      <p className="text-xs text-gray-400">Wygrane</p>
                    </div>
                    <div
                      className={`text-right px-3 py-2 rounded-lg ${
                        player.time >= 0
                          ? "bg-green-900/30 text-green-400"
                          : "bg-red-900/30 text-red-400"
                      }`}
                    >
                      <p className="text-xl font-bold">
                        {player.time > 0 ? "+" : ""}
                        {player.time}
                      </p>
                      <p className="text-xs">Czas</p>
                    </div>

                    <button
                      onClick={() => onDeletePlayer(player.id)}
                      disabled={matches.length > 0}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
                    >
                      Usuń
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        {players.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            Nie dodano jeszcze graczy. Dodaj 20 graczy, aby rozpocząć!
          </div>
        )}
      </div>
    </div>
  );
}
