
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApiService } from '../../core/services/api.service';
import { Reservation } from '../../core/models/reservation.model';
import { Workstation } from '../../core/models/workstation.model';
import { OccupancyHistory } from '../../core/models/occupancy-history.model';

@Component({
  selector: 'app-occupancy',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="occupancy-page">

      <div class="page-header">
        <div>
          <h1>Suivi de l'occupation</h1>
          <p>Consultez l'état actuel des postes, les réservations et leur historique.</p>
        </div>

        <button class="refresh-button" (click)="loadData()">
          Actualiser
        </button>
      </div>

      <div *ngIf="isLoading" class="message">
        Chargement des données...
      </div>

      <div *ngIf="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <ng-container *ngIf="!isLoading">

        <!-- INDICATEURS -->
        <div class="stats-grid">

          <div class="stat-card">
            <span class="stat-label">Nombre total de postes</span>
            <strong>{{ totalCount }}</strong>
          </div>

          <div class="stat-card occupied">
            <span class="stat-label">Postes occupés actuellement</span>
            <strong>{{ occupiedCount }}</strong>
          </div>

          <div class="stat-card reserved">
            <span class="stat-label">Postes réservés</span>
            <strong>{{ reservedCount }}</strong>
          </div>

          <div class="stat-card available">
            <span class="stat-label">Postes sans occupation actuelle</span>
            <strong>{{ availableCount }}</strong>
          </div>

        </div>

        <!-- OCCUPATION ACTUELLE -->
        <section class="content-card">
          <h2>Occupation actuelle</h2>
          <p class="section-description">
            Liste des réservations en cours à cet instant.
          </p>

          <div *ngIf="currentOccupancy.length === 0" class="empty-message">
            Aucun poste n'est actuellement occupé.
          </div>

          <div class="table-container" *ngIf="currentOccupancy.length > 0">
            <table>
              <thead>
                <tr>
                  <th>Poste</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Statut</th>
                </tr>
              </thead>

              <tbody>
                <tr *ngFor="let reservation of currentOccupancy">
                  <td>{{ getWorkstationName(reservation) }}</td>
                  <td>{{ reservation.startAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td>{{ reservation.endAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td><span class="status-badge occupied-badge">Occupé</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- RESERVATIONS A VENIR -->
        <section class="content-card">
          <h2>Réservations à venir</h2>
          <p class="section-description">
            Réservations confirmées dont l'heure de début n'est pas encore arrivée.
          </p>

          <div *ngIf="upcomingReservations.length === 0" class="empty-message">
            Aucune réservation à venir.
          </div>

          <div class="table-container" *ngIf="upcomingReservations.length > 0">
            <table>
              <thead>
                <tr>
                  <th>Poste</th>
                  <th>Date de début</th>
                  <th>Date de fin</th>
                  <th>Statut</th>
                </tr>
              </thead>

              <tbody>
                <tr *ngFor="let reservation of upcomingReservations">
                  <td>{{ getWorkstationName(reservation) }}</td>
                  <td>{{ reservation.startAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td>{{ reservation.endAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td><span class="status-badge upcoming-badge">Confirmée</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- HISTORIQUE -->
        <section class="content-card">
          <h2>Historique des occupations</h2>
          <p class="section-description">
            Retrouvez les événements de réservation et d'annulation.
          </p>

          <div *ngIf="occupancyHistory.length === 0" class="empty-message">
            Aucun événement enregistré pour le moment.
          </div>

          <div class="table-container" *ngIf="occupancyHistory.length > 0">
            <table>
              <thead>
                <tr>
                  <th>Poste</th>
                  <th>Événement</th>
                  <th>Date et heure</th>
                  <th>Réservation</th>
                </tr>
              </thead>

              <tbody>
                <tr *ngFor="let event of occupancyHistory">
                  <td>{{ event.workstation?.code || 'Poste inconnu' }}</td>

                  <td>
                    <span
                      class="event-badge"
                      [class.cancelled]="event.eventType === 'CANCELLED'">
                      {{ getEventLabel(event.eventType) }}
                    </span>
                  </td>

                  <td>{{ event.eventAt | date:'dd/MM/yyyy HH:mm:ss' }}</td>

                  <td>
                    {{ event.reservation?.id ? '#' + event.reservation.id : '-' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

      </ng-container>
    </div>
  `,
  styles: [`
    .occupancy-page {
      padding: 28px;
      color: #263445;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 28px;
    }

    h1 {
      margin: 0 0 8px;
      font-size: 28px;
    }

    .page-header p,
    .section-description {
      color: #718096;
      margin: 0;
    }

    .refresh-button {
      border: none;
      border-radius: 8px;
      background: #3157a4;
      color: white;
      padding: 11px 18px;
      cursor: pointer;
      font-weight: 600;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 28px;
    }

    .stat-card,
    .content-card {
      background: white;
      border: 1px solid #e6eaf0;
      border-radius: 12px;
      padding: 22px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
    }

    .stat-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .stat-label {
      color: #718096;
      font-size: 14px;
    }

    .stat-card strong {
      font-size: 32px;
    }

    .occupied strong {
      color: #d97706;
    }

    .reserved strong {
      color: #3157a4;
    }

    .available strong {
      color: #15966a;
    }

    .content-card {
      margin-bottom: 24px;
    }

    h2 {
      margin: 0 0 8px;
      font-size: 19px;
    }

    .table-container {
      overflow-x: auto;
      margin-top: 20px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th,
    td {
      padding: 14px 12px;
      border-bottom: 1px solid #edf0f4;
      white-space: nowrap;
    }

    th {
      color: #718096;
      font-size: 13px;
      background: #f8fafc;
    }

    .status-badge,
    .event-badge {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: #dcfce7;
      color: #166534;
    }

    .occupied-badge {
      background: #fef3c7;
      color: #92400e;
    }

    .upcoming-badge {
      background: #dbeafe;
      color: #1e40af;
    }

    .event-badge.cancelled {
      background: #fee2e2;
      color: #991b1b;
    }

    .empty-message,
    .message {
      padding: 22px;
      text-align: center;
      color: #718096;
    }

    .error-message {
      background: #fee2e2;
      color: #991b1b;
      padding: 14px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    @media (max-width: 1000px) {
      .stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 700px) {
      .occupancy-page {
        padding: 16px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .page-header {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})
export class OccupancyComponent implements OnInit {

  currentOccupancy: Reservation[] = [];
  occupancyHistory: OccupancyHistory[] = [];
  workstations: Workstation[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  get totalCount(): number {
    return this.workstations.length;
  }

  get occupiedCount(): number {
    const occupiedIds = new Set(
      this.currentOccupancy
        .map(reservation =>
          reservation.workstation?.id ?? reservation.workstationId
        )
        .filter(id => id !== undefined && id !== null)
    );

    return occupiedIds.size;
  }

  get reservedCount(): number {
    const reservedIds = new Set([
      ...this.currentOccupancy.map(r =>
        r.workstation?.id ?? r.workstationId
      ),
      ...this.upcomingReservations.map(r =>
        r.workstation?.id ?? r.workstationId
      )
    ].filter(id => id !== undefined && id !== null));

    return reservedIds.size;
  }

  get availableCount(): number {
    return Math.max(0, this.totalCount - this.occupiedCount);
  }

  get upcomingReservations(): Reservation[] {
    const now = new Date();

    return this.allReservations.filter(reservation =>
      reservation.status === 'CONFIRMED' &&
      new Date(reservation.startAt) > now
    );
  }

  private allReservations: Reservation[] = [];

  getWorkstationName(reservation: Reservation): string {
    return reservation.workstation?.code ||
      'Poste #' + reservation.workstationId;
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    let pendingRequests = 4;

    const finishLoading = (): void => {
      pendingRequests--;

      if (pendingRequests === 0) {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    };

    this.apiService.getWorkstations().subscribe({
      next: data => {
        this.workstations = data;
        finishLoading();
      },
      error: error => {
        console.error('Erreur chargement des postes', error);
        this.showError(error);
        finishLoading();
      }
    });

    this.apiService.getCurrentOccupancy().subscribe({
      next: data => {
        this.currentOccupancy = data;
        finishLoading();
      },
      error: error => {
        console.error('Erreur chargement occupation', error);
        this.showError(error);
        finishLoading();
      }
    });

    this.apiService.getMyReservations().subscribe({
      next: data => {
        this.allReservations = data;
        finishLoading();
      },
      error: error => {
        console.error('Erreur chargement des réservations', error);
        this.showError(error);
        finishLoading();
      }
    });

    this.apiService.getOccupancyHistory().subscribe({
      next: data => {
        this.occupancyHistory = data;
        finishLoading();
      },
      error: error => {
        console.error('Erreur chargement historique', error);
        this.showError(error);
        finishLoading();
      }
    });
  }

  getEventLabel(eventType: string): string {
    switch (eventType) {
      case 'RESERVED':
        return 'Réservation';
      case 'CANCELLED':
        return 'Annulation';
      default:
        return eventType;
    }
  }

  private showError(error: any): void {
    this.errorMessage =
      error?.error?.message ||
      'Impossible de charger les données. Vérifiez que le serveur backend est démarré.';
  }
}
