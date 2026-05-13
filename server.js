/**
 * ═══════════════════════════════════════════════════════════
 *  MOBIPOLIS SKILLCHECK — Backend Node.js / Express
 *  API REST pour l'interface Angular
 * ═══════════════════════════════════════════════════════════
 */
const express = require('express');
const cors    = require('cors');
const app     = express();

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

// ── Données en mémoire (remplacer par une BDD pour la prod) ──────────────
let themes = [
  {
    id: 1, ref: 'Maintenance', sd: 'Électronique embarquée',
    name: 'Les capteurs et les actionneurs',
    def: 'Capacités couvertes :\n- Identifier le type de capteur et son rôle.\n- Préparer le contrôle à partir du schéma.\n- Réaliser les contrôles (alimentation, masse, signal).',
    crit: [
      ['Ne sait pas identifier le type de capteur.', 'Ne sait pas préparer le contrôle.'],
      ['Identifie les capteurs simples.', 'Pas encore autonome face aux situations complexes.'],
      ['Identifie et analyse les capteurs courants.', 'Prépare et réalise les contrôles de façon autonome.'],
      ['Analyse les situations complexes.', 'Diagnostique une mesure incohérente.']
    ]
  },
  {
    id: 2, ref: 'Maintenance', sd: 'Mécanique',
    name: 'Boîtes de vitesse véhicules légers',
    def: 'Maîtriser les technologies et le diagnostic des boîtes manuelles et automatiques.',
    crit: [
      ['Ne distingue pas les types de boîtes.', 'Ne lit pas un schéma cinématique simple.'],
      ['Connaît les principes de base des boîtes manuelles.', 'Identifie les composants principaux.'],
      ['Diagnostique les pannes courantes.', 'Maîtrise les interventions standards.'],
      ['Diagnostic approfondi sur toutes variantes.', 'Forme et évalue ses collègues.']
    ]
  },
  {
    id: 3, ref: 'Compétences pédagogiques', sd: '',
    name: 'Conception de séquences de formation',
    def: 'Concevoir et structurer des séquences pédagogiques adaptées aux objectifs et au public.',
    crit: [[], [], [], []]
  }
];

let users = [
  { id: 'u1', prenom: 'Sophie', nom: 'Martin',  email: 'martin.s@mobipolis.fr',  role: 'admin'   },
  { id: 'u2', prenom: 'Pierre', nom: 'Moreau',  email: 'moreau.p@mobipolis.fr',  role: 'manager' },
  { id: 'u3', prenom: 'Marie',  nom: 'Lambert', email: 'lambert.m@mobipolis.fr', role: 'manager' },
  { id: 'u4', prenom: 'Jean',   nom: 'Durand',  email: 'durand.j@mobipolis.fr',  role: 'collab'  },
  { id: 'u5', prenom: 'Lucas',  nom: 'Bernard', email: 'bernard.l@mobipolis.fr', role: 'collab'  },
  { id: 'u6', prenom: 'Emma',   nom: 'Petit',   email: 'petit.e@mobipolis.fr',   role: 'collab'  }
];

let campagnes = [];
let nextThemeId = 10;

// ════════════════════════════════════════════════════════════
//  ROUTES — THÉMATIQUES
// ════════════════════════════════════════════════════════════
app.get('/api/themes', (req, res) => {
  const { ref } = req.query;
  res.json(ref ? themes.filter(t => t.ref === ref) : themes);
});

app.get('/api/themes/:id', (req, res) => {
  const t = themes.find(t => t.id === +req.params.id);
  t ? res.json(t) : res.status(404).json({ error: 'Thématique introuvable.' });
});

app.post('/api/themes', (req, res) => {
  const { ref, sd, name, def } = req.body;
  if (!ref || !name)
    return res.status(400).json({ error: 'ref et name sont obligatoires.' });
  if (themes.some(t => t.name.toLowerCase() === name.toLowerCase()))
    return res.status(409).json({ error: 'Une thématique avec ce nom existe déjà.' });
  const theme = { id: nextThemeId++, ref, sd: sd || '', name, def: def || '', crit: [[], [], [], []] };
  themes.push(theme);
  res.status(201).json(theme);
});

