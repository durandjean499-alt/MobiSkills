import { Component, OnInit } from '@angular/core';
import { AppService }         from '../../services/app.service';
import { Campagne, User }     from '../../models';

@Component({
  selector:    'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  dashRespFilter = 'Tous';

  constructor(public svc: AppService) {}

  ngOnInit(): void {
    this.svc.loadCampagnes().subscribe();
    this.svc.loadStats().subscribe();
    if (!this.svc.users$.value.length) this.svc.loadUsers().subscribe();
  }

  get stats() { return this.svc.stats$.value; }

  get filteredCampagnes(): Campagne[] {
    let list = this.svc.campagnes$.value;
    if (this.svc.dashFilter() !== 'Tous') list = list.filter(c => c.ref === this.svc.dashFilter());
    if (this.dashRespFilter !== 'Tous')   list = list.filter(c => c.responsableId === this.dashRespFilter);
    return list;
  }

  get dashRefs(): string[] {
    return [...new Set(this.svc.campagnes$.value.map(c => c.ref))].filter(Boolean);
  }

  get dashResps(): User[] {
    const ids = [...new Set(this.svc.campagnes$.value.map(c => c.responsableId))];
    return ids.map(id => this.svc.getUserById(id)!).filter(Boolean);
  }

  setDashFilter(ref: string): void { this.svc.dashFilter.set(ref); }
  setDashResp(uid: string):   void { this.dashRespFilter = uid; }

  progressPct(c: Campagne): number {
    if (!c.collaborateurs.length) return 0;
    const done = c.collaborateurs.filter(uid => (c.progres[uid]?.statut) === 'termine').length;
    return Math.round(done / c.collaborateurs.length * 100);
  }

  getUserName(uid: string): string {
    const u = this.svc.getUserById(uid);
    return u ? `${u.prenom} ${u.nom}` : uid;
  }

  getUserEmail(uid: string): string {
    return this.svc.getUserById(uid)?.email || '';
  }

  statusClass(statut: string): string {
    return statut === 'termine' ? 'badge-green' : 'badge-blue';
  }

  toggle(c: Campagne): void { this.svc.toggleCampOpen(c.id); }
  askDelete(c: Campagne):     void { this.svc.setCampDelConfirm(c.id, true);  }
  cancelDelete(c: Campagne):  void { this.svc.setCampDelConfirm(c.id, false); }
  confirmDelete(c: Campagne): void { this.svc.deleteCampagne(c.id).subscribe(); }

  relancer(uid: string): void {
    alert('Relance envoyée à ' + this.getUserName(uid) + ' (à connecter via Power Automate).');
  }
}
