import React, { useEffect, useRef, useState } from 'react';
import type { EngineSnapshot } from '../types/paperDoll';
import { engine } from '../engine/paperDollEngine';

interface StagePanelProps {
  snap: EngineSnapshot;
}

function fmt(s: number) {
  const sec = Math.max(0, Math.floor(s));
  const m = Math.floor(sec / 60);
  const ss = sec % 60;
  return `${m < 10 ? '0' : ''}${m}:${ss < 10 ? '0' : ''}${ss}`;
}

const DOLL_DOTS = ['#d9484f', '#3e7d5a', '#4d8ab3'];

export const StagePanel: React.FC<StagePanelProps> = ({ snap }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [scrubVal, setScrubVal] = useState(0);
  const busy = snap.recording || snap.exportBusy;
  const isYt = snap.stageFormat === 'youtube_16_9';

  useEffect(() => {
    if (canvasRef.current) {
      engine.init(canvasRef.current);
    }
    return () => {
      engine.destroy();
    };
  }, []);

  useEffect(() => {
    const onUp = () => setScrubbing(false);
    window.addEventListener('pointerup', onUp);
    return () => window.removeEventListener('pointerup', onUp);
  }, []);

  const currentRound = isYt
    ? snap.trioRounds[Math.min(Math.max(0, snap.sceneIdx - 1), snap.trioRounds.length - 1)] || snap.trioRounds[0]
    : null;

  return (
    <section className="stageCol">
      <div className="fmtSwitchBar">
        <button
          type="button"
          className={`fmtPill ${isYt ? 'on' : ''}`}
          disabled={busy}
          onClick={() => engine.setStageFormat('youtube_16_9')}
        >
          📺 YouTube Trio 16:9 (1920×1080)
        </button>
        <button
          type="button"
          className={`fmtPill ${!isYt ? 'on' : ''}`}
          disabled={busy}
          onClick={() => engine.setStageFormat('shorts_9_16')}
        >
          📱 Shorts 9:16 (1080×1920)
        </button>
      </div>

      <div className="stageCard">
        <span className="washi w1" />
        <span className="washi w2" />
        <span className="washi w3" />
        <span className="washi w4" />
        <canvas
          ref={canvasRef}
          id="stage"
          width={snap.stageWidth}
          height={snap.stageHeight}
          aria-label="Palco da boneca de papel"
          onPointerDown={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const normX = (e.clientX - r.left) / Math.max(1, r.width);
            engine.handleStageClick(normX);
          }}
        />
        <div className="recDot">
          <i />
          REC
        </div>
      </div>

      <div className="transport">
        <button
          type="button"
          className="tBtn"
          title="Anterior (←)"
          onClick={() => engine.stepPrev()}
        >
          <svg viewBox="0 0 24 24">
            <path d="M6 5h2.6v14H6zM20 5v14L9.5 12z" />
          </svg>
        </button>

        <button
          type="button"
          className="tBtn"
          title="Reiniciar (R)"
          onClick={() => engine.restart()}
        >
          <svg viewBox="0 0 24 24">
            <path d="M12 5V1.8L6.8 6 12 10.2V7a5.5 5.5 0 1 1-5.5 5.5H4A8 8 0 1 0 12 5z" />
          </svg>
        </button>

        <button
          type="button"
          className="tBtn main"
          title={snap.playing ? 'Pause (espaço)' : 'Play (espaço)'}
          onClick={() => {
            engine.ensureSound();
            if (!snap.playing && snap.t >= snap.duration - 0.01) engine.seek(0);
            engine.setPlaying(!snap.playing);
          }}
        >
          <svg viewBox="0 0 24 24">
            {snap.playing ? (
              <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />
            ) : (
              <path d="M7 4.5v15l13-7.5z" />
            )}
          </svg>
        </button>

        <button
          type="button"
          className="tBtn"
          title="Próxima etapa (→)"
          onClick={() => engine.stepNext()}
        >
          <svg viewBox="0 0 24 24">
            <path d="M15.4 5H18v14h-2.6zM4 5v14l10.5-7z" />
          </svg>
        </button>

        <span className="timeTxt tabular-nums">
          {fmt(snap.t)} / {fmt(snap.duration)}
        </span>
      </div>

      <input
        type="range"
        className="scrub"
        min={0}
        max={snap.duration}
        step={0.05}
        value={scrubbing ? scrubVal : snap.t}
        aria-label="Linha do tempo"
        onPointerDown={() => {
          setScrubVal(snap.t);
          setScrubbing(true);
        }}
        onChange={(e) => {
          const val = parseFloat(e.target.value);
          setScrubVal(val);
          if (!snap.recording) engine.seek(val);
        }}
      />

      <div className="chips">
        {snap.sceneLabels.map((sc, i) => (
          <button
            key={sc.n}
            type="button"
            className={`chip ${snap.sceneIdx === i ? 'on' : ''}`}
            onClick={() => engine.jumpToScene(i)}
          >
            {sc.e} {sc.n}
          </button>
        ))}
      </div>

      <div className="sceneStrip">
        <span className="sceneStripLabel">
          🎞️ Cenas ({snap.scenes.length}/{snap.maxScenes}):
        </span>
        <div className="sceneStripBtns">
          {snap.scenes.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              disabled={busy}
              title={`${sc.title} · ${sc.bgName} (${fmt(sc.startSec)}–${fmt(sc.endSec)})`}
              className={`scenePill ${snap.activeCycleIdx === idx ? 'on' : ''}`}
              onClick={() => engine.selectVideoScene(idx)}
            >
              <b>{idx + 1}</b> {sc.durationSec === 60 ? '1m' : `${sc.durationSec}s`}
            </button>
          ))}
          {snap.scenes.length < snap.maxScenes && snap.duration + 15 <= snap.maxDurationSec && (
            <button
              type="button"
              disabled={busy}
              className="scenePill add"
              title="Adicionar nova cena de 1 minuto (até 10 minutos)"
              onClick={() => engine.addVideoScene({ durationSec: 60 })}
            >
              + 1 min
            </button>
          )}
        </div>
      </div>

      {isYt && (
        <div className="trioBar">
          <div className="trioSlots">
            {[0, 1, 2].map((slotIdx) => {
              const ch = snap.charNames[snap.trioChars[slotIdx]] || snap.charNames[0];
              const active = snap.activeTrioSlot === slotIdx;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  disabled={busy}
                  className={`trioSlotBtn ${active ? 'sel' : ''}`}
                  onClick={() => engine.setActiveTrioSlot(slotIdx)}
                >
                  <span className="tDot" style={{ background: DOLL_DOTS[slotIdx] }} />
                  <span>
                    B{slotIdx + 1}: {ch?.emoji} {ch?.name}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              disabled={busy}
              className="trioShuffleBtn"
              onClick={() => engine.shuffleTrio()}
            >
              🎲 Sortear 3 Objetos
            </button>
          </div>
          {currentRound && (
            <div className="trioRoundPill">
              🎁 <b>{currentRound.slotLabel}:</b> {currentRound.optionNames.join(' · ')} → sorteados 1 para cada boneca!
            </div>
          )}
        </div>
      )}

      <p className="hint">
        {isYt ? (
          <>
            📺 <b>Modo YouTube Trio (1920×1080):</b> clique em qualquer <b>boneca no palco</b> para selecioná-la no guarda-roupa, ou clique em <b>Sortear 3 Objetos</b> para uma nova rodada aleatória!
          </>
        ) : (
          <>
            🎭 Escolha <b>personagens</b>, crie peças únicas no <b>Ateliê IA</b> e viaje por <b>6 cenários</b> · o cenário escolhido é o que <b>sai no vídeo</b> · toque na boneca para fazer <b>coceguinhas</b>.
          </>
        )}
      </p>
    </section>
  );
};
