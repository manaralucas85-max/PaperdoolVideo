import React, { useEffect, useRef, useState } from 'react';
import { Copy, Download, Image as ImageIcon, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import type { EngineSnapshot, YouTubeSeoResponse } from '../types/paperDoll';
import { engine } from '../engine/paperDollEngine';

interface YouTubeStudioCardProps {
  snap: EngineSnapshot;
  wardrobeVersion: number;
}

const THUMB_THEMES = [
  { id: 0, label: 'Ouro Viral', dot: '#ffbe2e' },
  { id: 1, label: 'Lilás Pop', dot: '#a678a8' },
  { id: 2, label: 'Gelo Neon', dot: '#38b6ff' },
  { id: 3, label: 'Rosa Glam', dot: '#ff4b72' },
];

export const YouTubeStudioCard: React.FC<YouTubeStudioCardProps> = ({
  snap,
  wardrobeVersion,
}) => {
  const [tab, setTab] = useState<'thumb' | 'seo'>('thumb');
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Thumbnail state
  const [headline, setHeadline] = useState('3 BONECAS NO SORTEIO!');
  const [badge, setBadge] = useState('SORTEIO ALEATÓRIO');
  const [subheadline, setSubheadline] = useState('Qual look ficou mais lindo?');
  const [themeIdx, setThemeIdx] = useState(0);
  const [showMysteryObjects, setShowMysteryObjects] = useState(true);
  const [showGlow, setShowGlow] = useState(true);

  // SEO state
  const [topic, setTopic] = useState('');
  const [loadingSeo, setLoadingSeo] = useState(false);
  const [seoError, setSeoError] = useState('');
  const [seo, setSeo] = useState<YouTubeSeoResponse | null>(null);

  useEffect(() => {
    const cv = thumbCanvasRef.current;
    if (!cv || tab !== 'thumb') return;
    engine.renderThumbnail(cv, {
      headline,
      subheadline,
      badge,
      themeIdx,
      showMysteryObjects,
      showGlow,
    });
  }, [
    tab,
    headline,
    subheadline,
    badge,
    themeIdx,
    showMysteryObjects,
    showGlow,
    snap.trioCombos,
    snap.combo,
    snap.bgIdx,
    snap.stageFormat,
    snap.trioRounds,
    wardrobeVersion,
  ]);

  const downloadThumb = () => {
    const cv = thumbCanvasRef.current;
    if (!cv) return;
    engine.renderThumbnail(cv, {
      headline,
      subheadline,
      badge,
      themeIdx,
      showMysteryObjects,
      showGlow,
    });
    cv.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `thumbnail-paperdoll-1280x720.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      engine.toast('Thumbnail 1280×720 baixada! 🖼️');
    }, 'image/png');
  };

  const copyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      engine.toast(`${label} copiado!`);
    } catch {
      engine.toast('Não foi possível copiar automaticamente');
    }
  };

  const generateSeo = async () => {
    if (loadingSeo) return;
    setLoadingSeo(true);
    setSeoError('');
    try {
      const characters =
        snap.stageFormat === 'youtube_16_9'
          ? snap.trioChars.map((ci) => snap.charNames[ci]?.name || 'Luna')
          : [snap.charNames[snap.combo.char]?.name || 'Luna'];

      const outfitNamesSet = new Set<string>();
      if (snap.stageFormat === 'youtube_16_9') {
        snap.trioRounds.forEach((r) => {
          r.assignedNames.forEach((n) => outfitNamesSet.add(n));
        });
      } else {
        const categories = ['hair', 'top', 'bot', 'shoe', 'acc'] as const;
        categories.forEach((cat) => {
          const meta = engine.getWardrobeMeta(cat);
          const item = meta[snap.combo[cat]];
          if (item?.name) outfitNamesSet.add(item.name);
        });
      }

      const fmtTs = (sec: number) => {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m < 10 ? '0' : ''}${m}:${r < 10 ? '0' : ''}${r}`;
      };
      const chapters = snap.scenes.map(
        (sc) => `${fmtTs(sc.startSec)} ${sc.title} · ${sc.bgName}`
      );

      const res = await fetch('/api/ai/youtube-seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          stageFormat: snap.stageFormat,
          bgName:
            snap.scenes.length > 1
              ? snap.scenes.map((s) => s.bgName).filter((v, i, a) => a.indexOf(v) === i).join(', ')
              : snap.bgNames[snap.bgIdx] || snap.bgNames[0],
          characters,
          outfitNames: Array.from(outfitNamesSet).slice(0, 15),
          chapters,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Erro ao gerar SEO.');
      }
      setSeo(data);
      engine.toast('Pacote SEO para YouTube gerado! 📈');
    } catch (err) {
      setSeoError(err instanceof Error ? err.message : 'Falha ao gerar SEO.');
    } finally {
      setLoadingSeo(false);
    }
  };

  return (
    <section className="card ytStudioCard">
      <h2>
        <span>📺 Estúdio YouTube · Thumbnail &amp; SEO</span>
        <span className="tape" />
      </h2>

      <div className="tabs">
        <button
          type="button"
          className={`tab flex items-center gap-1.5 ${tab === 'thumb' ? 'on' : ''}`}
          onClick={() => setTab('thumb')}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          Thumbnail 1280×720
        </button>
        <button
          type="button"
          className={`tab flex items-center gap-1.5 ${tab === 'seo' ? 'on' : ''}`}
          onClick={() => setTab('seo')}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          SEO YouTube IA
        </button>
      </div>

      {tab === 'thumb' ? (
        <div className="ytThumbWrap">
          <div className="thumbCanvasBox">
            <canvas
              ref={thumbCanvasRef}
              width={1280}
              height={720}
              aria-label="Prévia da thumbnail 1280x720"
            />
          </div>

          <div className="ytThumbGrid">
            <div className="field">
              <label htmlFor="thumbHeadline">Título grande na capa</label>
              <input
                id="thumbHeadline"
                type="text"
                className="ytInput"
                value={headline}
                maxLength={42}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Ex: 3 BONECAS NO SORTEIO!"
              />
            </div>

            <div className="field">
              <label htmlFor="thumbBadge">Selo superior</label>
              <input
                id="thumbBadge"
                type="text"
                className="ytInput"
                value={badge}
                maxLength={28}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Ex: SORTEIO ALEATÓRIO"
              />
            </div>

            <div className="field ytSpan2">
              <label htmlFor="thumbSub">Frase inferior (CTA)</label>
              <input
                id="thumbSub"
                type="text"
                className="ytInput"
                value={subheadline}
                maxLength={48}
                onChange={(e) => setSubheadline(e.target.value)}
                placeholder="Ex: Qual look ficou mais lindo?"
              />
            </div>
          </div>

          <div className="ytThemeRow">
            {THUMB_THEMES.map((th) => (
              <button
                key={th.id}
                type="button"
                className={`ytThemeBtn ${themeIdx === th.id ? 'sel' : ''}`}
                onClick={() => setThemeIdx(th.id)}
              >
                <span className="ytDot" style={{ background: th.dot }} />
                {th.label}
              </button>
            ))}
          </div>

          <div className="ytChecks">
            <label className="chk2">
              <input
                type="checkbox"
                checked={showMysteryObjects}
                onChange={(e) => setShowMysteryObjects(e.target.checked)}
              />
              Mostrar objetos mistério &ldquo;?&rdquo;
            </label>
            <label className="chk2">
              <input
                type="checkbox"
                checked={showGlow}
                onChange={(e) => setShowGlow(e.target.checked)}
              />
              Brilho atrás das bonecas
            </label>
          </div>

          <div className="ytThumbActions">
            <button
              type="button"
              className="miniBtn flex items-center justify-center gap-1.5"
              onClick={() => engine.shuffleTrio()}
              disabled={snap.recording || snap.exportBusy}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sortear nova cena
            </button>
            <button
              type="button"
              className="ytDlBtn flex items-center justify-center gap-2"
              onClick={downloadThumb}
            >
              <Download className="w-4 h-4" />
              Baixar Thumbnail 1280×720 (PNG)
            </button>
          </div>
        </div>
      ) : (
        <div className="ytSeoWrap">
          <div className="ytSeoForm">
            <input
              type="text"
              className="ytInput flex-1"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Foco opcional (ex: desafio festa de verão, looks da chuva...)"
            />
            <button
              type="button"
              className="ytAiBtn flex items-center justify-center gap-1.5"
              onClick={generateSeo}
              disabled={loadingSeo}
            >
              <Sparkles className="w-4 h-4" />
              {loadingSeo ? 'Gerando...' : 'Gerar SEO com IA'}
            </button>
          </div>

          {seoError && <p className="ytErr">{seoError}</p>}

          {!seo && !loadingSeo && (
            <div className="ytSeoEmpty">
              Gere títulos virais, ganchos de thumbnail clicáveis, descrição com capítulos, tags e comentário fixado alinhados ao cenário{' '}
              <b>{snap.bgNames[snap.bgIdx]}</b> e às bonecas no palco agora.
            </div>
          )}

          {seo && (
            <div className="ytSeoResults">
              <div className="ytSeoBlock">
                <div className="ytSeoHead">
                  <span>🎯 Títulos sugeridos (PT-BR)</span>
                </div>
                <div className="ytList">
                  {seo.titles.map((title, i) => (
                    <div key={i} className="ytCopyRow">
                      <span>{title}</span>
                      <button
                        type="button"
                        className="ytCopyBtn"
                        title="Copiar título"
                        onClick={() => copyText(title, 'Título')}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ytSeoBlock">
                <div className="ytSeoHead">
                  <span>🖼️ Ganchos para aplicar na Thumbnail</span>
                </div>
                <div className="ytHookRow">
                  {seo.thumbHooks.map((hook, i) => (
                    <button
                      key={i}
                      type="button"
                      className="ytHookBtn"
                      onClick={() => {
                        setHeadline(hook);
                        setTab('thumb');
                        engine.toast(`Texto aplicado na thumbnail: "${hook}"`);
                      }}
                    >
                      ✨ {hook}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ytSeoBlock">
                <div className="ytSeoHead">
                  <span>📝 Descrição completa</span>
                  <button
                    type="button"
                    className="miniBtn flex items-center gap-1"
                    onClick={() => copyText(seo.description, 'Descrição')}
                  >
                    <Copy className="w-3 h-3" /> Copiar
                  </button>
                </div>
                <textarea
                  readOnly
                  className="ytTextarea"
                  rows={5}
                  value={seo.description}
                />
              </div>

              <div className="ytSeoBlock">
                <div className="ytSeoHead">
                  <span>🏷️ Tags ({seo.tags.length})</span>
                  <button
                    type="button"
                    className="miniBtn flex items-center gap-1"
                    onClick={() => copyText(seo.tags.join(', '), 'Tags')}
                  >
                    <Copy className="w-3 h-3" /> Copiar todas
                  </button>
                </div>
                <div className="ytTagCloud">{seo.tags.join(', ')}</div>
                {seo.hashtags.length > 0 && (
                  <div className="ytHashRow">
                    <span>{seo.hashtags.join(' ')}</span>
                    <button
                      type="button"
                      className="ytCopyBtn"
                      title="Copiar hashtags"
                      onClick={() => copyText(seo.hashtags.join(' '), 'Hashtags')}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="ytSeoBlock">
                <div className="ytSeoHead">
                  <span>💬 Comentário fixado sugerido</span>
                  <button
                    type="button"
                    className="miniBtn flex items-center gap-1"
                    onClick={() => copyText(seo.pinnedComment, 'Comentário fixado')}
                  >
                    <Copy className="w-3 h-3" /> Copiar
                  </button>
                </div>
                <div className="ytPinned">{seo.pinnedComment}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
