import { Component, OnInit } from '@angular/core';
import { AppService }        from './services/app.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  constructor(public svc: AppService) {}

  ngOnInit(): void {
    // Chargement initial de toutes les données depuis l'API
    this.svc.init();
  }
}
