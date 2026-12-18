import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApiService } from '../../core/services/api.service';
import { Workstation } from '../../core/models/workstation.model';
import { Zone } from '../../core/models/zone.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-workstations',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-container">

      <div class="page-header">
        <div>
          <h1>Postes de travail</h1>
          <p>Consultez les postes disponibles dans les différentes zones.</p>
        </div>

        <button
          type="button"
          (click)="loadData()"
          [disabled]="isLoading">
          {{ isLoading ? 'Chargement...' : 'Actualiser' }}
        </button>
      </div>

      <div class="summary-grid">
        <div class="summary-card">
          <span>Total des postes</span>
          <strong>{{ workstations.length }}</strong>
        </div>

        <div class="summary-card">
          <span>Disponibles</span>
          <strong class="available-text">{{ availableCount }}</strong>
        </div>

        <div class="summary-card">
          <span>Indisponibles</span>
          <strong class="unavailable-text">{{ unavailableCount }}</strong>
        </div>
      </div>

      <div class="filter-container">
        <label for="zoneFilter">Filtrer par zone :</label>

        <select
            id="zoneFilter"
            (change)="onZoneChange($any($event.target).value)">
            <option value="all">Toutes les zones</option>
            <option *ngFor="let zone of zones" [value]="zone.id">
              {{ zone.name }}
            </option>
        </select>

  <label for="pmrFilter">Accessibilité :</label>

      <select
        id="pmrFilter"
        (change)="onPmrChange($any($event.target).value)">
        <option value="all">Tous les postes</option>
        <option value="pmr">Accessibles PMR uniquement</option>
      </select>
</div>

      <div *ngIf="isLoading" class="loading" role="status">
        Chargement des postes de travail...
      </div>

      <div *ngIf="errorMessage" class="error" role="alert">
        {{ errorMessage }}
      </div>

      <div
        *ngIf="!isLoading && !errorMessage && filteredWorkstations.length === 0"
        class="empty-message">
        Aucun poste de travail trouvé dans cette zone.
      </div>

      <div class="workstations-grid"
           *ngIf="!isLoading && filteredWorkstations.length > 0">

        <article
          class="workstation-card"
          *ngFor="let workstation of filteredWorkstations">

          <div class="card-top">
            <span class="workstation-code">
              {{ workstation.code }}
            </span>

            <span
              class="status"
              [class.available]="workstation.status === 'AVAILABLE'"
              [class.unavailable]="workstation.status !== 'AVAILABLE'">

              {{ workstation.status === 'AVAILABLE'
                ? 'Disponible'
                : 'Indisponible' }}
            </span>
          </div>

          <h2>{{ workstation.code }}</h2>

            <span
                *ngIf="workstation.accessiblePmr"
                class="pmr-badge">
                ♿ Accessible PMR
            </span>

          <p class="zone-name">
            <strong>Zone :</strong>
            {{ getZoneName(workstation) }}
          </p>

          <div class="card-footer">
            <span>Poste #{{ workstation.id }}</span>
          </div>

        </article>
      </div>

    </section>
  `,

  styles: [`
    .page-container {
      padding: 30px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      margin-bottom: 25px;
    }

    h1 {
      margin-bottom: 8px;
    }

    .page-header p {
      color: #748397;
    }

    button {
      padding: 11px 20px;
      border: none;
      border-radius: 8px;
      background: #183b56;
      color: white;
      cursor: pointer;
    }

    button:disabled {
      opacity: .6;
      cursor: wait;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-bottom: 25px;
    }

    .summary-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      border: 1px solid #e5ebf0;
    }

    .summary-card strong {
      font-size: 28px;
    }

    .available-text {
      color: #16845b;
    }

    .unavailable-text {
      color: #c03945;
    }

    .filter-container {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 25px;
    }

    select {
      padding: 10px 15px;
      border: 1px solid #e5ebf0;
      border-radius: 8px;
      background: white;
      min-width: 200px;
    }

    .workstations-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 20px;
    }

    .workstation-card {
      background: white;
      padding: 22px;
      border-radius: 12px;
      border: 1px solid #e5ebf0;
    }

    .card-top {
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

    .status {
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 12px;
    }

    .available {
      background: #e5f5ed;
      color: #16845b;
    }

    .unavailable {
      background: #fcebed;
      color: #c03945;
    }

    .zone-name {
      color: #748397;
      margin-top: 15px;
    }

    .card-footer {
      border-top: 1px solid #e5ebf0;
      margin-top: 20px;
      padding-top: 15px;
      color: #748397;
      font-size: 13px;
    }

    .loading,
    .empty-message {
      padding: 20px;
      color: #748397;
    }

    .error {
      color: #c03945;
      padding: 15px;
    }

    @media (max-width: 700px) {
      .page-container {
        padding: 15px;
      }

      .summary-grid {
        grid-template-columns: 1fr;
      }

      .page-header {
        align-items: flex-start;
        flex-direction: column;
      }

      .filter-container {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})

export class WorkstationsComponent implements OnInit {

  workstations: Workstation[] = [];
  zones: Zone[] = [];

  filteredWorkstations: Workstation[] = [];

  isLoading = false;
  errorMessage = '';

  selectedZoneId = 'all';
  selectedPmrFilter = 'all';

  onPmrChange(value: string): void {
    this.selectedPmrFilter = value;
    this.applyFilter();
  }

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  get availableCount(): number {
    return this.workstations.filter(
      workstation => workstation.status === 'AVAILABLE'
    ).length;
  }

  get unavailableCount(): number {
    return this.workstations.filter(
      workstation => workstation.status !== 'AVAILABLE'
    ).length;
  }

  loadData(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    console.log('Chargement des zones et des postes...');

    forkJoin({
      zones: this.apiService.getZones(),
      workstations: this.apiService.getWorkstations()
    }).subscribe({
      next: (result) => {
        console.log('Zones reçues :', result.zones);
        console.log('Postes reçus :', result.workstations);

        this.zones = result.zones;
        this.workstations = result.workstations;

        this.applyFilter();

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Erreur lors du chargement :', error);

        this.errorMessage =
          `Impossible de charger les données. Erreur HTTP : ${error.status || 'inconnue'}.`;

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onZoneChange(zoneId: string): void {
    this.selectedZoneId = zoneId;
    this.applyFilter();
  }

  applyFilter(): void {
    this.filteredWorkstations = this.workstations.filter(workstation => {
      const workstationZoneId =
          workstation.zone?.id ?? workstation.zoneId;

      const matchesZone =
          this.selectedZoneId === 'all' ||
          workstationZoneId === Number(this.selectedZoneId);

      const matchesPmr =
          this.selectedPmrFilter === 'all' ||
          (this.selectedPmrFilter === 'pmr' &&
              workstation.accessiblePmr === true);

      return matchesZone && matchesPmr;
    });
  }

  getZoneName(workstation: Workstation): string {
    if (workstation.zone?.name) {
      return workstation.zone.name;
    }

    const zoneId = workstation.zone?.id ?? workstation.zoneId;

    const zone = this.zones.find(z => z.id === zoneId);

    return zone?.name ?? 'Zone non renseignée';
  }
}
