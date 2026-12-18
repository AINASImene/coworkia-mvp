
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

import { Zone } from '../../core/models/zone.model';
import { Workstation } from '../../core/models/workstation.model';
import { Reservation } from '../../core/models/reservation.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styles: [`
    .dashboard {
      padding: 28px;
      color: #243047;
    }

    .welcome {
      margin-bottom: 28px;
    }

    .welcome h1 {
      margin: 0 0 8px;
      font-size: 28px;
      font-weight: 700;
    }

    .welcome p {
      margin: 0;
      color: #64748b;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 18px;
      margin-bottom: 30px;
    }

    .stat-card {
      background: white;
      border: 1px solid #e5eaf1;
      border-radius: 12px;
      padding: 22px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
    }

    .stat-card p {
      margin: 0 0 12px;
      color: #64748b;
      font-size: 14px;
    }

    .stat-card strong {
      font-size: 30px;
      color: #243047;
    }

    .section {
      background: white;
      border: 1px solid #e5eaf1;
      border-radius: 12px;
      padding: 22px;
      margin-bottom: 22px;
    }

    .section h2 {
      margin: 0 0 18px;
      font-size: 19px;
    }

    .reservation-info p {
      margin: 8px 0;
      color: #475569;
    }

    .empty {
      color: #64748b;
      padding: 10px 0;
    }

    .error {
      background: #fff1f2;
      color: #be123c;
      border: 1px solid #fecdd3;
      padding: 14px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .loading {
      padding: 30px;
      color: #64748b;
    }

    @media (max-width: 600px) {
      .dashboard {
        padding: 16px;
      }

      .welcome h1 {
        font-size: 23px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {

  zones: Zone[] = [];
  workstations: Workstation[] = [];
  reservations: Reservation[] = [];

  loading = true;
  error = '';
  authenticated = false;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.loading = true;
    this.error = '';

    this.authenticated = this.authService.isAuthenticated();

    console.log('UTILISATEUR CONNECTE :', this.authenticated);

    const reservationsRequest = this.authenticated
      ? this.api.getMyReservations()
      : of([] as Reservation[]);

    forkJoin({
      zones: this.api.getZones(),
      workstations: this.api.getWorkstations(),
      reservations: reservationsRequest
    }).subscribe({

      next: data => {

        console.log('ZONES RECUES :', data.zones);
        console.log('POSTES RECUS :', data.workstations);
        console.log('MES RESERVATIONS :', data.reservations);

        this.zones = data.zones;
        this.workstations = data.workstations;
        this.reservations = data.reservations;

        this.loading = false;

        console.log('CHARGEMENT TERMINE :', this.loading);

        this.cdr.detectChanges();
      },

      error: error => {

        console.error('ERREUR TABLEAU DE BORD :', error);

        this.error = 'Impossible de charger les données du tableau de bord.';
        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  get totalZones(): number {
    return this.zones.length;
  }

  get totalWorkstations(): number {
    return this.workstations.length;
  }

  get currentReservations(): Reservation[] {

    const now = new Date();

    return this.reservations.filter(reservation =>
      reservation.status === 'CONFIRMED' &&
      new Date(reservation.startAt) <= now &&
      new Date(reservation.endAt) > now
    );
  }

  get upcomingReservations(): Reservation[] {

    const now = new Date();

    return this.reservations
      .filter(reservation =>
        reservation.status === 'CONFIRMED' &&
        new Date(reservation.startAt) > now
      )
      .sort((a, b) =>
        new Date(a.startAt).getTime() -
        new Date(b.startAt).getTime()
      );
  }

  get myReservationsCount(): number {
    return this.reservations.filter(
      reservation => reservation.status === 'CONFIRMED'
    ).length;
  }

  get nextReservation(): Reservation | null {
    return this.upcomingReservations[0] ?? null;
  }

}
