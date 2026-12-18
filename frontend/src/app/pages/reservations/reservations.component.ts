
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../../core/services/api.service';
import { Reservation } from '../../core/models/reservation.model';
import { Workstation } from '../../core/models/workstation.model';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule],

  template: `
    <section class="page-container">

      <div class="page-header">
        <div>
          <h1>Réservations</h1>
          <p>Réservez un poste de travail à Paris République.</p>
        </div>

        <button
          type="button"
          class="refresh-button"
          (click)="loadReservations()"
          [disabled]="isLoading">
          Actualiser
        </button>
      </div>

      <!-- FORMULAIRE DE RECHERCHE -->

      <section class="form-card">

        <h2>Nouvelle réservation</h2>

        <p class="form-description">
          Sélectionnez votre date et votre créneau horaire
          pour rechercher les postes disponibles.
        </p>

        <div class="form-grid">

          <div class="form-group">
            <label for="reservationDate">Date</label>

            <input
              id="reservationDate"
              type="date"
              [(ngModel)]="reservationDate"
              [min]="today"
            />
          </div>

          <div class="form-group">
            <label for="startTime">Heure de début</label>

            <input
              id="startTime"
              type="time"
              [(ngModel)]="startTime"
            />
          </div>

          <div class="form-group">
            <label for="endTime">Heure de fin</label>

            <input
              id="endTime"
              type="time"
              [(ngModel)]="endTime"
            />
          </div>

        </div>

        <div *ngIf="formError" class="error" role="alert">
          {{ formError }}
        </div>

        <button
          type="button"
          class="primary-button"
          (click)="searchAvailableWorkstations()"
          [disabled]="isSearching">

          {{ isSearching
            ? 'Recherche en cours...'
            : 'Rechercher les postes disponibles' }}

        </button>

      </section>

      <!-- POSTES DISPONIBLES -->

      <section class="results-section"
               *ngIf="hasSearched">

        <h2>Postes disponibles</h2>

        <div *ngIf="isSearching" role="status" class="loading">
          Recherche des postes disponibles...
        </div>

        <div *ngIf="!isSearching && availableWorkstations.length === 0"
             class="empty-message">
          Aucun poste disponible pour ce créneau.
          Essayez un autre horaire.
        </div>

        <div class="workstations-grid"
             *ngIf="!isSearching && availableWorkstations.length > 0">

          <article
            class="workstation-card"
            *ngFor="let workstation of availableWorkstations">

            <div class="card-header">
              <span class="workstation-code">
                {{ workstation.code }}
              </span>

              <span class="available-badge">
                Disponible
              </span>
            </div>

            <h3>{{ workstation.code }}</h3>

            <p>
              Zone :
              {{ workstation.zone?.name || 'Non renseignée' }}
            </p>

            <button
              type="button"
              class="reserve-button"
              (click)="selectWorkstation(workstation)">

              {{ selectedWorkstation?.id === workstation.id
                ? 'Poste sélectionné'
                : 'Réserver ce poste' }}

            </button>

          </article>

        </div>

      </section>

      <!-- CONFIRMATION -->

      <section class="confirmation-card"
               *ngIf="selectedWorkstation">

        <h2>Confirmer la réservation</h2>

        <p>
          Poste sélectionné :
          <strong>{{ selectedWorkstation.code }}</strong>
        </p>

        <p>
          Date : {{ reservationDate }}
        </p>

        <p>
          Horaire : {{ startTime }} - {{ endTime }}
        </p>

        <button
          type="button"
          class="primary-button"
          (click)="createReservation()"
          [disabled]="isCreating">

          {{ isCreating
            ? 'Réservation en cours...'
            : 'Confirmer ma réservation' }}

        </button>

        <button
          type="button"
          class="cancel-selection-button"
          (click)="selectedWorkstation = null">

          Annuler la sélection

        </button>

      </section>

      <div *ngIf="successMessage"
           class="success-message"
           role="status">
        {{ successMessage }}
      </div>

      <div *ngIf="errorMessage"
           class="error"
           role="alert">
        {{ errorMessage }}
      </div>

      <!-- MES RESERVATIONS -->

      <section class="reservations-section">

        <div class="section-header">
          <div>
            <h2>Mes réservations</h2>
            <p>Consultez et gérez vos réservations.</p>
          </div>
        </div>

        <div *ngIf="isLoading" class="loading" role="status">
          Chargement des réservations...
        </div>

        <div *ngIf="!isLoading && reservations.length === 0"
             class="empty-message">
          Vous n'avez aucune réservation pour le moment.
        </div>

        <div class="reservations-list"
             *ngIf="!isLoading && reservations.length > 0">

          <article
            class="reservation-card"
            *ngFor="let reservation of reservations">

            <div class="reservation-info">

              <h3>
                Réservation #{{ reservation.id }}
              </h3>

              <p>
                Poste :
                {{ reservation.workstation?.code
                    || 'Poste #' + reservation.workstationId }}
              </p>

              <p>
                Début : {{ reservation.startAt | date:'dd/MM/yyyy HH:mm' }}
              </p>

              <p>
                Fin : {{ reservation.endAt | date:'dd/MM/yyyy HH:mm' }}
              </p>

            </div>

            <div class="reservation-actions">

              <span
                class="status-badge"
                [class.confirmed]="reservation.status === 'CONFIRMED'"
                [class.cancelled]="reservation.status === 'CANCELLED'"
                [class.completed]="reservation.status === 'COMPLETED'">

                {{ getStatusLabel(reservation.status) }}

              </span>

              <button
                *ngIf="reservation.status === 'CONFIRMED'"
                type="button"
                class="cancel-button"
                (click)="cancelReservation(reservation.id)">

                Annuler

              </button>

            </div>

          </article>

        </div>

      </section>

    </section>
  `,

  styles: [`
    .page-container {
      padding: 30px;
    }

    .page-header,
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      margin-bottom: 25px;
    }

    h1 { margin-bottom: 8px; }

    .page-header p,
    .section-header p,
    .form-description {
      color: #748397;
    }

    h2 { margin-bottom: 15px; }

    .form-card,
    .confirmation-card {
      background: white;
      border: 1px solid #e5ebf0;
      border-radius: 12px;
      padding: 25px;
      margin-bottom: 30px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin: 25px 0;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    label {
      font-weight: 600;
    }

    input {
      padding: 12px;
      border: 1px solid #e5ebf0;
      border-radius: 8px;
      font: inherit;
    }

    button {
      padding: 11px 18px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font: inherit;
    }

    button:disabled {
      opacity: .6;
      cursor: wait;
    }

    .primary-button,
    .reserve-button {
      background: #183b56;
      color: white;
    }

    .refresh-button {
      background: #eaf0f5;
      color: #183b56;
    }

    .results-section,
    .reservations-section {
      margin-bottom: 35px;
    }

    .workstations-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 20px;
    }

    .workstation-card,
    .reservation-card {
      background: white;
      border: 1px solid #e5ebf0;
      border-radius: 12px;
      padding: 22px;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
    }

    .workstation-code {
      font-weight: bold;
      color: #183b56;
    }

    .available-badge,
    .confirmed {
      background: #e5f5ed;
      color: #16845b;
    }

    .available-badge,
    .status-badge {
      padding: 6px 10px;
      border-radius: 20px;
      font-size: 12px;
    }

    .reserve-button {
      width: 100%;
      margin-top: 15px;
    }

    .confirmation-card {
      border-left: 4px solid #18a999;
    }

    .confirmation-card p {
      margin: 12px 0;
    }

    .cancel-selection-button {
      margin-left: 10px;
      background: #eaf0f5;
      color: #183b56;
    }

    .reservations-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .reservation-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }

    .reservation-info p {
      color: #748397;
      margin-top: 8px;
    }

    .reservation-actions {
      display: flex;
      align-items: center;
      flex-direction: column;
      gap: 12px;
    }

    .cancelled {
      background: #fcebed;
      color: #c03945;
    }

    .completed {
      background: #eaf0f5;
      color: #526579;
    }

    .cancel-button {
      background: #fcebed;
      color: #c03945;
    }

    .success-message {
      background: #e5f5ed;
      color: #16845b;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
    }

    .error {
      color: #c03945;
      padding: 15px;
    }

    .loading,
    .empty-message {
      color: #748397;
      padding: 20px;
    }

    @media (max-width: 700px) {
      .page-container { padding: 15px; }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .page-header,
      .reservation-card {
        align-items: flex-start;
        flex-direction: column;
      }

      .reservation-actions {
        align-items: flex-start;
      }
    }
  `]
})

