// ═══════════════════════════════════════════════════════════
//  MOBIPOLIS SKILLCHECK — Modèles de données TypeScript
// ═══════════════════════════════════════════════════════════

export type UserRole = 'admin' | 'manager' | 'collab';
export type CampagneStatut = 'passation' | 'termine';
export type LevelClass = 'nm' | 'pm' | 'm' | 'ex';

export const ROLE_LABELS: Record<UserRole, string> = {
  admin:   'Administrateur',
  manager: 'Manager',
  collab:  'Collaborateur'
};

export const LEVELS = ['Non-maîtrisé', 'Débutant', 'Intermédiaire', 'Expert'] as const;
export const LEVEL_CLASSES: LevelClass[] = ['nm', 'pm', 'm', 'ex'];

export const REFERENTIELS = [
  'Maintenance', 'Pièces et services', 'Carrosserie & Peinture',
  'Commerce & Management', 'Environnement client',
  'Compétences pédagogiques', 'Softskills',
  'Habilitations & Compétences transverses'
] as const;

// ── Thématique ──────────────────────────────────────────────
export interface Theme {
  id: number;
  ref: string;
  sd: string;
  name: string;
  def: string;
  crit: string[][];    // 4 niveaux × n critères
  // UI state (non persisté côté API)
  open?: boolean;
  activeLevel?: number; // -1 = définition
  editing?: boolean;
  delConfirm?: boolean;
}

// ── Utilisateur ─────────────────────────────────────────────
export interface User {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: UserRole;
}

// ── Campagne ────────────────────────────────────────────────
export interface Campagne {
  id: string;
  nom: string;
  ref: string;
  responsableId: string;
  messageIntro: string;
  thematiques: number[];
  collaborateurs: string[];
  statut: CampagneStatut;
  progres: Record<string, { statut: CampagneStatut }>;
  createdAt?: string;
  // UI state
  _open?: boolean;
  _delConfirm?: boolean;
}

// ── Dashboard ────────────────────────────────────────────────
export interface DashboardStats {
  total: number;
  enCours: number;
  termines: number;
}

// ── Éditeur de campagne (formulaire) ────────────────────────
export interface CampagneForm {
  nom: string;
  ref: string;
  responsableId: string;
  messageIntro: string;
  thematiques: number[];
  collaborateurs: string[];
  _search: string;
}

// ── Import Excel ─────────────────────────────────────────────
export interface ImportResult<T> {
  imported: T[];
  errors: string[];
}

export interface ImportUserRow {
  prenom: string;
  nom: string;
  email: string;
  role: string;
}
