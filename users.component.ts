import { Component, OnInit } from '@angular/core';
import { AppService }         from '../../services/app.service';
import { User, UserRole, ROLE_LABELS } from '../../models';
import * as XLSX              from 'xlsx';

@Component({
  selector:    'app-users',
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit {
  ROLE_LABELS = ROLE_LABELS;

  showForm = false;
  form = { prenom: '', nom: '', email: '', role: 'collab' as UserRole };

  importStatus  = '';
  importResult: { ok: string[]; errors: string[] } | null = null;

  constructor(public svc: AppService) {}

  ngOnInit(): void {
    if (!this.svc.users$.value.length) {
      this.svc.loadUsers().subscribe();
    }
  }

  get users(): User[] { return this.svc.users$.value; }

  avatarClass(role: UserRole): string {
    return 'avatar av-' + role;
  }

  initials(u: User): string {
    return ((u.prenom[0] || '') + (u.nom[0] || '')).toUpperCase();
  }

  badgeClass(role: UserRole): string {
    return 'badge ' + (role === 'admin' ? 'badge-blue' : role === 'manager' ? 'badge-purple' : 'badge-gray');
  }

  // ── CRUD ─────────────────────────────────────────────────
  changeRole(userId: string, event: Event): void {
    if (!this.svc.isAdmin()) return;
    const role = (event.target as HTMLSelectElement).value as UserRole;
    this.svc.changeUserRole(userId, role).subscribe();
  }

  removeUser(userId: string): void {
    this.svc.deleteUser(userId).subscribe();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (this.showForm) this.form = { prenom: '', nom: '', email: '', role: 'collab' };
  }

  submitUser(): void {
    if (!this.form.prenom || !this.form.nom || !this.form.email) {
      return alert('Complétez tous les champs obligatoires.');
    }
    if (!this.form.email.includes('@')) return alert('Adresse e-mail invalide.');
    this.svc.createUser(this.form).subscribe({
      next: () => { this.showForm = false; },
      error: (err) => alert(err.error?.error || 'Erreur lors de la création.')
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
          nom:    find(['nom']),
          prenom: find(['prénom', 'prenom']),
          email:  find(['e-mail', 'email', 'adresse']),
          role:   find(['statut', 'rôle', 'role'])
        };

        const importRows = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i] as any[];
          importRows.push({
            nom:    C.nom    >= 0 ? String(row[C.nom]    || '').trim() : '',
            prenom: C.prenom >= 0 ? String(row[C.prenom] || '').trim() : '',
            email:  C.email  >= 0 ? String(row[C.email]  || '').trim() : '',
            role:   C.role   >= 0 ? String(row[C.role]   || '').trim() : 'Collaborateur'
          });
        }

        this.svc.importUsers(importRows).subscribe({
          next: (result) => {
            this.importStatus = '';
            this.importResult = {
              ok:     result.imported.map(u => `${u.prenom} ${u.nom}`),
              errors: result.errors
            };
          },
          error: (err) => {
            this.importStatus = '';
            this.importResult = { ok: [], errors: [err.error?.error || 'Erreur import'] };
          }
        });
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
      ['Nom', 'Prénom', 'Adresse e-mail', 'Statut'],
      ['Durand', 'Jean', 'durand.j@mobipolis.fr', 'Collaborateur'],
      ['Martin', 'Sophie', 'martin.s@mobipolis.fr', 'Manager']
    ]);
    ws['!cols'] = [20, 15, 30, 18].map(wch => ({ wch }));
    XLSX.utils.book_append_sheet(wb, ws, 'Utilisateurs');
    XLSX.writeFile(wb, 'Modele_Import_Utilisateurs_SkillCheck.xlsx');
  }
}
