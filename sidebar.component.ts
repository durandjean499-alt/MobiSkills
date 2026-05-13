import { Component, computed } from '@angular/core';
import { Router }               from '@angular/router';
import { AppService }           from '../../services/app.service';
import { ROLE_LABELS, UserRole } from '../../models';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
  ROLE_LABELS = ROLE_LABELS;

  navItems = [
    { label: 'Compétences & référentiels', route: '/competences', section: 'Référentiel', minRole: 'collab'   },
    { label: 'Utilisateurs',               route: '/users',       section: null,          minRole: 'manager'  },
    { label: 'Tableau de bord',            route: '/dashboard',   section: 'Campagnes',   minRole: 'manager'  },
    { label: 'Nouvelle campagne',          route: '/campagne',    section: null,          minRole: 'manager'  },
    { label: 'Paramètres',                 route: '/settings',    section: 'Administration', minRole: 'manager' }
  ];

  constructor(public svc: AppService, public router: Router) {}

  get roleClass(): string { return 'sb-role role-' + this.svc.currentRole(); }
  get roleDotClass(): string { return 'role-dot'; }

  canAccess(minRole: string): boolean {
    if (minRole === 'collab') return true;
    if (minRole === 'manager') return this.svc.isManager();
    return this.svc.isAdmin();
  }

  navigate(route: string, minRole: string): void {
    if (!this.canAccess(minRole)) return;
    this.router.navigate([route]);
  }

  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(route + '/');
  }
}
