import React, { useEffect, useRef, useState } from 'react';
import { DOLL_POSES, type DollPose, type EngineSnapshot, type FxSettings, type StageFormat } from '../types/paperDoll';
import { engine, type ExportModalState } from '../engine/paperDollEngine';

const CharThumb: React.FC<{ idx: number; version: number }> = ({ idx, version }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cv = ref.current;
    const src = engine.getCharThumb(idx);
    if (!cv || !src) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(src, 0, 0, cv.width, cv.height);
  }, [idx, version]);
  return <canvas ref={ref} width={120} height={120} />;
};

const PoseThumb: React.FC<{ pose: DollPose; charIdx: number; version: number }> = ({
  pose,
  charIdx,
  version,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cv = ref.current;
    const src = engine.getPoseThumb(pose, charIdx);
    if (!cv || !src) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(src, 0, 0, cv.width, cv.height);
  }, [pose, charIdx, version]);
  return <canvas ref={ref} width={120} height={120} />;
};

const BgThumb: React.FC<{ idx: number; version: number }> = ({ idx, version }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cv = ref.current;
    const src = engine.getBgCanvas(idx);
    if (!cv || !src) return;
    cv.getContext('2d')?.drawImage(src, 0, 0, cv.width, cv.height);
  }, [idx, version]);
  return <canvas ref={ref} width={108} height={192} />;
};

