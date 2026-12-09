export type GarmentCategory = 'top' | 'bot' | 'shoe' | 'acc';

export type TopCut =
  | 'sweater'
  | 'coat'
  | 'vest'
  | 'poncho'
  | 'cropped'
  | 'tunic'
  | 'cape'
  | 'cardigan'
  | 'tank_top'
  | 'raincoat'
  | 'dress_summer'
  | 'dress_party'
  | 'dress_gala'
  | 'artist_smock'
  | 'witch_dress'
  | 'magic_robe'
  | 'mermaid_top'
  | 'space_suit'
  | 'junina_dress'
  | 'lab_coat'
  | 'chef_jacket'
  | 'steampunk_corset'
  | 'cyber_jacket'
  | 'firefighter_coat'
  | 'police_uniform'
  | 'pilot_jacket'
  | 'engineer_vest'
  | 'blazer_suit'
  | 'robot_armor';

export type BotCut =
  | 'skirt'
  | 'pleated'
  | 'tier'
  | 'long'
  | 'shorts'
  | 'pants'
  | 'wide_pants'
  | 'overall'
  | 'beach_shorts'
  | 'sarong'
  | 'tutu'
  | 'mermaid_tail'
  | 'cyber_skirt';

export type ShoeCut =
  | 'tall_boot'
  | 'ankle_boot'
  | 'sneaker'
  | 'skate'
  | 'mary_jane'
  | 'slipper'
  | 'sandal'
  | 'heel'
  | 'rain_boot'
  | 'space_boot'
  | 'steampunk_boot'
  | 'cyber_boot'
  | 'flippers';

export type AccCut =
  | 'scarf'
  | 'hat'
  | 'beret'
  | 'muffs'
  | 'goggles'
  | 'tiara'
  | 'mittens'
  | 'sunglasses'
  | 'sun_hat'
  | 'umbrella'
  | 'crown'
  | 'flower_crown'
  | 'painter_palette'
  | 'artist_beret'
  | 'witch_hat'
  | 'cat_ears'
  | 'pumpkin_basket'
  | 'wizard_hat'
  | 'magic_wand'
  | 'mermaid_tiara'
  | 'pet_seahorse'
  | 'space_helmet'
  | 'straw_hat_junina'
  | 'stethoscope'
  | 'chef_hat'
  | 'firefighter_hat'
  | 'police_hat'
  | 'pilot_hat'
  | 'hard_hat'
  | 'camera'
  | 'robot_antenna'
  | 'steampunk_hat'
  | 'steampunk_goggles'
  | 'cyber_visor'
  | 'cyber_headphones'
  | 'pet_cat'
  | 'pet_dog'
  | 'pet_bunny'
  | 'pet_fox'
  | 'pet_owl'
  | 'pet_bear'
  | 'pet_panda'
  | 'pet_unicorn'
  | 'pet_dragon'
  | 'pet_penguin'
  | 'pet_butterfly'
  | 'pet_frog'
  | 'pet_robot'
  | 'pet_drone'
  | 'pet_mecha_cat';

export type AnyCut = TopCut | BotCut | ShoeCut | AccCut;

export type TextureKind =
  | 'plain'
  | 'knit'
  | 'cable'
  | 'velvet'
  | 'plaid'
  | 'denim'
  | 'quilt'
  | 'fair'
  | 'corduroy'
  | 'satin'
  | 'lace'
  | 'houndstooth'
  | 'gingham'
  | 'floral'
  | 'dots'
  | 'stripe'
  | 'spark'
  | 'sequin'
  | 'tropical'
  | 'tulle'
  | 'waterproof'
  | 'oil_paint'
  | 'oil_floral'
  | 'halloween'
  | 'magic_stars'
  | 'mermaid_scales'
  | 'galaxy'
  | 'patchwork'
  | 'gears'
  | 'cyber_neon';

export type TrimKind = 'rib' | 'fur' | 'scallop' | 'fringe' | 'lace' | 'ruffle' | 'none';

export type CollarKind =
  | 'rib'
  | 'fur'
  | 'petal'
  | 'shirt'
  | 'hood'
  | 'scarf'
  | 'peter_pan'
  | 'turtleneck'
  | 'none';

export type MotifKind =
  | 'flake'
  | 'toggles'
  | 'zip'
  | 'buttons'
  | 'laces'
  | 'bands'
  | 'hearts'
  | 'stars'
  | 'embroidery'
  | 'bow'
  | 'none';

export type SleeveStyle = 'fitted' | 'puffed' | 'bell' | 'cape' | 'sleeveless';

export type FashionStyle =
  | 'cozy_winter'
  | 'summer_breeze'
  | 'party_glam'
  | 'rainy_day'
  | 'romantic_dress'
  | 'vintage_cottage'
  | 'royal_fantasy'
  | 'kawaii_pastel'
  | 'streetwear'
  | 'minimal_chic'
  | 'nordic_folk'
  | 'gothic_winter'
  | 'oil_paint'
  | 'halloween'
  | 'magic_school'
  | 'underwater'
  | 'space'
  | 'festa_junina'
  | 'professions'
  | 'steampunk'
  | 'cyberpunk'
  | 'robotics';

