"use client";

import { useState, useEffect } from "react";
import { Player, Match } from "./types";
import { PlayerSetup } from "./components/PlayerSetup";
import { PhaseBasic } from "./components/PhaseBasic";
import { Phase3Bracket } from "./components/Phase3Bracket";

export default function TournamentPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [activeTab, setActiveTab] = useState<
    "setup" | "phase1" | "phase2" | "phase3"
  >("setup");
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentPhase, setCurrentPhase] = useState<1 | 2 | 3>(1);
  const [editingMatch, setEditingMatch] = useState<string | null>(null);
  const [times, setTimes] = useState<
    Record<
      string,
      { t?: string; winner?: number } & { p1?: string; p2?: string }
    >
  >({});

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

  const generatePhase2Matches = () => {
    // Only losers from phase 1 play in phase 2
    // Find all players who lost in phase 1 (losses === 1, wins === 0)
    const phase1Losers = players.filter((p) => p.wins === 0 && p.losses === 1);
    // Shuffle the losers
    const shuffled = [...phase1Losers].sort(() => Math.random() - 0.5);
    const newMatches: Match[] = [];
    for (let i = 0; i < 5; i++) {
      newMatches.push({
        id: `phase2-${i}`,
        player1Id: shuffled[i * 2]?.id ?? 0,
        player2Id: shuffled[i * 2 + 1]?.id ?? 0,
        phase: 2,
      });
    }
    setMatches(newMatches);
    setCurrentPhase(2);
    setActiveTab("phase2");
  };

  const recordMatchResult = (
    matchId: string,
    winnerId: number,
    winnerTime: number,
    loserTime: number,
  ) => {
    // For phase 1, winnerTime is always positive, loserTime is always negative or zero
    const updatedMatches = matches.map((m) => {
      if (m.id === matchId) {
        // Store both times for display
        const isP1Winner = winnerId === m.player1Id;
        return {
          ...m,
          winner: winnerId,
          player1Time: isP1Winner ? winnerTime : loserTime,
          player2Time: isP1Winner ? loserTime : winnerTime,
        };
      }
      return m;
    });

    const thisMatch = updatedMatches.find((m) => m.id === matchId);
    const loserId = thisMatch
      ? thisMatch.player1Id === winnerId
        ? thisMatch.player2Id
        : thisMatch.player1Id
      : null;

    const updatedPlayers = players.map((p) => {
      if (p.id === winnerId) {
        return { ...p, wins: p.wins + 1, time: p.time + winnerTime };
      }
      if (p.id === loserId) {
        return { ...p, losses: p.losses + 1, time: p.time + loserTime };
      }
      return p;
    });

    // For phase 3 matches we should propagate winners to next round slots
    // Find index among phase3 matches only (so offsets from other phases don't break mapping)
    const phase3Matches = updatedMatches.filter((m) => m.phase === 3);
    const idxInPhase3 = phase3Matches.findIndex((m) => m.id === matchId);
    if (idxInPhase3 !== -1) {
      const nextIdxInPhase3 =
        idxInPhase3 < 8
          ? 8 + Math.floor(idxInPhase3 / 2)
          : idxInPhase3 >= 8 && idxInPhase3 < 12
            ? 12 + Math.floor((idxInPhase3 - 8) / 2)
            : idxInPhase3 >= 12 && idxInPhase3 < 14
              ? 14
              : -1;

      if (nextIdxInPhase3 !== -1 && phase3Matches[nextIdxInPhase3]) {
        const targetMatchId = phase3Matches[nextIdxInPhase3].id;
        // update in the full updatedMatches array
        const globalIndex = updatedMatches.findIndex(
          (m) => m.id === targetMatchId,
        );
        if (globalIndex !== -1) {
          const nextMatch = { ...updatedMatches[globalIndex] };
          if (!nextMatch.player1Id || nextMatch.player1Id === 0) {
            nextMatch.player1Id = winnerId;
          } else if (!nextMatch.player2Id || nextMatch.player2Id === 0) {
            nextMatch.player2Id = winnerId;
          }
          updatedMatches[globalIndex] = nextMatch;
        }
      }
    }

    setMatches(updatedMatches);
    setPlayers(updatedPlayers);
  };

  const generatePhase3Bracket = () => {
    // Get all phase 1 winners
    const phase1MatchIds = matches
      .filter((m) => m.phase === 1)
      .map((m) => m.id);
    const phase1Winners = matches
      .filter((m) => m.phase === 1 && m.winner)
      .map((m) => m.winner);
    // Get all phase 2 winners
    const phase2Winners = matches
      .filter((m) => m.phase === 2 && m.winner)
      .map((m) => m.winner);

    // Unique winner IDs
    const winnerIds = Array.from(new Set([...phase1Winners, ...phase2Winners]));
    const winnerPlayers = players.filter((p) => winnerIds.includes(p.id));

    // Find phase 2 losers (those who played in phase 2 but did not win)
    const phase2LoserIds = matches
      .filter((m) => m.phase === 2)
      .map((m) =>
        [m.player1Id, m.player2Id].filter((id) => id !== 0 && id !== m.winner),
      )
      .flat();
    // Get the 5 phase 2 losers
    const phase2Losers = players.filter((p) => phase2LoserIds.includes(p.id));
    // Pick the one with the highest time
    const bestPhase2Loser = [...phase2Losers].sort(
      (a, b) => b.time - a.time,
    )[0];

    // Build the 16 qualifiers
    let qualifiers: Player[] = [...winnerPlayers];
    if (bestPhase2Loser && qualifiers.length < 16) {
      qualifiers.push(bestPhase2Loser);
    }
    // If for any reason we have less than 16, fill with best remaining by time
    if (qualifiers.length < 16) {
      const remaining = players.filter(
        (p) => !qualifiers.some((q) => q.id === p.id),
      );
      remaining.sort((a, b) => b.time - a.time);
      for (const r of remaining) {
        if (qualifiers.length >= 16) break;
        qualifiers.push(r);
      }
    }

    // Take exactly 16 and shuffle
    const shuffled = qualifiers.slice(0, 16).sort(() => Math.random() - 0.5);

    const newMatches: Match[] = [];
    let idCounter = 0;

    // Round 1: 8 matches (16 players)
    for (let i = 0; i < 16; i += 2) {
      newMatches.push({
        id: `phase3-${idCounter}`,
        player1Id: shuffled[i].id,
        player2Id: shuffled[i + 1].id,
        phase: 3,
      });
      idCounter++;
    }

    // Round 2: 4 empty matches (slots will be filled as winners are recorded)
    for (let i = 0; i < 4; i++) {
      newMatches.push({
        id: `phase3-${idCounter}`,
        player1Id: 0,
        player2Id: 0,
        phase: 3,
      });
      idCounter++;
    }

    // Round 3: 2 empty matches
    for (let i = 0; i < 2; i++) {
      newMatches.push({
        id: `phase3-${idCounter}`,
        player1Id: 0,
        player2Id: 0,
        phase: 3,
      });
      idCounter++;
    }

    // Final: 1 empty match
    newMatches.push({
      id: `phase3-${idCounter}`,
      player1Id: 0,
      player2Id: 0,
      phase: 3,
    });

    // Replace any existing phase 3 matches
    const otherMatches = matches.filter((m) => m.phase !== 3);
    setMatches([...otherMatches, ...newMatches]);
    setCurrentPhase(3);
    setActiveTab("phase3");
  };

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

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveTab("setup")}
            className={`flex-1 min-w-[150px] py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === "setup"
                ? "bg-red-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            Gracze
          </button>
          <button
            onClick={() => setActiveTab("phase1")}
            disabled={matches.filter((m) => m.phase === 1).length === 0}
            className={`flex-1 min-w-[150px] py-3 px-4 rounded-lg font-semibold transition-colors ${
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
            className={`flex-1 min-w-[150px] py-3 px-4 rounded-lg font-semibold transition-colors ${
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
            className={`flex-1 min-w-[150px] py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === "phase3"
                ? "bg-red-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Faza 3 (Drabinka)
          </button>
        </div>

        {/* Add Player Section & Player Setup */}
        {activeTab === "setup" && (
          <PlayerSetup
            players={players}
            newPlayerName={newPlayerName}
            matches={matches}
            onPlayerNameChange={setNewPlayerName}
            onAddPlayer={addPlayer}
            onDeletePlayer={deletePlayer}
            onGeneratePhase1={generatePhase1Matches}
          />
        )}

        {/* Content */}
        {activeTab === "phase1" && (
          <PhaseBasic
            phase={1}
            matches={matches.filter((m) => m.phase === 1)}
            players={players}
            editingMatch={editingMatch}
            times={times}
            onEditMatch={setEditingMatch}
            onRecordResult={recordMatchResult}
            onGenerateNext={generatePhase2Matches}
            setTimes={setTimes}
          />
        )}

        {activeTab === "phase2" && (
          <PhaseBasic
            phase={2}
            matches={matches.filter((m) => m.phase === 2)}
            players={players}
            editingMatch={editingMatch}
            times={times}
            onEditMatch={setEditingMatch}
            onRecordResult={recordMatchResult}
            onGenerateNext={generatePhase3Bracket}
            setTimes={setTimes}
          />
        )}

        {activeTab === "phase3" && (
          <Phase3Bracket
            matches={matches.filter((m) => m.phase === 3)}
            players={players}
            onRecordResult={recordMatchResult}
          />
        )}

        {/* Export/Import/Clear Buttons */}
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
            <button
              onClick={() => {
                // Export tournament data as JSON
                const data = {
                  players,
                  matches,
                  currentPhase,
                };
                const blob = new Blob([JSON.stringify(data, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `turniej-dbd-${new Date().toISOString().slice(0, 10)}.json`;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }, 0);
              }}
              className="px-6 py-3 bg-blue-700 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
            >
              Eksportuj JSON
            </button>
            <label className="px-6 py-3 bg-green-700 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors cursor-pointer inline-block">
              Importuj JSON
              <input
                type="file"
                accept="application/json"
                style={{ display: "none" }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const text = await file.text();
                    const data = JSON.parse(text);
                    if (
                      !Array.isArray(data.players) ||
                      !Array.isArray(data.matches) ||
                      !data.currentPhase
                    ) {
                      alert("Nieprawidłowy plik JSON.");
                      return;
                    }
                    if (
                      confirm(
                        "Zaimportować dane turnieju? Spowoduje to nadpisanie obecnych danych!",
                      )
                    ) {
                      setPlayers(data.players);
                      setMatches(data.matches);
                      setCurrentPhase(data.currentPhase);
                      setActiveTab("setup");
                    }
                  } catch (err) {
                    alert("Błąd podczas importu pliku JSON.");
                  }
                  // Reset file input so same file can be re-imported if needed
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