export class ReservationsComponent implements OnInit {

  reservations: Reservation[] = [];
  availableWorkstations: Workstation[] = [];

  selectedWorkstation: Workstation | null = null;

  today = this.getToday();

  reservationDate = '';
  startTime = '';
  endTime = '';

  isLoading = false;
  isSearching = false;
  isCreating = false;

  hasSearched = false;

  errorMessage = '';
  formError = '';
  successMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  getToday(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadReservations(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    this.apiService.getMyReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Erreur chargement réservations :', error);

        this.errorMessage =
          `Impossible de charger les réservations. Erreur HTTP : ${error.status || 'inconnue'}.`;

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  searchAvailableWorkstations(): void {
    this.formError = '';
    this.errorMessage = '';
    this.successMessage = '';
    this.selectedWorkstation = null;

    if (!this.reservationDate || !this.startTime || !this.endTime) {
      this.formError = 'Veuillez renseigner la date et les deux horaires.';
      return;
    }

    const startAt = `${this.reservationDate}T${this.startTime}:00`;
    const endAt = `${this.reservationDate}T${this.endTime}:00`;

    const start = new Date(startAt);
    const end = new Date(endAt);

    if (start <= new Date()) {
      this.formError = 'La date et l’heure de début doivent être dans le futur.';
      return;
    }

    if (end <= start) {
      this.formError = 'L’heure de fin doit être après l’heure de début.';
      return;
    }

    this.isSearching = true;
    this.hasSearched = true;
    this.availableWorkstations = [];

    this.cdr.detectChanges();

    this.apiService.getAvailableWorkstations(startAt, endAt).subscribe({
      next: (data) => {
        this.availableWorkstations = data;
        this.isSearching = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Erreur recherche disponibilité :', error);

        this.formError =
          `Impossible de rechercher les postes. Erreur HTTP : ${error.status || 'inconnue'}.`;

        this.isSearching = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectWorkstation(workstation: Workstation): void {
    this.selectedWorkstation = workstation;
    this.successMessage = '';
    this.formError = '';
  }

  createReservation(): void {
    if (!this.selectedWorkstation) {
      return;
    }

    const startAt = `${this.reservationDate}T${this.startTime}:00`;
    const endAt = `${this.reservationDate}T${this.endTime}:00`;

    this.isCreating = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.detectChanges();

    this.apiService.createReservation(
      this.selectedWorkstation.id,
      startAt,
      endAt
    ).subscribe({
      next: (reservation) => {
        console.log('Réservation créée :', reservation);

        this.successMessage =
          `Votre réservation du poste ${this.selectedWorkstation?.code} a été créée avec succès.`;

        this.selectedWorkstation = null;
        this.availableWorkstations = [];
        this.hasSearched = false;

        this.isCreating = false;

        this.loadReservations();
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Erreur création réservation :', error);

        this.errorMessage =
          error.error?.message ||
          `Impossible de créer la réservation. Erreur HTTP : ${error.status || 'inconnue'}.`;

        this.isCreating = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelReservation(id: number): void {
    const confirmed = window.confirm(
      'Voulez-vous vraiment annuler cette réservation ?'
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.apiService.cancelReservation(id).subscribe({
      next: () => {
        this.successMessage = 'La réservation a été annulée.';
        this.loadReservations();
      },

      error: (error) => {
        console.error('Erreur annulation :', error);

        this.errorMessage =
          error.error?.message ||
          `Impossible d'annuler la réservation. Erreur HTTP : ${error.status || 'inconnue'}.`;

        this.cdr.detectChanges();
      }
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'CONFIRMED':
        return 'Confirmée';
      case 'CANCELLED':
        return 'Annulée';
      case 'COMPLETED':
        return 'Terminée';
      default:
        return status;
    }
  }
}
