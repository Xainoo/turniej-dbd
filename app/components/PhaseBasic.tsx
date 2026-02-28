"use client";

import { Player, Match } from "../types";

interface PhaseBasicProps {
  phase: 1 | 2;
  matches: Match[];
  players: Player[];
  editingMatch: string | null;
  times: Record<
    string,
    { t?: string; winner?: number } & { p1?: string; p2?: string }
  >;
  onEditMatch: (matchId: string | null) => void;
  onRecordResult: (
    matchId: string,
    winnerId: number,
    winnerTime: number,
    loserTime: number,
  ) => void;
  onGenerateNext: () => void;
  setTimes: (
    times: Record<
      string,
      { t?: string; winner?: number } & { p1?: string; p2?: string }
    >,
  ) => void;
}

export function PhaseBasic({
  phase,
  matches,
  players,
  editingMatch,
  times,
  onEditMatch,
  onRecordResult,
  onGenerateNext,
  setTimes,
}: PhaseBasicProps) {
  const getPlayerName = (id: number) =>
    players.find((p) => p.id === id)?.name || "?";

  const completedMatches = matches.filter((m) => m.winner !== undefined);
  const remainingMatches = matches.filter((m) => m.winner === undefined);

  const phaseLabel = phase === 1 ? "Faza 1" : "Faza 2 (Swiss)";

  const handleRecordResult = (
    matchId: string,
    winnerId: number,
    p1Time: number,
    p2Time: number,
  ) => {
    onRecordResult(matchId, winnerId, p1Time, p2Time);
    onEditMatch(null);
  };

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
                  <div>
                    <label className="text-sm text-gray-400">
                      Czas (nieujemny)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={times[match.id]?.t || ""}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^\d]/g, "");
                        setTimes({
                          ...times,
                          [match.id]: { t: val },
                        });
                      }}
                      placeholder="Wpisz czas"
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                  <div className="flex gap-3 mt-2">
                    {[match.player1Id, match.player2Id].map((pid, idx) => {
                      const selected = times[match.id]?.winner === pid;
                      const loser =
                        times[match.id]?.winner &&
                        times[match.id]?.winner !== pid;
                      let btnColor =
                        "bg-yellow-400 hover:bg-yellow-500 text-gray-900";
                      if (selected) btnColor = "bg-green-600 text-white";
                      if (loser) btnColor = "bg-red-600 text-white";
                      return (
                        <button
                          key={pid}
                          type="button"
                          className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-colors ${btnColor}`}
                          onClick={() => {
                            setTimes({
                              ...times,
                              [match.id]: {
                                ...times[match.id],
                                winner: pid,
                              },
                            });
                          }}
                        >
                          {getPlayerName(pid)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-3 mt-2">
                    <button
                      type="button"
                      className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors disabled:opacity-50"
                      disabled={
                        !times[match.id]?.winner ||
                        !times[match.id]?.t ||
                        isNaN(Number(times[match.id]?.t))
                      }
                      onClick={() => {
                        const winnerId = times[match.id]?.winner;
                        const t = Math.max(
                          0,
                          parseInt(times[match.id]?.t || "0") || 0,
                        );
                        if (!winnerId || isNaN(t)) return;
                        const loserId =
                          winnerId === match.player1Id
                            ? match.player2Id
                            : match.player1Id;
                        // Winner gets +t, loser gets -t
                        handleRecordResult(
                          match.id,
                          winnerId,
                          winnerId === match.player1Id ? t : -t,
                          winnerId === match.player2Id ? t : -t,
                        );
                      }}
                    >
                      Zatwierdź wynik
                    </button>
                    <button
                      type="button"
                      className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors"
                      onClick={() => onEditMatch(null)}
                    >
                      Anuluj
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    onEditMatch(match.id);
                    setTimes({
                      ...times,
                      [match.id]: { t: "" },
                    });
                  }}
                  className="w-full px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 rounded-lg font-semibold transition-colors"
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
