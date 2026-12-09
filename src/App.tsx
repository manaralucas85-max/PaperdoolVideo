import React, { useEffect, useState } from 'react';
import { engine, type ExportModalState } from './engine/paperDollEngine';
import type { EngineSnapshot, GarmentBlueprint, GarmentCategory } from './types/paperDoll';
import { StagePanel } from './components/StagePanel';
import { AiAtelierCard } from './components/AiAtelierCard';
import { WardrobeCard } from './components/WardrobeCard';
import { YouTubeStudioCard } from './components/YouTubeStudioCard';
import { ScenePlaylistCard } from './components/ScenePlaylistCard';
import {
  CharacterCard,
  ExportCard,
  ExportModal,
  FxCard,
  QuickActionsCard,
  SceneCard,
} from './components/SideControls';

function fmt(s: number) {
  const sec = Math.max(0, Math.floor(s));
  const m = Math.floor(sec / 60);
  const ss = sec % 60;
  return `${m < 10 ? '0' : ''}${m}:${ss < 10 ? '0' : ''}${ss}`;
}

export default function App() {
  const [snap, setSnap] = useState<EngineSnapshot>(() => engine.getSnapshot());
  const [wardrobeVersion, setWardrobeVersion] = useState(0);
  const [activeCat, setActiveCat] = useState<'hair' | GarmentCategory>('top');
  const [editingPiece, setEditingPiece] = useState<GarmentBlueprint | null>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [hud, setHud] = useState({
    t: 0,
    duration: 60,
    bgName: 'Quarto de inverno',
    fmtLabel: 'MP4 · 1920×1080',
    hiddenWarn: false,
  });
  const [modal, setModal] = useState<ExportModalState>({
    open: false,
    phase: 'converting',
    progress: 0,
    elapsedSec: 0,
    message: '',
  });

  useEffect(() => {
    const u1 = engine.subscribe(setSnap);
    const u2 = engine.onWardrobeChange(() => setWardrobeVersion((v) => v + 1));
    const u3 = engine.onToast((text) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, 2600);
    });
    const u4 = engine.onHud(setHud);
    const u5 = engine.onModal(setModal);

    const onFirstPointer = () => {
      engine.ensureSound();
      document.removeEventListener('pointerdown', onFirstPointer);
    };
    document.addEventListener('pointerdown', onFirstPointer);

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase() || '';
      if (tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'button') return;
      const cur = engine.getSnapshot();
      if (cur.recording || cur.exportBusy) return;
      if (e.code === 'Space') {
        e.preventDefault();
        engine.ensureSound();
        if (!cur.playing && cur.t >= cur.duration - 0.01) engine.seek(0);
        engine.setPlaying(!cur.playing);
      } else if (e.code === 'ArrowRight') engine.stepNext();
      else if (e.code === 'ArrowLeft') engine.stepPrev();
      else if (e.code === 'KeyR') engine.restart();
      else if (e.code === 'KeyD') engine.randomOutfit();
      else if (e.code === 'KeyC') engine.setChar((cur.combo.char + 1) % cur.counts.chars);
      else if (e.code === 'KeyX') engine.surpriseAll();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      document.removeEventListener('pointerdown', onFirstPointer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('recording', snap.recording);
    document.body.classList.toggle(
      'ytRecording',
      snap.recording && snap.stageFormat === 'youtube_16_9'
    );
  }, [snap.recording, snap.stageFormat]);

  const isYt = snap.stageFormat === 'youtube_16_9';

  return (
    <>
      <div className="aurora a1" />
      <div className="aurora a2" />
      <div className="snowL s1" />
      <div className="snowL s2" />

      <header className="topbar">
        <div className="logo">
          <span className="scis">✂️</span>
          <span>
            Paper Doll · Ateliê IA
            <small>
              {isYt
                ? '3 bonecas, sorteio de 3 objetos, thumbnail & SEO YouTube 16:9'
                : 'recortes, roupas sob medida com IA & vídeo 9:16'}
            </small>
          </span>
        </div>
        <span className="resBadge">
          {isYt ? '1920 × 1080 · 16:9 · YouTube' : '1080 × 1920 · 9:16 · Shorts'}
        </span>
        <div className="spacer" />
        <button
          type="button"
          className={`soundBtn ${snap.soundEnabled ? '' : 'off'}`}
          title="Liga / desliga todo o som"
          onClick={() => engine.setSoundEnabled(!snap.soundEnabled)}
        >
          {snap.soundEnabled ? '🔔' : '🔕'}{' '}
          <span>{snap.soundEnabled ? 'Som ligado' : 'Som desligado'}</span>
        </button>
        <label
          className="switchWrap"
          title="No modo automático o espetáculo toca sem parar"
        >
          <input
            type="checkbox"
            checked={snap.auto}
            onChange={(e) => engine.setAuto(e.target.checked)}
          />
          <span className="switch" />
          Modo automático
        </label>
      </header>

      <main className={`app ${isYt ? 'ytMode' : ''}`}>
        <StagePanel snap={snap} />

        <aside className="panelCol">
          <ScenePlaylistCard snap={snap} />
          <YouTubeStudioCard snap={snap} wardrobeVersion={wardrobeVersion} />

          <AiAtelierCard
            editingPiece={editingPiece}
            onClearEditing={() => setEditingPiece(null)}
            onCreatedCategory={(cat) => setActiveCat(cat)}
            disabled={snap.recording || snap.exportBusy}
          />

          <WardrobeCard
            activeCat={activeCat}
            onSelectCat={setActiveCat}
            combo={snap.combo}
            wardrobeVersion={wardrobeVersion}
            onEditBlueprint={(bp) => {
              setEditingPiece(bp);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={snap.recording || snap.exportBusy}
          />

          <CharacterCard snap={snap} wardrobeVersion={wardrobeVersion} />
          <SceneCard snap={snap} wardrobeVersion={wardrobeVersion} />
          <QuickActionsCard snap={snap} />
          <FxCard />
          <ExportCard snap={snap} />
        </aside>
      </main>

      {snap.recording && (
        <div className="recHud">
          <span className="lamp">
            <i />
            GRAVANDO
          </span>
          <span className="rTime">
            {fmt(hud.t)} / {fmt(hud.duration)}
          </span>
          <span className="rFmt">{hud.fmtLabel}</span>
          <span className="rFmt">🖼️ {hud.bgName}</span>
          <div className="recBar">
            <i style={{ width: `${Math.round((hud.t / Math.max(1, hud.duration)) * 100)}%` }} />
          </div>
          <button
            type="button"
            className="recCancel"
            onClick={() => engine.cancelExport()}
          >
            ✕ Cancelar
          </button>
          {hud.hiddenWarn && (
            <span className="recWarn">
              ⚠️ Aba em segundo plano — volte para esta aba para manter a captura fluida!
            </span>
          )}
        </div>
      )}

      <ExportModal
        modal={modal}
        stageFormat={snap.stageFormat}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
      />

      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
