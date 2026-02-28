"use client";

import { useState, useEffect } from "react";

interface Player {
  id: number;
  name: string;
  wins: number;
  losses: number;
  time: number;
}

interface Match {
  id: string;
  player1Id: number;
  player2Id: number;
  player1Time?: number;
  player2Time?: number;
  winner?: number;
  phase: 1 | 2 | 3;
}

export default function TournamentPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [activeTab, setActiveTab] = useState<
    "setup" | "phase1" | "phase2" | "phase3"
  >("setup");
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentPhase, setCurrentPhase] = useState<1 | 2 | 3>(1);

  // Load players and matches from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("tournament-players");
    const savedMatches = localStorage.getItem("tournament-matches");
    const savedPhase = localStorage.getItem("tournament-phase");

    if (saved) {
      setPlayers(JSON.parse(saved));
    }
    if (savedMatches) {
      setMatches(JSON.parse(savedMatches));
    }
    if (savedPhase) {
      setCurrentPhase(parseInt(savedPhase) as 1 | 2 | 3);
    }
  }, []);

  // Save players to localStorage whenever they change
  useEffect(() => {
    if (players.length > 0) {
      localStorage.setItem("tournament-players", JSON.stringify(players));
    }
  }, [players]);

  // Save matches to localStorage
  useEffect(() => {
    if (matches.length > 0) {
      localStorage.setItem("tournament-matches", JSON.stringify(matches));
    }
  }, [matches]);

  // Save current phase
  useEffect(() => {
    localStorage.setItem("tournament-phase", currentPhase.toString());
  }, [currentPhase]);

  const addPlayer = () => {
    if (newPlayerName.trim() && players.length < 20) {
      const newPlayer: Player = {
        id: Date.now(),
        name: newPlayerName.trim(),
        wins: 0,
        losses: 0,
        time: 0,
      };
      setPlayers([...players, newPlayer]);
      setNewPlayerName("");
    }
  };

  const deletePlayer = (id: number) => {
    setPlayers(players.filter((p) => p.id !== id));
  };

  const generatePhase1Matches = () => {
    if (players.length !== 20) {
      alert("Potrzebujesz dokładnie 20 graczy, aby wygenerować mecze!");
      return;
    }

    const shuffled = [...players].sort(() => Math.random() - 0.5);
    const newMatches: Match[] = [];

    for (let i = 0; i < 10; i++) {
      newMatches.push({
        id: `phase1-${i}`,
        player1Id: shuffled[i * 2].id,
        player2Id: shuffled[i * 2 + 1].id,
        phase: 1,
      });
    }

    setMatches(newMatches);
    setCurrentPhase(1);
    setActiveTab("phase1");
  };

  const recordMatchResult = (
    matchId: string,
    winnerId: number,
    p1Time: number,
    p2Time: number,
  ) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match) return;

    // Update players' records
    const updatedPlayers = players.map((p) => {
      if (p.id === winnerId) {
        return { ...p, wins: p.wins + 1 };
      }
      if (
        p.id ===
        (match.player1Id === winnerId ? match.player2Id : match.player1Id)
      ) {
        return { ...p, losses: p.losses + 1 };
      }
      return p;
    });

    // Update time for both players
    updatedPlayers.forEach((p) => {
      if (p.id === match.player1Id) {
        p.time = (p.time || 0) + p1Time;
      }
      if (p.id === match.player2Id) {
        p.time = (p.time || 0) + p2Time;
      }
    });

    setPlayers(updatedPlayers);

    // Update match
    const updatedMatches = matches.map((m) =>
      m.id === matchId
        ? { ...m, winner: winnerId, player1Time: p1Time, player2Time: p2Time }
        : m,
    );
    setMatches(updatedMatches);
  };

  const generatePhase2Matches = () => {
    // Get players with 1-0 and 0-1 records
    const oneZero = players.filter((p) => p.wins === 1 && p.losses === 0);
    const zeroOne = players.filter((p) => p.wins === 0 && p.losses === 1);

    if (oneZero.length < 2 || zeroOne.length < 2) {
      alert("Nie wystarczająco graczy w wymaganym rekordzE!");
      return;
    }

    const newMatches: Match[] = [];

    // Shuffle 1-0 players randomly
    const shuffledOneZero = [...oneZero].sort(() => Math.random() - 0.5);
    for (let i = 0; i < shuffledOneZero.length - 1; i += 2) {
      newMatches.push({
        id: `phase2-onezero-${i}`,
        player1Id: shuffledOneZero[i].id,
        player2Id: shuffledOneZero[i + 1].id,
        phase: 2,
      });
    }

    // Shuffle 0-1 players randomly
    const shuffledZeroOne = [...zeroOne].sort(() => Math.random() - 0.5);
    for (let i = 0; i < shuffledZeroOne.length - 1; i += 2) {
      newMatches.push({
        id: `phase2-zeroone-${i}`,
        player1Id: shuffledZeroOne[i].id,
        player2Id: shuffledZeroOne[i + 1].id,
        phase: 2,
      });
    }

    setMatches(newMatches);
    setCurrentPhase(2);
    setActiveTab("phase2");
  };

  const generatePhase3Bracket = () => {
    // Get players with 2-0 record
    const twoZero = players.filter((p) => p.wins === 2 && p.losses === 0);

    // Get players with 1-1 record
    const oneOne = players.filter((p) => p.wins === 1 && p.losses === 1);

    // Get players with 0-2 record, sorted by time (highest/least negative)
    const zeroTwo = players.filter((p) => p.wins === 0 && p.losses === 2);
    const bestZeroTwo = zeroTwo.sort((a, b) => b.time - a.time)[0]; // Most negative becomes highest value

    // Qualify: all 2-0, all 1-1, and 1 best 0-2
    const qualifyingPlayers = [
      ...twoZero,
      ...oneOne,
      ...(bestZeroTwo ? [bestZeroTwo] : []),
    ];

    if (qualifyingPlayers.length < 2) {
      alert("Nie wystarczająco graczy do utworzenia drabinki!");
      return;
    }

    const newMatches: Match[] = [];

    // Create bracket matches - pair randomly
    const shuffled = [...qualifyingPlayers].sort(() => Math.random() - 0.5);
    let matchId = 0;

    for (let i = 0; i < shuffled.length - 1; i += 2) {
      newMatches.push({
        id: `phase3-bracket-${matchId}`,
        player1Id: shuffled[i].id,
        player2Id: shuffled[i + 1].id,
        phase: 3,
      });
      matchId++;
    }
    setMatches(newMatches);
    setCurrentPhase(3);
    setActiveTab("phase3");
  };

  const sortedPlayers = [...players].sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.time - a.time;
  });

  return (
    <div className="min-h-screen bg-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-red-500 mb-2">
            se kurwa wymyslil 20 graczy
          </h1>
          <p className="text-gray-400">
            System Zarządzania Turniejem Dead by Daylight
          </p>
        </div>

        {/* Add Player Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 shadow-xl">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addPlayer()}
              placeholder="Wpisz nazwę gracza"
              className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-white placeholder-gray-400"
              maxLength={30}
            />
            <button
              onClick={addPlayer}
              disabled={players.length >= 20 || !newPlayerName.trim()}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
            >
              Dodaj Gracza ({players.length}/20)
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("setup")}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === "setup"
                ? "bg-red-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Ustawienia
          </button>
          <button
            onClick={() => setActiveTab("phase1")}
            disabled={matches.filter((m) => m.phase === 1).length === 0}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === "phase1"
                ? "bg-red-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Faza 1 (10 meczy)
          </button>
          <button
            onClick={() => setActiveTab("phase2")}
            disabled={matches.filter((m) => m.phase === 2).length === 0}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === "phase2"
                ? "bg-red-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Faza 2 (Swiss)
          </button>
          <button
            onClick={() => setActiveTab("phase3")}
            disabled={matches.filter((m) => m.phase === 3).length === 0}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === "phase3"
                ? "bg-red-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Faza 3 (Drabinka)
          </button>
        </div>

        {/* Content */}
        {activeTab === "setup" ? (
          <div className="space-y-6">
            {/* Generate Phase 1 Button */}
            {players.length === 20 && matches.length === 0 && (
              <div className="bg-gray-800 rounded-lg p-6 shadow-xl text-center">
                <p className="text-lg mb-4">
                  Masz 20 graczy! Wygeneruj 10 losowych meczy, aby rozpocząć
                  turniej.
                </p>
                <button
                  onClick={generatePhase1Matches}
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
                            onClick={() => deletePlayer(player.id)}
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
        ) : activeTab === "phase1" ? (
          <MatchesPhase
            phase={1}
            matches={matches.filter((m) => m.phase === 1)}
            players={players}
            onRecordResult={recordMatchResult}
            onGenerateNext={generatePhase2Matches}
          />
        ) : activeTab === "phase2" ? (
          <MatchesPhase
            phase={2}
            matches={matches.filter((m) => m.phase === 2)}
            players={players}
            onRecordResult={recordMatchResult}
            onGenerateNext={generatePhase3Bracket}
          />
        ) : (
          <MatchesPhase
            phase={3}
            matches={matches.filter((m) => m.phase === 3)}
            players={players}
            onRecordResult={recordMatchResult}
            onGenerateNext={() => {}}
          />
        )}

        {/* Clear All Button */}
        {players.length > 0 && (
          <div className="mt-6 text-center space-x-4">
            {matches.length > 0 && (
              <button
                onClick={() => {
                  if (
                    confirm(
                      "Czy na pewno chcesz zresetować turniej? Wszystkie wyniki zostaną utracone.",
                    )
                  ) {
                    setMatches([]);
                    setCurrentPhase(1);
                    setActiveTab("setup");
                    setPlayers(
                      players.map((p) => ({
                        ...p,
                        wins: 0,
                        losses: 0,
                        time: 0,
                      })),
                    );
                    localStorage.removeItem("tournament-matches");
                    localStorage.removeItem("tournament-phase");
                  }
                }}
                className="px-6 py-3 bg-orange-700 hover:bg-orange-600 rounded-lg font-semibold transition-colors"
              >
                Resetuj Turniej
              </button>
            )}
            <button
              onClick={() => {
                if (
                  confirm(
                    "Czy na pewno chcesz usunąć wszystkich graczy? Tej operacji nie można cofnąć.",
                  )
                ) {
                  setPlayers([]);
                  setMatches([]);
                  setCurrentPhase(1);
                  setActiveTab("setup");
                  localStorage.removeItem("tournament-players");
                  localStorage.removeItem("tournament-matches");
                  localStorage.removeItem("tournament-phase");
                }
              }}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-red-400 rounded-lg font-semibold transition-colors"
            >
              Wyczyść Wszystkie Dane
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface MatchesPhaseProp {
  phase: 1 | 2 | 3;
  matches: Match[];
  players: Player[];
  onRecordResult: (
    matchId: string,
    winnerId: number,
    p1Time: number,
    p2Time: number,
  ) => void;
  onGenerateNext: () => void;
}

function MatchesPhase({
  phase,
  matches,
  players,
  onRecordResult,
  onGenerateNext,
}: MatchesPhaseProp) {
  const [editingMatch, setEditingMatch] = useState<string | null>(null);
  const [times, setTimes] = useState<
    Record<string, { p1: string; p2: string }>
  >({});

  const getPlayerName = (id: number) =>
    players.find((p) => p.id === id)?.name || "?";

  const completedMatches = matches.filter((m) => m.winner !== undefined);
  const remainingMatches = matches.filter((m) => m.winner === undefined);

  const phaseLabel =
    phase === 1
      ? "Faza 1"
      : phase === 2
        ? "Faza 2 (Swiss)"
        : "Faza 3 (Drabinka)";

  // For phase 3, show bracket visualization
  if (phase === 3) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-800 rounded-lg p-4 shadow-xl">
          <p className="text-lg font-semibold mb-2">{phaseLabel}</p>
          <p className="text-gray-400">
            Ukończone: {completedMatches.length}/{matches.length}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Kwalifikowali się: zawodnicy 2-0, wszyscy 1-1, oraz najlepszy
            zawodnik 0-2
          </p>
        </div>

        {/* Tournament Bracket - Classic Design */}
        <div className="bg-gray-800 rounded-lg p-8 shadow-xl overflow-x-auto">
          <div className="inline-block" style={{ minWidth: "100%" }}>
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
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                    <path
                      d={`M ${x1 + 40} ${y1} Q ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`}
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                    <line
                      x1={(x1 + x2) / 2}
                      y1={y2}
                      x2={x2 - 40}
                      y2={y2}
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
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
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                    <path
                      d={`M ${x1 + 40} ${y1} Q ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`}
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                    <line
                      x1={(x1 + x2) / 2}
                      y1={y2}
                      x2={x2 - 40}
                      y2={y2}
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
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
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                    <path
                      d={`M ${x1 + 40} ${y1} Q ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`}
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                    <line
                      x1={(x1 + x2) / 2}
                      y1={y2}
                      x2={x2 - 40}
                      y2={y2}
                      className={
                        isCompleted ? "bracket-line-active" : "bracket-line"
                      }
                    />
                  </g>
                );
              })}
            </svg>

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
                  {matches.slice(0, 8).map((match, idx) => {
                    const winner = match.winner
                      ? match.winner === match.player1Id
                        ? getPlayerName(match.player1Id)
                        : getPlayerName(match.player2Id)
                      : null;
                    const isCompleted = match.winner !== undefined;

                    return (
                      <div
                        key={match.id}
                        className={`p-2 rounded border-2 text-xs cursor-pointer transition-all ${
                          isCompleted
                            ? "border-green-500 bg-green-900/30"
                            : "border-gray-600 bg-gray-700 hover:border-red-500"
                        }`}
                        onClick={() => {
                          setEditingMatch(match.id);
                          setTimes({ [match.id]: { p1: "", p2: "" } });
                        }}
                      >
                        {isCompleted ? (
                          <p className="font-semibold text-green-400 text-center">
                            {winner} ✓
                          </p>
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
                  })}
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
                  {matches.slice(8, 12).map((match, idx) => {
                    const winner = match.winner
                      ? match.winner === match.player1Id
                        ? getPlayerName(match.player1Id)
                        : getPlayerName(match.player2Id)
                      : null;
                    const isCompleted = match.winner !== undefined;

                    return (
                      <div
                        key={match.id}
                        className={`p-2 rounded border-2 text-xs cursor-pointer transition-all ${
                          isCompleted
                            ? "border-yellow-500 bg-yellow-900/30"
                            : "border-gray-600 bg-gray-700 hover:border-yellow-500"
                        }`}
                        onClick={() => {
                          setEditingMatch(match.id);
                          setTimes({ [match.id]: { p1: "", p2: "" } });
                        }}
                      >
                        {isCompleted ? (
                          <p className="font-semibold text-yellow-400 text-center">
                            {winner} ✓
                          </p>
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
                  })}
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
                    {matches.slice(12, 14).map((match, idx) => {
                      const winner = match.winner
                        ? match.winner === match.player1Id
                          ? getPlayerName(match.player1Id)
                          : getPlayerName(match.player2Id)
                        : null;
                      const isCompleted = match.winner !== undefined;

                      return (
                        <div
                          key={match.id}
                          className={`p-2 rounded border-2 text-xs cursor-pointer transition-all ${
                            isCompleted
                              ? "border-orange-500 bg-orange-900/30"
                              : "border-gray-600 bg-gray-700 hover:border-orange-500"
                          }`}
                          onClick={() => {
                            setEditingMatch(match.id);
                            setTimes({ [match.id]: { p1: "", p2: "" } });
                          }}
                        >
                          {isCompleted ? (
                            <p className="font-semibold text-orange-400 text-center">
                              {winner} ✓
                            </p>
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
                    })}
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
                        onClick={() => {
                          setEditingMatch(match.id);
                          setTimes({ [match.id]: { p1: "", p2: "" } });
                        }}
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
                            <p className="font-bold text-center mb-1">
                              ⚡ FINAŁ ⚡
                            </p>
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
          </div>
        </div>

        {/* Match Editor Modal */}
        {editingMatch && (
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl border-2 border-red-500">
            {(() => {
              const match = matches.find((m) => m.id === editingMatch);
              if (!match) return null;
              return (
                <div className="space-y-4">
                  <h4 className="text-lg font-bold">
                    {getPlayerName(match.player1Id)} vs{" "}
                    {getPlayerName(match.player2Id)}
                  </h4>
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
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        const p1Time =
                          parseInt(times[match.id]?.p1 || "0") || 0;
                        const p2Time =
                          parseInt(times[match.id]?.p2 || "0") || 0;
                        onRecordResult(
                          match.id,
                          match.player1Id,
                          p1Time,
                          p2Time,
                        );
                        setEditingMatch(null);
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
                    >
                      {getPlayerName(match.player1Id)} wygrywa
                    </button>
                    <button
                      onClick={() => {
                        const p1Time =
                          parseInt(times[match.id]?.p1 || "0") || 0;
                        const p2Time =
                          parseInt(times[match.id]?.p2 || "0") || 0;
                        onRecordResult(
                          match.id,
                          match.player2Id,
                          p1Time,
                          p2Time,
                        );
                        setEditingMatch(null);
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
                    >
                      {getPlayerName(match.player2Id)} wygrywa
                    </button>
                  </div>
                  <button
                    onClick={() => setEditingMatch(null)}
                    className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
                  >
                    Anuluj
                  </button>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    );
  }

  // For phases 1 and 2, use original layout
  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg p-4 shadow-xl">
        <p className="text-lg font-semibold mb-2">{phaseLabel}</p>
        <p className="text-gray-400">
          Zakończone: {completedMatches.length}/{matches.length}
        </p>
      </div>

      {/* Remaining Matches */}
      {remainingMatches.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-red-500">
            Pozostałe mecze ({remainingMatches.length})
          </h3>
          {remainingMatches.map((match) => (
            <div
              key={match.id}
              className="bg-gray-800 rounded-lg p-4 shadow-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1 text-center">
                  <p className="font-semibold">
                    {getPlayerName(match.player1Id)}
                  </p>
                </div>
                <div className="px-4 text-gray-400">vs</div>
                <div className="flex-1 text-center">
                  <p className="font-semibold">
                    {getPlayerName(match.player2Id)}
                  </p>
                </div>
              </div>

              {editingMatch === match.id ? (
                <div className="space-y-3">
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
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        const p1Time =
                          parseInt(times[match.id]?.p1 || "0") || 0;
                        const p2Time =
                          parseInt(times[match.id]?.p2 || "0") || 0;
                        onRecordResult(
                          match.id,
                          match.player1Id,
                          p1Time,
                          p2Time,
                        );
                        setEditingMatch(null);
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
                    >
                      {getPlayerName(match.player1Id)} wygrywa
                    </button>
                    <button
                      onClick={() => {
                        const p1Time =
                          parseInt(times[match.id]?.p1 || "0") || 0;
                        const p2Time =
                          parseInt(times[match.id]?.p2 || "0") || 0;
                        onRecordResult(
                          match.id,
                          match.player2Id,
                          p1Time,
                          p2Time,
                        );
                        setEditingMatch(null);
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
                    >
                      {getPlayerName(match.player2Id)} wygrywa
                    </button>
                  </div>
                  <button
                    onClick={() => setEditingMatch(null)}
                    className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
                  >
                    Anuluj
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setEditingMatch(match.id);
                    setTimes({ [match.id]: { p1: "", p2: "" } });
                  }}
                  className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                >
                  Zarejestruj wynik
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Completed Matches */}
      {completedMatches.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-green-500">
            Zakończone mecze ({completedMatches.length})
          </h3>
          {completedMatches.map((match) => {
            const winner =
              match.winner === match.player1Id
                ? getPlayerName(match.player1Id)
                : getPlayerName(match.player2Id);
            const loser =
              match.winner === match.player1Id
                ? getPlayerName(match.player2Id)
                : getPlayerName(match.player1Id);
            return (
              <div key={match.id} className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-green-400">{winner}</p>
                  </div>
                  <div className="px-4 text-center">
                    <p className="text-sm text-gray-400">vs</p>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="font-semibold text-red-400">{loser}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400 text-center mt-2">
                  Czasy: {match.player1Time} / {match.player2Time}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate Next Phase Button */}
      {phase === 1 && completedMatches.length === 10 && (
        <div className="bg-gray-800 rounded-lg p-6 shadow-xl text-center">
          <p className="text-lg mb-4">
            Wszystkie mecze Fazy 1 zakończone! Przejdź do Fazy 2.
          </p>
          <button
            onClick={onGenerateNext}
            className="px-8 py-4 bg-green-600 hover:bg-green-700 rounded-lg font-semibold text-lg transition-colors"
          >
            Generuj Fazę 2 (Swiss)
          </button>
        </div>
      )}

      {phase === 2 &&
        completedMatches.length === matches.length &&
        matches.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl text-center">
            <p className="text-lg mb-4">
              Wszystkie mecze Fazy 2 zakończone! Przejdź do Fazy 3 (Drabinka).
            </p>
            <button
              onClick={onGenerateNext}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 rounded-lg font-semibold text-lg transition-colors"
            >
              Generuj Fazę 3 (Drabinka)
            </button>
          </div>
        )}
    </div>
  );
}
