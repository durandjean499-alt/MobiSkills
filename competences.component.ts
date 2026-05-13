import { Component, OnInit } from '@angular/core';
import { AppService }         from '../../services/app.service';
import { Theme, LEVELS, LEVEL_CLASSES, REFERENTIELS } from '../../models';
import * as XLSX              from 'xlsx';

@Component({
  selector:    'app-competences',
  templateUrl: './competences.component.html'
})
export class CompetencesComponent implements OnInit {
  LEVELS      = LEVELS;
  LEVEL_CLASSES = LEVEL_CLASSES;
  REFERENTIELS  = REFERENTIELS;

  // Formulaire nouvelle thématique
  showForm = false;
  form = { ref: '', sd: '', name: '', def: '' };
  errors = { ref: false, name: false };

  // Import Excel
  importStatus  = '';
  importResult: { ok: string[]; errors: string[] } | null = null;

  constructor(public svc: AppService) {}

  ngOnInit(): void {
    if (!this.svc.themes$.value.length) {
      this.svc.loadThemes().subscribe();
    }
  }

  // ── Filtres ───────────────────────────────────────────────
  get themes(): Theme[] { return this.svc.filteredThemes; }
  get refs(): string[]  { return this.svc.availableRefs; }

  setFilter(ref: string): void { this.svc.activeFilter.set(ref); }
  isFilterActive(ref: string): boolean { return this.svc.activeFilter() === ref; }

  // ── Thématique : accordéon ────────────────────────────────
  toggle(t: Theme): void { this.svc.toggleThemeOpen(t.id); }

  // ── Onglets niveaux ───────────────────────────────────────
  setLevel(t: Theme, li: number): void { this.svc.setThemeLevel(t.id, li); }

  levelTabClass(t: Theme, li: number): string {
    const base = 'tab-level';
    if (t.activeLevel !== li) return base;
    return base + ' tab-' + LEVEL_CLASSES[li] + ' sel';
  }

  defTabClass(t: Theme): string {
    return 'tab-def' + (t.activeLevel === -1 ? ' sel' : '');
  }

  // ── Définition ────────────────────────────────────────────
  editDef(t: Theme):   void { if (this.svc.isAdmin()) this.svc.setThemeEditing(t.id, true); }
  cancelDef(t: Theme): void { this.svc.setThemeEditing(t.id, false); }

  saveDef(t: Theme, val: string): void {
    this.svc.updateTheme(t.id, { def: val }).subscribe(() =>
      this.svc.setThemeEditing(t.id, false)
    );
  }

  // ── Critères ──────────────────────────────────────────────
  newCrit: Record<number, string> = {};

  addCrit(t: Theme): void {
    const txt = (this.newCrit[t.id] || '').trim();
    if (!txt || t.activeLevel === undefined || t.activeLevel < 0) return;
    this.svc.addCriteria(t.id, t.activeLevel!, txt).subscribe(() => {
      this.newCrit[t.id] = '';
    });
  }

  removeCrit(t: Theme, ci: number): void {
    if (!this.svc.isAdmin()) return;
    this.svc.removeCriteria(t.id, t.activeLevel!, ci).subscribe();
  }

  // ── Suppression ───────────────────────────────────────────
  askDelete(t: Theme):    void { this.svc.setThemeDelConfirm(t.id, true);  }
  cancelDelete(t: Theme): void { this.svc.setThemeDelConfirm(t.id, false); }

  confirmDelete(t: Theme): void {
    this.svc.deleteTheme(t.id).subscribe();
    this.svc.activeFilter.set('Tous');
  }

  // ── Formulaire nouvelle thématique ───────────────────────
  toggleForm(): void {
    this.showForm = !this.showForm;
    if (this.showForm) {
      this.form   = { ref: '', sd: '', name: '', def: '' };
      this.errors = { ref: false, name: false };
    }
  }

  submitTheme(): void {
    this.errors.ref  = !this.form.ref.trim();
    this.errors.name = !this.form.name.trim();
    if (this.errors.ref || this.errors.name) return;
    this.svc.createTheme(this.form).subscribe(() => {
      this.showForm = false;
      this.svc.activeFilter.set('Tous');
    });
  }

  // ── Import Excel ──────────────────────────────────────────
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (!file) return;
    this.importStatus = 'Lecture…';
    this.importResult = null;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb   = XLSX.read(new Uint8Array(e.target!.result as ArrayBuffer), { type: 'array' });
        const rows = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });

        const hdrs = (rows[0] as string[]).map((h: string) => String(h).toLowerCase().trim());
        const find = (keys: string[]) => hdrs.findIndex(h => keys.some(k => h.includes(k)));

        const C = {
          ref: find(['référentiel', 'referentiel', 'type de référentiel']),
          sd:  find(['sous-domaine', 'sousdomaine']),
          nom: find(['thématiques', 'thematiques', 'nom']),
          def: find(['définition', 'definition']),
          nm:  find(['non-maitrisé', 'non-maîtrisé']),
          pm:  find(['débutant', 'partiellement']),
          m:   find(['intermédiaire', 'intermediaire']),
          ex:  find(['expert'])
        };

        const imported: string[] = [], errors: string[] = [];
        const splitCrit = (v: any) => String(v || '').split('\n').map(l => l.replace(/^[\s\-•*]+/, '').trim()).filter(l => l.length >= 3);

        for (let i = 1; i < rows.length; i++) {
          const row = rows[i] as any[];
          const nom = C.nom >= 0 ? String(row[C.nom] || '').trim() : '';
          const ref = C.ref >= 0 ? String(row[C.ref] || '').trim() : '';
          if (!nom) continue;
          if (!ref) { errors.push(`Ligne ${i + 1} : référentiel manquant pour "${nom}".`); continue; }

          this.svc.createTheme({
            ref, name: nom,
            sd:  C.sd  >= 0 ? String(row[C.sd]  || '').trim() : '',
            def: C.def >= 0 ? String(row[C.def] || '').trim() : '',
            crit: [
              splitCrit(C.nm >= 0 ? row[C.nm] : ''),
              splitCrit(C.pm >= 0 ? row[C.pm] : ''),
              splitCrit(C.m  >= 0 ? row[C.m]  : ''),
              splitCrit(C.ex >= 0 ? row[C.ex] : '')
            ]
          }).subscribe();
          imported.push(nom);
        }
        this.importStatus = '';
        this.importResult = { ok: imported, errors };
      } catch (err: any) {
        this.importStatus = '';
        this.importResult = { ok: [], errors: ['Erreur : ' + err.message] };
      }
      input.value = '';
    };
    reader.readAsArrayBuffer(file);
  }

  downloadTemplate(): void {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['Type de référentiel', 'Sous-domaine', 'Thématiques', 'Définition', 'Non-maîtrisé', 'Débutant', 'Intermédiaire', 'Expert']
    ]);
    ws['!cols'] = [22, 30, 20, 45, 45, 45, 45, 45].map(wch => ({ wch }));
    XLSX.utils.book_append_sheet(wb, ws, 'Thématiques');
    XLSX.writeFile(wb, 'Modele_Import_Thematiques_SkillCheck.xlsx');
  }
}
