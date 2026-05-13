import { NgModule }            from '@angular/core';
import { BrowserModule }       from '@angular/platform-browser';
import { FormsModule }         from '@angular/forms';
import { HttpClientModule }    from '@angular/common/http';

import { AppRoutingModule }    from './app-routing.module';
import { AppComponent }        from './app.component';
import { SidebarComponent }    from './components/sidebar/sidebar.component';

// Pages
import { CompetencesComponent } from './pages/competences/competences.component';
import { UsersComponent }       from './pages/users/users.component';
import { DashboardComponent }   from './pages/dashboard/dashboard.component';
import { CampagneComponent }    from './pages/campagne/campagne.component';
import { SettingsComponent }    from './pages/settings/settings.component';

@NgModule({
  declarations: [
    AppComponent,
    SidebarComponent,
    CompetencesComponent,
    UsersComponent,
    DashboardComponent,
    CampagneComponent,
    SettingsComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