app.put('/api/themes/:id', (req, res) => {
  const idx = themes.findIndex(t => t.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Thématique introuvable.' });
  themes[idx] = { ...themes[idx], ...req.body, id: themes[idx].id };
  res.json(themes[idx]);
});

app.delete('/api/themes/:id', (req, res) => {
  const before = themes.length;
  themes = themes.filter(t => t.id !== +req.params.id);
  themes.length < before
    ? res.json({ message: 'Thématique supprimée.' })
    : res.status(404).json({ error: 'Thématique introuvable.' });
});

// ── Critères ────────────────────────────────────────────────
app.post('/api/themes/:id/criteria', (req, res) => {
  const t = themes.find(t => t.id === +req.params.id);
  if (!t) return res.status(404).json({ error: 'Thématique introuvable.' });
  const { levelIndex, text } = req.body;
  if (levelIndex < 0 || levelIndex > 3 || !text)
    return res.status(400).json({ error: 'levelIndex (0-3) et text requis.' });
  t.crit[levelIndex].push(text.trim());
  res.json(t);
});

app.delete('/api/themes/:id/criteria/:levelIndex/:critIndex', (req, res) => {
  const t = themes.find(t => t.id === +req.params.id);
  if (!t) return res.status(404).json({ error: 'Thématique introuvable.' });
  const { levelIndex, critIndex } = req.params;
  t.crit[+levelIndex].splice(+critIndex, 1);
  res.json(t);
});

// ════════════════════════════════════════════════════════════
//  ROUTES — UTILISATEURS
// ════════════════════════════════════════════════════════════
app.get('/api/users', (_req, res) => res.json(users));

app.post('/api/users', (req, res) => {
  const { prenom, nom, email, role } = req.body;
  if (!prenom || !nom || !email)
    return res.status(400).json({ error: 'prenom, nom et email sont obligatoires.' });
  if (!email.includes('@'))
    return res.status(400).json({ error: 'Adresse e-mail invalide.' });
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ error: 'Cette adresse e-mail est déjà utilisée.' });
  const user = { id: 'u' + Date.now(), prenom, nom, email, role: role || 'collab' };
  users.push(user);
  res.status(201).json(user);
});

app.put('/api/users/:id/role', (req, res) => {
  const u = users.find(u => u.id === req.params.id);
  if (!u) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  if (!['admin', 'manager', 'collab'].includes(req.body.role))
    return res.status(400).json({ error: 'Rôle invalide.' });
  u.role = req.body.role;
  res.json(u);
});

app.delete('/api/users/:id', (req, res) => {
  const before = users.length;
  users = users.filter(u => u.id !== req.params.id);
  users.length < before
    ? res.json({ message: 'Utilisateur supprimé.' })
    : res.status(404).json({ error: 'Utilisateur introuvable.' });
});

// Import en masse — Utilisateurs
app.post('/api/users/import', (req, res) => {
  const { rows } = req.body; // [{ prenom, nom, email, role }]
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'rows[] requis.' });
  const ROLE_MAP = { collaborateur: 'collab', collab: 'collab', manager: 'manager', administrateur: 'admin', admin: 'admin' };
  const imported = [], errors = [];
  rows.forEach((row, i) => {
    if (!row.nom || !row.prenom) { errors.push(`Ligne ${i + 1} : Nom et Prénom obligatoires.`); return; }
    if (!row.email || !row.email.includes('@')) { errors.push(`Ligne ${i + 1} : e-mail invalide.`); return; }
    if (users.some(u => u.email.toLowerCase() === row.email.toLowerCase())) {
      errors.push(`Ligne ${i + 1} : ${row.email} existe déjà.`); return;
    }
    const u = { id: 'u' + Date.now() + i, prenom: row.prenom, nom: row.nom, email: row.email, role: ROLE_MAP[row.role?.toLowerCase()] || 'collab' };
    users.push(u); imported.push(u);
  });
  res.json({ imported, errors });
});

// ════════════════════════════════════════════════════════════
//  ROUTES — CAMPAGNES
// ════════════════════════════════════════════════════════════
app.get('/api/campagnes', (_req, res) => res.json(campagnes));

app.post('/api/campagnes', (req, res) => {
  const { nom, ref, responsableId, messageIntro, thematiques, collaborateurs } = req.body;
  if (!nom || !responsableId || !thematiques?.length || !collaborateurs?.length)
    return res.status(400).json({ error: 'Champs obligatoires manquants.' });
  const progres = {};
  collaborateurs.forEach(uid => { progres[uid] = { statut: 'passation' }; });
  const c = {
    id: 'c' + Date.now(), nom, ref: ref || '', responsableId, messageIntro: messageIntro || '',
    thematiques, collaborateurs, statut: 'passation', progres, createdAt: new Date().toISOString()
  };
  campagnes.push(c);
  res.status(201).json(c);
});

app.put('/api/campagnes/:id', (req, res) => {
  const idx = campagnes.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Campagne introuvable.' });
  campagnes[idx] = { ...campagnes[idx], ...req.body, id: campagnes[idx].id };
  res.json(campagnes[idx]);
});

app.delete('/api/campagnes/:id', (req, res) => {
  const before = campagnes.length;
  campagnes = campagnes.filter(c => c.id !== req.params.id);
  campagnes.length < before
    ? res.json({ message: 'Campagne supprimée.' })
    : res.status(404).json({ error: 'Campagne introuvable.' });
});

// Statistiques dashboard
app.get('/api/dashboard/stats', (_req, res) => {
  res.json({
    total:    campagnes.length,
    enCours:  campagnes.filter(c => c.statut === 'passation').length,
    termines: campagnes.filter(c => c.statut === 'termine').length
  });
});

// ── Santé de l'API ───────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ════════════════════════════════════════════════════════════
//  DÉMARRAGE
// ════════════════════════════════════════════════════════════
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅  SkillCheck API démarrée sur http://localhost:${PORT}`));