export interface GarmentBlueprint {
  id: string;
  name: string;
  category: GarmentCategory;
  style: FashionStyle;
  description: string;
  cut: AnyCut;
  texture: TextureKind;
  baseColor: string;
  darkColor: string;
  accentColor: string;
  trimColor: string;
  patternColor: string;
  trim: TrimKind;
  collar: CollarKind;
  motif: MotifKind;
  sleeveStyle: SleeveStyle;
  pockets: boolean;
  belt: boolean;
  gloss: boolean;
  hemCurve: number;
  patternScale: number;
  seed: number;
  isAi?: boolean;
  createdAt?: number;
}

export interface AiDesignRequest {
  category: GarmentCategory | 'outfit';
  prompt: string;
  cut: string;
  texture: string;
  style: string;
  palette: string;
  primaryColor?: string;
  accentColor?: string;
  trimColor?: string;
}

export interface AiDesignResponse {
  garments: GarmentBlueprint[];
  stylistNote: string;
}

export interface FxSettings {
  snow: number;
  spark: number;
  zoom: number;
  motion: number;
  wind: number;
  grain: number;
  vig: number;
  warm: number;
  banner: boolean;
  guides: boolean;
  shadow: boolean;
}

export type DollPose =
  | 'default'
  | 'twirling'
  | 'waving'
  | 'cocoa'
  | 'ballet'
  | 'curtsy'
  | 'stargazing'
  | 'cheer';

export interface DollPoseMeta {
  id: DollPose;
  label: string;
  tag: string;
  emoji: string;
  description: string;
}

export const DOLL_POSES: DollPoseMeta[] = [
  { id: 'default', label: 'Show Padrão', tag: 'NATURAL', emoji: '✨', description: 'Coreografia clássica do desfile' },
  { id: 'twirling', label: 'Girando', tag: 'TWIRLING', emoji: '🌀', description: 'Giro suave com braços abertos' },
  { id: 'waving', label: 'Acenando', tag: 'WAVING', emoji: '👋', description: 'Aceno alegre com piscadinha' },
  { id: 'cocoa', label: 'Chocolate Quente', tag: 'DRINKING COCOA', emoji: '☕', description: 'Segurando xícara fumegante de cacau' },
  { id: 'ballet', label: 'Balé na Ponta', tag: 'BALLET', emoji: '🩰', description: 'Braços arqueados e passo na ponta' },
  { id: 'curtsy', label: 'Reverência', tag: 'CURTSY', emoji: '🎀', description: 'Saudação delicada segurando a saia' },
  { id: 'stargazing', label: 'Sonhadora', tag: 'STARGAZING', emoji: '🌟', description: 'Olhar encantado para o céu' },
  { id: 'cheer', label: 'Comemorando', tag: 'CHEERING', emoji: '🙌', description: 'Braços erguidos em festa' },
];

export interface Combo {
  char: number;
  hair: number;
  top: number;
  bot: number;
  shoe: number;
  acc: number;
  pose?: DollPose;
}

export interface WardrobeItemMeta {
  id: string;
  name: string;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
  description?: string;
}

export type StageFormat = 'youtube_16_9' | 'shorts_9_16';

export interface TrioRoundSummary {
  slot: 'hair' | 'top' | 'bot' | 'shoe' | 'acc';
  slotLabel: string;
  options: [number, number, number];
  assigned: [number, number, number];
  optionNames: [string, string, string];
  assignedNames: [string, string, string];
}

export interface VideoSceneSummary {
  id: string;
  index: number;
  title: string;
  durationSec: 15 | 30 | 60;
  startSec: number;
  endSec: number;
  bgIdx: number;
  bgName: string;
  combo: Combo;
  trioCombos: [Combo, Combo, Combo];
}

export interface YouTubeSeoRequest {
  topic: string;
  stageFormat: StageFormat;
  bgName: string;
  characters: string[];
  outfitNames: string[];
  chapters?: string[];
}

export interface YouTubeSeoResponse {
  titles: string[];
  description: string;
  tags: string[];
  hashtags: string[];
  pinnedComment: string;
  thumbHooks: string[];
}

export interface EngineSnapshot {
  playing: boolean;
  auto: boolean;
  t: number;
  duration: number;
  fps: number;
  stageFormat: StageFormat;
  stageWidth: number;
  stageHeight: number;
  sceneIdx: number;
  activeCycleIdx: number;
  scenes: VideoSceneSummary[];
  maxScenes: number;
  maxDurationSec: number;
  bgIdx: number;
  combo: Combo;
  trioChars: [number, number, number];
  trioCombos: [Combo, Combo, Combo];
  activeTrioSlot: number;
  trioRounds: TrioRoundSummary[];
  recording: boolean;
  exportBusy: boolean;
  soundEnabled: boolean;
  soundStarted: boolean;
  musicOn: boolean;
  volume: number;
  musicName: string;
  isImportedMusic: boolean;
  vidScene: 'atual' | 'trocar';
  vidLook: 'atual' | 'trocar';
  supportsNativeMp4: boolean;
  charNames: { name: string; tag: string; emoji: string }[];
  bgNames: string[];
  sceneLabels: { n: string; e: string; c: string }[];
  counts: {
    chars: number;
    hair: number;
    top: number;
    bot: number;
    shoe: number;
    acc: number;
    bgs: number;
    aiCount: number;
  };
}