export const CharacterCard: React.FC<{ snap: EngineSnapshot; wardrobeVersion: number }> = ({
  snap,
  wardrobeVersion,
}) => {
  const [activeTab, setActiveTab] = useState<'characters' | 'posing'>('characters');
  const activePose: DollPose = snap.combo.pose || 'default';
  const activeChar = snap.charNames[snap.combo.char];
  const activePoseMeta = DOLL_POSES.find((p) => p.id === activePose) || DOLL_POSES[0];

  return (
    <section className="card">
      <h2>
        <span>
          {activeTab === 'characters' ? '🎭 Personagens' : '💃 Posing'}{' '}
          {snap.stageFormat === 'youtube_16_9' ? `(Boneca ${snap.activeTrioSlot + 1})` : ''}
        </span>
        <span className="tape" />
      </h2>

      <div className="tabs" role="tablist" aria-label="Personagem e Poses">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'characters'}
          className={`tab ${activeTab === 'characters' ? 'on' : ''}`}
          onClick={() => setActiveTab('characters')}
        >
          🎭 Personagens
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'posing'}
          className={`tab ${activeTab === 'posing' ? 'on' : ''}`}
          onClick={() => setActiveTab('posing')}
        >
          💃 Posing
        </button>
      </div>

      {activeTab === 'characters' ? (
        <div className="charRow">
          {snap.charNames.map((ch, i) => (
            <button
              key={ch.name}
              type="button"
              title={`${ch.name} — ${ch.tag}`}
              className={`charItem ${snap.combo.char === i ? 'sel' : ''}`}
              onClick={() => engine.setChar(i)}
            >
              <CharThumb idx={i} version={wardrobeVersion} />
              <b>
                {ch.emoji} {ch.name}
              </b>
              <i>{ch.tag}</i>
            </button>
          ))}
        </div>
      ) : (
        <div>
          <p className="poseHint">
            Pose artística de <b>{activeChar ? `${activeChar.emoji} ${activeChar.name}` : 'Boneca'}</b> · mantém o personagem e roupas intactos
          </p>
          <div className="charRow">
            {DOLL_POSES.map((p) => (
              <button
                key={p.id}
                type="button"
                title={`${p.label} — ${p.description}`}
                className={`charItem poseItem ${activePose === p.id ? 'sel' : ''}`}
                onClick={() => engine.setPose(p.id)}
              >
                <PoseThumb pose={p.id} charIdx={snap.combo.char} version={wardrobeVersion} />
                <b>
                  {p.emoji} {p.label}
                </b>
                <i>{p.tag}</i>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="miniStats">
        {snap.counts.chars} personagens · pose: {activePoseMeta.emoji} {activePoseMeta.label} · {snap.counts.hair} cabelos · {snap.counts.top} blusas · {snap.counts.bot} saias/calças · {snap.counts.shoe} calçados · {snap.counts.acc} extras · {snap.counts.bgs} cenários
        {snap.counts.aiCount > 0 ? ` · ${snap.counts.aiCount} criações IA` : ''}
      </p>
    </section>
  );
};

export const SceneCard: React.FC<{ snap: EngineSnapshot; wardrobeVersion: number }> = ({
  snap,
  wardrobeVersion,
}) => (
  <section className="card">
    <h2>
      <span>🏔️ Cenário</span>
      <span className="tape" />
    </h2>
    <div className="bgRow">
      {snap.bgNames.map((name, i) => (
        <button
          key={name}
          type="button"
          title={name}
          className={`bgItem ${snap.bgIdx === i ? 'sel' : ''}`}
          onClick={() => engine.setBg(i)}
        >
          <BgThumb idx={i} version={wardrobeVersion} />
          <em>{name}</em>
        </button>
      ))}
    </div>
  </section>
);

export const QuickActionsCard: React.FC<{ snap: EngineSnapshot }> = ({ snap }) => (
  <section className="card">
    <h2>
      <span>✨ Ações rápidas</span>
      <span className="tape" />
    </h2>
    <div className="quickGrid">
      <button type="button" className="qBtn dice" onClick={() => engine.randomOutfit()}>
        <b>🎲 Look aleatório</b>
        <i>RANDOM OUTFIT</i>
      </button>
      <button
        type="button"
        className="qBtn"
        onClick={() => engine.setChar((snap.combo.char + 1) % snap.counts.chars)}
      >
        <b>🎭 Trocar personagem</b>
        <i>CHANGE DOLL</i>
      </button>
      <button
        type="button"
        className="qBtn"
        onClick={() => engine.applyPick('hair', (snap.combo.hair + 1) % snap.counts.hair)}
      >
        <b>🎀 Trocar cabelo</b>
        <i>CHANGE HAIR</i>
      </button>
      <button type="button" className="qBtn" onClick={() => engine.changeClothes()}>
        <b>🧶 Trocar roupas</b>
        <i>CHANGE CLOTHES</i>
      </button>
      <button
        type="button"
        className="qBtn"
        onClick={() => engine.setBg((snap.bgIdx + 1) % snap.counts.bgs)}
      >
        <b>🖼️ Trocar cenário</b>
        <i>CHANGE SCENE</i>
      </button>
      <button type="button" className="qBtn party" onClick={() => engine.surpriseAll()}>
        <b>🎉 Surpresa total</b>
        <i>FULL SHUFFLE</i>
      </button>
    </div>
  </section>
);

const DEFAULT_FX_UI = {
  snow: 100,
  spark: 100,
  zoom: 100,
  motion: 100,
  wind: 100,
  grain: 40,
  vig: 100,
  warm: 0,
  banner: true,
  shadow: true,
  guides: false,
};

export const FxCard: React.FC = () => {
  const [fx, setFx] = useState(DEFAULT_FX_UI);

  const setNum = (key: keyof FxSettings & keyof typeof DEFAULT_FX_UI, raw: number) => {
    setFx((prev) => ({ ...prev, [key]: raw }));
    const mapped = key === 'grain' ? (raw / 100) * 0.12 : raw / 100;
    engine.setFx({ [key]: mapped });
  };

  const setBool = (key: 'banner' | 'shadow' | 'guides', val: boolean) => {
    setFx((prev) => ({ ...prev, [key]: val }));
    engine.setFx({ [key]: val });
  };

  const reset = () => {
    setFx(DEFAULT_FX_UI);
    engine.setFx({
      snow: 1,
      spark: 1,
      zoom: 1,
      motion: 1,
      wind: 1,
      grain: 0.048,
      vig: 1,
      warm: 0,
      banner: true,
      shadow: true,
      guides: false,
    });
    engine.toast('Ajustes restaurados ↺');
  };

  const sliders: { key: 'snow' | 'spark' | 'zoom' | 'motion' | 'wind' | 'grain' | 'vig' | 'warm'; label: string; min: number; max: number }[] = [
    { key: 'snow', label: '🌦️ Clima / Efeito', min: 0, max: 200 },
    { key: 'spark', label: '✨ Brilhos', min: 0, max: 200 },
    { key: 'zoom', label: '🔍 Zoom da boneca', min: 80, max: 120 },
    { key: 'motion', label: '🌬️ Movimento', min: 30, max: 200 },
    { key: 'wind', label: '💨 Vento', min: 0, max: 200 },
    { key: 'grain', label: '🧵 Textura de papel', min: 0, max: 100 },
    { key: 'vig', label: '🌫️ Vinheta', min: 0, max: 100 },
    { key: 'warm', label: '🕯️ Luz quente', min: 0, max: 100 },
  ];

  return (
    <section className="card">
      <h2>
        <span>🎚️ Ateliê · ajustes ao vivo</span>
        <span className="tape" />
      </h2>
      <div className="fxGrid">
        {sliders.map((s) => (
          <div key={s.key} className="fxRow">
            <label>
              <span>{s.label}</span>
              <b>{fx[s.key]}%</b>
            </label>
            <input
              className="sld"
              type="range"
              min={s.min}
              max={s.max}
              value={fx[s.key]}
              onChange={(e) => setNum(s.key, parseInt(e.target.value, 10))}
            />
          </div>
        ))}
      </div>
      <div className="fxToggles">
        <label className="chk2">
          <input
            type="checkbox"
            checked={fx.banner}
            onChange={(e) => setBool('banner', e.target.checked)}
          />
          Letreiro no vídeo
        </label>
        <label className="chk2">
          <input
            type="checkbox"
            checked={fx.shadow}
            onChange={(e) => setBool('shadow', e.target.checked)}
          />
          Sombra no chão
        </label>
        <label className="chk2">
          <input
            type="checkbox"
            checked={fx.guides}
            onChange={(e) => setBool('guides', e.target.checked)}
          />
          Guias de margem (não grava)
        </label>
        <button type="button" className="miniBtn" onClick={reset}>
          ↺ Restaurar ajustes
        </button>
      </div>
    </section>
  );
};

export const ExportCard: React.FC<{ snap: EngineSnapshot }> = ({ snap }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cycles = snap.scenes.length;
  const curBg = snap.bgNames[snap.bgIdx] || snap.bgNames[0];
  const curChar = snap.charNames[snap.combo.char]?.name || 'Luna';
  const resTxt = snap.stageFormat === 'youtube_16_9' ? '1920×1080' : '1080×1920';
  const durMin = Math.floor(snap.duration / 60);
  const durRem = Math.round(snap.duration % 60);
  const durNice =
    durMin > 0
      ? `${durMin} min${durRem > 0 ? ` ${durRem}s` : ''}`
      : `${Math.round(snap.duration)}s`;

  return (
    <section className="card">
      <h2>
        <span>🎬 Exportar vídeo</span>
        <span className="tape" />
      </h2>

      <span className={`expBadge ${snap.supportsNativeMp4 ? 'ok' : 'conv'}`}>
        {snap.supportsNativeMp4
          ? '✓ MP4 nativo neste navegador — exportação direta'
          : '⇄ WebM → MP4 automático via FFmpeg (1ª vez baixa o conversor)'}
      </span>

      <div className="lockBox">
        {cycles > 1 ? (
          <>
            <div className="row">
              <span>🎞️</span>
              <span>
                Roteiro multi-cenas ativo: <b>{cycles} cenas</b> somando <b>{durNice}</b> ({snap.duration}s)
              </span>
            </div>
            <div className="row">
              <span>✨</span>
              <span>
                Cada cena mantém exatamente o cenário, bonecas e looks que você montou no <b>Roteiro de Cenas</b>.
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="row">
              <span>🎬</span>
              <span>
                Vai gravar:{' '}
                {snap.vidScene === 'atual' ? (
                  <>
                    🔒 <b>{curBg}</b> do início ao fim
                  </>
                ) : (
                  <>
                    🔄 começa em <b>{curBg}</b> e troca a cada cena
                  </>
                )}
              </span>
            </div>
            <div className="row">
              <span>🎭</span>
              <span>
                {snap.vidLook === 'atual' ? (
                  <>
                    🔒 <b>{curChar}</b> com o look atual do palco
                  </>
                ) : (
                  <>
                    🔄 começa com <b>{curChar}</b> e varia a cada cena
                  </>
                )}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="expRow">
        <div className="field">
          <label htmlFor="vidScene">Cenário no vídeo</label>
          <select
            id="vidScene"
            value={snap.vidScene}
            onChange={(e) =>
              engine.setVidOptions(e.target.value as 'atual' | 'trocar', snap.vidLook)
            }
          >
            <option value="atual">🔒 Cenário atual (fixo)</option>
            <option value="trocar">🔄 Trocar a cada ciclo</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="vidLook">Personagem & look</label>
          <select
            id="vidLook"
            value={snap.vidLook}
            onChange={(e) =>
              engine.setVidOptions(snap.vidScene, e.target.value as 'atual' | 'trocar')
            }
          >
            <option value="atual">🔒 Manter o atual</option>
            <option value="trocar">🔄 Variar a cada ciclo</option>
          </select>
        </div>
      </div>

      <div className="expRow">
        <div className="field">
          <label htmlFor="durSel">Duração do vídeo</label>
          <select
            id="durSel"
            value={[15, 30, 60, 180, 300, 600].includes(snap.duration) ? snap.duration : 'custom'}
            disabled={snap.recording || snap.exportBusy}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              if (!Number.isNaN(v)) engine.setDuration(v);
            }}
          >
            {![15, 30, 60, 180, 300, 600].includes(snap.duration) && (
              <option value="custom">
                Personalizado ({cycles} cenas · {durNice})
              </option>
            )}
            <option value={15}>15 segundos (1 cena)</option>
            <option value={30}>30 segundos (1 cena)</option>
            <option value={60}>1 minuto (1 cena)</option>
            <option value={180}>3 minutos (3 cenas)</option>
            <option value={300}>5 minutos (5 cenas)</option>
            <option value={600}>10 minutos (10 cenas)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="fpsSel">Quadros por segundo</label>
          <select
            id="fpsSel"
            value={snap.fps}
            disabled={snap.recording || snap.exportBusy}
            onChange={(e) => engine.setFps(parseInt(e.target.value, 10))}
          >
            <option value={30}>30 fps</option>
            <option value={60}>60 fps</option>
          </select>
        </div>
      </div>

      <div className="musicBox">
        <div className="musicTop">
          <label className="chk">
            <input
              type="checkbox"
              checked={snap.musicOn}
              onChange={(e) => engine.setMusicOn(e.target.checked)}
            />
            Música no vídeo
          </label>
          <span className="srcName">🎵 {snap.musicName}</span>
        </div>
        <div className="musicTop">
          <button
            type="button"
            className="miniBtn"
            onClick={() => {
              engine.ensureSound();
              fileRef.current?.click();
            }}
          >
            📂 Importar MP3 / WAV
          </button>
          {snap.isImportedMusic && (
            <button type="button" className="miniBtn" onClick={() => engine.revertMusic()}>
              ↩ Usar melodia original
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="audio/mpeg,audio/wav,audio/x-wav,.mp3,.wav"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) engine.importMusicFile(f);
            }}
          />
        </div>
        <div className="volRow">
          <span>🔈</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(snap.volume * 100)}
            aria-label="Volume da música"
            onChange={(e) => engine.setVolume(parseInt(e.target.value, 10) / 100)}
          />
          <b>{Math.round(snap.volume * 100)}%</b>
        </div>
      </div>

      <button
        type="button"
        className="exportBtn"
        disabled={snap.recording || snap.exportBusy}
        onClick={() => engine.startExport()}
      >
        <span className="dot" />
        EXPORTAR VÍDEO MP4
      </button>

      <div className="expSummary">
        {snap.duration} s ({durNice}) · {snap.fps} fps · {resTxt} ·{' '}
        {cycles > 1 ? `${cycles} cenas` : '1 cena completa'}
      </div>

      <p className="expNote">
        A gravação começa exatamente no cenário e no look que estão no palco agora. Gravado em <b>tempo real</b> em {resTxt}; mantenha esta aba visível.
      </p>
    </section>
  );
};

export const ExportModal: React.FC<{
  modal: ExportModalState;
  stageFormat: StageFormat;
  onClose: () => void;
}> = ({ modal, stageFormat, onClose }) => {
  if (!modal.open) return null;
  const isYt = stageFormat === 'youtube_16_9';
  const resTxt = isYt ? '1920×1080' : '1080×1920';
  const dlBase = isYt ? 'paper-doll-youtube-1920x1080' : 'paper-doll-shorts-1080x1920';

  return (
    <div className="modal">
      <div className="mCard">
        {modal.phase === 'converting' && (
          <>
            <div className="mSpin">❄️</div>
            <h3>Convertendo para MP4</h3>
            <p>{modal.message}</p>
            <div className="mBar">
              <i style={{ width: `${Math.round(modal.progress * 100)}%` }} />
            </div>
            <div className="mPct">
              {Math.round(modal.progress * 100)}% · {modal.elapsedSec}s
            </div>
            <div className="mBtns">
              <button type="button" className="mBtn" onClick={() => engine.cancelExport()}>
                ✕ Cancelar conversão
              </button>
            </div>
          </>
        )}

        {modal.phase === 'webm_fallback' && (
          <>
            <div className="mSpin">🧶</div>
            <h3>Quase lá!</h3>
            <p>{modal.message}</p>
            <div className="mSize">📦 {modal.sizeMb} MB · WebM · {resTxt}</div>
            <div className="mBtns">
              {modal.webmUrl && (
                <a
                  className="mBtn primary"
                  download={`${dlBase}.webm`}
                  href={modal.webmUrl}
                >
                  ⬇ Baixar WebM
                </a>
              )}
              <button
                type="button"
                className="mBtn"
                onClick={() => engine.retryMp4Conversion()}
              >
                🔁 Tentar MP4 de novo
              </button>
              <button type="button" className="mBtn" onClick={onClose}>
                Fechar
              </button>
            </div>
          </>
        )}

        {modal.phase === 'ready' && (
          <>
            <h3>🎉 Vídeo pronto!</h3>
            <p>
              Seu vídeo saiu do atelier em <b>{modal.ext}</b> · {resTxt} · no cenário{' '}
              <b>{modal.bgName}</b>, prontinho para o {isYt ? 'YouTube' : 'YouTube Shorts'}!
            </p>
            {modal.outUrl && (
              <video
                className={`mVideo ${isYt ? 'wide' : ''}`}
                src={modal.outUrl}
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            )}
            <div className="mSize">📦 {modal.sizeMb} MB</div>
            <div className="mBtns">
              {modal.outUrl && (
                <a
                  className="mBtn primary"
                  download={`${dlBase}.${(modal.ext || 'mp4').toLowerCase()}`}
                  href={modal.outUrl}
                >
                  ⬇ Baixar {modal.ext}
                </a>
              )}
              {modal.webmUrl && (
                <a
                  className="mBtn"
                  download={`${dlBase}.webm`}
                  href={modal.webmUrl}
                >
                  WebM original
                </a>
              )}
              <button
                type="button"
                className="mBtn"
                onClick={() => {
                  onClose();
                  engine.startExport();
                }}
              >
                🔁 Gravar de novo
              </button>
              <button type="button" className="mBtn" onClick={onClose}>
                Fechar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
