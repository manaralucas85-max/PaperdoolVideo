import React, { useEffect, useRef } from 'react';
import { Pencil, Trash2, CopyPlus } from 'lucide-react';
import type { Combo, GarmentBlueprint, GarmentCategory, WardrobeItemMeta } from '../types/paperDoll';
import { engine } from '../engine/paperDollEngine';

interface WardrobeCardProps {
  activeCat: 'hair' | GarmentCategory;
  onSelectCat: (cat: 'hair' | GarmentCategory) => void;
  combo: Combo;
  wardrobeVersion: number;
  onEditBlueprint: (bp: GarmentBlueprint) => void;
  disabled: boolean;
}

const CATS: { key: 'hair' | GarmentCategory; label: string }[] = [
  { key: 'hair', label: '🎀 Cabelos' },
  { key: 'top', label: '👗 Blusas & Vestidos' },
  { key: 'bot', label: '👖 Saias & calças' },
  { key: 'shoe', label: '👢 Calçados' },
  { key: 'acc', label: '🐾 Extras & Pets' },
];

const ThumbCanvas: React.FC<{ cat: 'hair' | GarmentCategory; idx: number; version: number }> = ({
  cat,
  idx,
  version,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const cv = ref.current;
    const src = engine.getThumb(cat, idx);
    if (!cv || !src) return;
    const g = cv.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, cv.width, cv.height);
    g.drawImage(src, 0, 0, cv.width, cv.height);
  }, [cat, idx, version]);

  return <canvas ref={ref} width={96} height={96} className="w-[74px] h-[74px] pointer-events-none" />;
};

export const WardrobeCard: React.FC<WardrobeCardProps> = ({
  activeCat,
  onSelectCat,
  combo,
  wardrobeVersion,
  onEditBlueprint,
  disabled,
}) => {
  const items: WardrobeItemMeta[] = engine.getWardrobeMeta(activeCat);

  const handleRemix = (e: React.MouseEvent, item: WardrobeItemMeta) => {
    e.stopPropagation();
    if (!item.blueprint || disabled) return;
    if (item.isAi) {
      onEditBlueprint(item.blueprint);
      return;
    }
    const clone: GarmentBlueprint = {
      ...item.blueprint,
      id: `ai_${item.blueprint.category}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: `${item.blueprint.name} (Ateliê)`,
      isAi: true,
      createdAt: Date.now(),
    };
    engine.addAndEquipGarments([clone]);
    onEditBlueprint(clone);
    engine.toast(`Remixing "${item.name}" no Ateliê!`);
  };

  const handleDelete = (e: React.MouseEvent, item: WardrobeItemMeta) => {
    e.stopPropagation();
    if (!item.isAi || activeCat === 'hair' || disabled) return;
    engine.deleteCustomGarment(item.id, activeCat);
  };

  return (
    <section className="card">
      <h2>
        <span>🧺 Guarda-roupa</span>
        <span className="tape" />
      </h2>

      <div className="tabs">
        {CATS.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`tab whitespace-nowrap shrink-0 ${activeCat === c.key ? 'on' : ''}`}
            onClick={() => onSelectCat(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="items">
        {items.map((item, idx) => {
          const selected = combo[activeCat] === idx;
          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              title={item.description || item.name}
              onClick={() => {
                if (!disabled) engine.applyPick(activeCat, idx);
              }}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
                  e.preventDefault();
                  engine.applyPick(activeCat, idx);
                }
              }}
              className={`item group ${selected ? 'sel' : ''}`}
            >
              {item.isAi && (
                <span className="absolute top-1.5 left-1.5 text-[9px] font-extrabold text-[#3e7d5a] bg-[#dcecdf] border border-[#3e7d5a]/40 rounded px-1 py-0.5 leading-none">
                  IA
                </span>
              )}

              {activeCat !== 'hair' && item.blueprint && (
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-10">
                  <button
                    type="button"
                    title={item.isAi ? 'Editar corte, textura e cores' : 'Remixar esta peça no Ateliê'}
                    onClick={(e) => handleRemix(e, item)}
                    className="w-6 h-6 rounded-full bg-[#fff8ec] border border-[#b98d5e] text-[#46311f] flex items-center justify-center hover:bg-[#d9484f] hover:text-white hover:border-[#b23840] cursor-pointer"
                  >
                    {item.isAi ? <Pencil className="w-3 h-3" /> : <CopyPlus className="w-3 h-3" />}
                  </button>
                  {item.isAi && (
                    <button
                      type="button"
                      title="Excluir peça"
                      onClick={(e) => handleDelete(e, item)}
                      className="w-6 h-6 rounded-full bg-[#fff8ec] border border-[#b98d5e] text-[#b23840] flex items-center justify-center hover:bg-[#d9484f] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}

              <ThumbCanvas cat={activeCat} idx={idx} version={wardrobeVersion} />
              <span>{item.name}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
