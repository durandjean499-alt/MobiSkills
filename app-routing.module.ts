import { NgModule }             from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CompetencesComponent } from './pages/competences/competences.component';
import { UsersComponent }       from './pages/users/users.component';
import { DashboardComponent }   from './pages/dashboard/dashboard.component';
import { CampagneComponent }    from './pages/campagne/campagne.component';
import { SettingsComponent }    from './pages/settings/settings.component';

const routes: Routes = [
  { path: '',              redirectTo: 'competences', pathMatch: 'full' },
  { path: 'competences',  component: CompetencesComponent },
  { path: 'users',        component: UsersComponent      },
  { path: 'dashboard',    component: DashboardComponent  },
  { path: 'campagne',     component: CampagneComponent   },
  { path: 'settings',     component: SettingsComponent   },
  { path: '**',           redirectTo: 'competences'      }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
