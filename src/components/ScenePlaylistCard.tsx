import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  CopyPlus,
  Dices,
  Film,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { EngineSnapshot } from '../types/paperDoll';
import { engine } from '../engine/paperDollEngine';

interface ScenePlaylistCardProps {
  snap: EngineSnapshot;
}

function fmt(s: number) {
  const sec = Math.max(0, Math.floor(s));
  const m = Math.floor(sec / 60);
  const ss = sec % 60;
  return `${m < 10 ? '0' : ''}${m}:${ss < 10 ? '0' : ''}${ss}`;
}

export const ScenePlaylistCard: React.FC<ScenePlaylistCardProps> = ({ snap }) => {
  const busy = snap.recording || snap.exportBusy;
  const totalSec = snap.scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const canAdd =
    !busy &&
    snap.scenes.length < snap.maxScenes &&
    totalSec + 15 <= snap.maxDurationSec;

  const chaptersText = snap.scenes
    .map((sc) => `${fmt(sc.startSec)} ${sc.title} · ${sc.bgName}`)
    .join('\n');

  const copyChapters = async () => {
    try {
      await navigator.clipboard.writeText(chaptersText);
      engine.toast('Capítulos com horários copiados para o YouTube! 📋');
    } catch {
      engine.toast('Não foi possível copiar automaticamente');
    }
  };

  return (
    <section className="card scenePlaylistCard">
      <h2>
        <span>🎞️ Roteiro de Cenas · Vídeo Longo (até 10 min)</span>
        <span className="tape" />
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="text-[12px] font-extrabold text-[#46311f] bg-[#fbe9c8] border border-[#c77f1d]/40 rounded-lg px-2.5 py-1 tabular-nums">
          {snap.scenes.length}/{snap.maxScenes} cenas · Total{' '}
          <span className="text-[#b23840]">{fmt(totalSec)}</span> / 10:00
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={!canAdd}
            onClick={() => engine.addVideoScene({ durationSec: 60 })}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-extrabold bg-[#3e7d5a] text-white border border-[#2e6246] shadow-[0_2px_0_#2e6246] hover:brightness-105 active:translate-y-0.5 disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nova Cena (1 min)
          </button>
          <button
            type="button"
            disabled={!canAdd}
            title="Duplicar a cena selecionada no palco"
            onClick={() => engine.addVideoScene({ duplicate: true, durationSec: 60 })}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-extrabold bg-[#fff8ec] text-[#46311f] border border-[#b98d5e] shadow-[0_2px_0_#b98d5e] hover:bg-white active:translate-y-0.5 disabled:opacity-45 cursor-pointer"
          >
            <CopyPlus className="w-3.5 h-3.5" />
            Duplicar
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="text-[11px] font-extrabold text-[#7a5a44] mr-0.5">
          Criar pacote:
        </span>
        {[3, 5, 10].map((cnt) => (
          <button
            key={cnt}
            type="button"
            disabled={busy}
            onClick={() => engine.generateMultiScenes(cnt, 60)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors cursor-pointer disabled:opacity-45 ${
              snap.scenes.length === cnt && totalSec === cnt * 60
                ? 'bg-[#d9484f] text-white border-[#b23840]'
                : 'bg-[#fdf1de] text-[#46311f] border-[#d9b98f] hover:border-[#b98d5e]'
            }`}
          >
            {cnt} cenas ({cnt} min)
          </button>
        ))}
        {snap.scenes.length > 1 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => engine.shuffleAllScenes()}
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#efe0ef] text-[#46311f] border border-[#a678a8] hover:brightness-95 cursor-pointer disabled:opacity-45"
          >
            <Sparkles className="w-3 h-3 text-[#a678a8]" />
            Sortear todas
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
        {snap.scenes.map((sc, idx) => {
          const isActive = snap.activeCycleIdx === idx;
          const charList =
            snap.stageFormat === 'youtube_16_9'
              ? sc.trioCombos
                  .map((cb) => snap.charNames[cb.char]?.emoji || '👧')
                  .join(' ')
              : `${snap.charNames[sc.combo.char]?.emoji || '👧'} ${
                  snap.charNames[sc.combo.char]?.name || ''
                }`;

          return (
            <div
              key={sc.id}
              onClick={() => {
                if (!busy) engine.selectVideoScene(idx);
              }}
              className={`rounded-xl border-2 p-2.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#fffdf8] border-[#d9484f] shadow-[0_3px_0_rgba(217,72,79,0.22)]'
                  : 'bg-[#fdf1de]/85 border-[#d9b98f] hover:border-[#b98d5e]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums ${
                    isActive
                      ? 'bg-[#d9484f] text-white'
                      : 'bg-[#e9d3ae] text-[#46311f]'
                  }`}
                >
                  <Film className="w-3 h-3" />
                  {idx + 1} · {fmt(sc.startSec)}–{fmt(sc.endSec)}
                </span>

                <input
                  type="text"
                  value={sc.title}
                  disabled={busy}
                  maxLength={36}
                  aria-label={`Nome da cena ${idx + 1}`}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    engine.updateVideoScene(idx, { title: e.target.value })
                  }
                  className="flex-1 min-w-[110px] bg-white/80 border border-[#d9b98f] focus:border-[#b98d5e] rounded-md px-2 py-0.5 text-[12px] font-extrabold text-[#46311f] outline-none"
                />

                <span className="text-[12px]" title="Personagens desta cena">
                  {charList}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  aria-label={`Cenário da cena ${idx + 1}`}
                  value={sc.bgIdx}
                  disabled={busy}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    engine.updateVideoScene(idx, {
                      bgIdx: parseInt(e.target.value, 10),
                    })
                  }
                  className="flex-1 min-w-[130px] bg-[#fff8ec] border border-[#d9b98f] rounded-md px-2 py-1 text-[11px] font-bold text-[#46311f]"
                >
                  {snap.bgNames.map((bgName, bgI) => (
                    <option key={bgName} value={bgI}>
                      🖼️ {bgName}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={`Duração da cena ${idx + 1}`}
                  value={sc.durationSec}
                  disabled={busy}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    engine.updateVideoScene(idx, {
                      durationSec: parseInt(e.target.value, 10) as 15 | 30 | 60,
                    })
                  }
                  className="bg-[#fff8ec] border border-[#d9b98f] rounded-md px-2 py-1 text-[11px] font-extrabold text-[#46311f]"
                >
                  <option value={60}>⏱️ 1 min (60s)</option>
                  <option value={30}>⏱️ 30s</option>
                  <option value={15}>⏱️ 15s</option>
                </select>

                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={busy}
                    title="Sortear novo look/objetos para esta cena"
                    onClick={() => engine.shuffleVideoScene(idx)}
                    className="w-7 h-7 rounded-md bg-[#fff8ec] border border-[#d9b98f] hover:border-[#b98d5e] text-[#46311f] flex items-center justify-center cursor-pointer disabled:opacity-40"
                  >
                    <Dices className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || idx === 0}
                    title="Mover cena para cima"
                    onClick={() => engine.moveVideoScene(idx, -1)}
                    className="w-7 h-7 rounded-md bg-[#fff8ec] border border-[#d9b98f] hover:border-[#b98d5e] text-[#46311f] flex items-center justify-center cursor-pointer disabled:opacity-35"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || idx === snap.scenes.length - 1}
                    title="Mover cena para baixo"
                    onClick={() => engine.moveVideoScene(idx, 1)}
                    className="w-7 h-7 rounded-md bg-[#fff8ec] border border-[#d9b98f] hover:border-[#b98d5e] text-[#46311f] flex items-center justify-center cursor-pointer disabled:opacity-35"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || snap.scenes.length <= 1}
                    title="Remover cena"
                    onClick={() => engine.removeVideoScene(idx)}
                    className="w-7 h-7 rounded-md bg-[#fff8ec] border border-[#d9b98f] hover:bg-[#d9484f] hover:text-white hover:border-[#b23840] text-[#b23840] flex items-center justify-center cursor-pointer disabled:opacity-35"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {snap.scenes.length > 1 && (
        <div className="mt-2.5 pt-2.5 border-t border-dashed border-[#d9b98f] flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#7a5a44]">
            Clique em uma cena acima para editá-la ao vivo no palco (cenário, bonecas e roupas).
          </span>
          <button
            type="button"
            onClick={copyChapters}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-[#fff8ec] border border-[#b98d5e] text-[#46311f] hover:bg-white cursor-pointer"
          >
            <Copy className="w-3 h-3" />
            Capítulos YT
          </button>
        </div>
      )}
    </section>
  );
};
