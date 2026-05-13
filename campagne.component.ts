import { Component, OnInit } from '@angular/core';
import { Router }             from '@angular/router';
import { AppService }         from '../../services/app.service';
import { CampagneForm, Theme, User } from '../../models';

const DEFAULT_MSG =
  'Bonjour {{collaborateurNom}},\n\n' +
  'Vous êtes invité(e) à vous auto-positionner sur {{nbThematiques}} thématique(s) ' +
  'sélectionnée(s) par votre responsable, {{responsableNom}}, dans le(s) référentiel(s) ' +
  '« {{referentiel}} ».\n\n' +
  'Pour chaque thématique, choisissez le niveau qui correspond le mieux à votre maîtrise ' +
  'réelle parmi : Non-maîtrisé, Débutant, Intermédiaire, Expert.\n\n' +
  'Thématiques à évaluer :\n{{listeThematiques}}\n' +
  'Les données renseignées seront consultables uniquement par vous-même, ' +
  'vos responsables managériaux et vos interlocuteurs RH.';

@Component({
  selector:    'app-campagne',
  templateUrl: './campagne.component.html'
})
export class CampagneComponent implements OnInit {
  form: CampagneForm = {
    nom: '', ref: '', responsableId: '', messageIntro: DEFAULT_MSG,
    thematiques: [], collaborateurs: [], _search: ''
  };

  msgLength = DEFAULT_MSG.length;

  constructor(public svc: AppService, private router: Router) {}

  ngOnInit(): void {
    if (!this.svc.themes$.value.length) this.svc.loadThemes().subscribe();
    if (!this.svc.users$.value.length)  this.svc.loadUsers().subscribe();
  }

  get themes(): Theme[] {
    const s = this.form._search.toLowerCase();
    return s ? this.svc.themes$.value.filter(t => t.name.toLowerCase().includes(s))
             : this.svc.themes$.value;
  }

  get admins(): User[]  { return this.svc.managers; }
  get collabs(): User[] { return this.svc.collabs;  }

  // Grouper thématiques par référentiel
  get groupedThemes(): { ref: string; items: Theme[] }[] {
    const map = new Map<string, Theme[]>();
    this.themes.forEach(t => {
      if (!map.has(t.ref)) map.set(t.ref, []);
      map.get(t.ref)!.push(t);
    });
    return Array.from(map.entries()).map(([ref, items]) => ({ ref, items }));
  }

  isThemeChecked(id: number): boolean  { return this.form.thematiques.includes(id); }
  isCollabChecked(uid: string): boolean { return this.form.collaborateurs.includes(uid); }
  isThemeDisabled(id: number): boolean  { return !this.isThemeChecked(id) && this.form.thematiques.length >= 10; }
  isCollabDisabled(uid: string): boolean { return !this.isCollabChecked(uid) && this.form.collaborateurs.length >= 25; }

  toggleTheme(id: number, checked: boolean): void {
    if (checked && this.form.thematiques.length < 10) this.form.thematiques = [...this.form.thematiques, id];
    else this.form.thematiques = this.form.thematiques.filter(x => x !== id);
  }

  toggleCollab(uid: string, checked: boolean): void {
    if (checked && this.form.collaborateurs.length < 25) this.form.collaborateurs = [...this.form.collaborateurs, uid];
    else this.form.collaborateurs = this.form.collaborateurs.filter(x => x !== uid);
  }

  onMessageInput(val: string): void {
    if (val.length > 2000) val = val.slice(0, 2000);
    this.form.messageIntro = val;
    this.msgLength = val.length;
  }

  insertVar(v: string): void {
    const ta = document.getElementById('c-message') as HTMLTextAreaElement;
    if (!ta) return;
    const s = ta.selectionStart, e = ta.selectionEnd;
    const nv = ta.value.slice(0, s) + v + ta.value.slice(e);
    if (nv.length > 2000) return;
    this.form.messageIntro = nv;
    this.msgLength = nv.length;
    setTimeout(() => { ta.selectionStart = ta.selectionEnd = s + v.length; ta.focus(); });
  }

  get canPublish(): boolean {
    return !!(this.form.nom.trim() && this.form.responsableId &&
              this.form.thematiques.length && this.form.collaborateurs.length);
  }

  publish(): void {
    if (!this.canPublish) return alert('Complétez tous les champs obligatoires.');
    this.svc.publishCampagne(this.form).subscribe({
      next: (c) => {
        alert(`Campagne « ${c.nom} » publiée — ${c.collaborateurs.length} collaborateur(s).`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => alert(err.error?.error || 'Erreur lors de la publication.')
    });
  }
}
