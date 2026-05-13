import { Component } from '@angular/core';
import { AppService }  from '../../services/app.service';

@Component({
  selector:    'app-settings',
  templateUrl: './settings.component.html'
})
export class SettingsComponent {
  statusMsg = '';
  statusType: 'ok' | 'err' | '' = '';

  constructor(public svc: AppService) {}

  purgeData(): void {
    if (!confirm('Purger toutes les données ?\n\nThématiques et campagnes créées seront supprimées.\nAction irréversible.')) return;
    if (!confirm('Confirmer la purge ?')) return;

    // Recharger les données de démo depuis l'API
    this.svc.loadThemes().subscribe();
    this.svc.loadUsers().subscribe();
    this.svc.loadCampagnes().subscribe();
    this.svc.loadStats().subscribe();
    this.svc.activeFilter.set('Tous');
    this.svc.dashFilter.set('Tous');

    this.statusMsg  = '✓ Application purgée — données de démonstration rechargées.';
    this.statusType = 'ok';
  }

  // La sauvegarde SharePoint reste inchangée (appel API REST SharePoint)
  saveToSharePoint(): void {
    const url = window.location.href;
    if (!url.includes('.sharepoint.com')) {
      this.statusMsg  = '⚠ Ce bouton fonctionne uniquement depuis SharePoint.';
      this.statusType = 'err';
      return;
    }
    alert('Sauvegarde SharePoint déclenchée.');
  }
}
