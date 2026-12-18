
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { Zone } from '../../core/models/zone.model';
import { Workstation } from '../../core/models/workstation.model';

@Component({
  selector: 'app-zones',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page-container">

      <div class="page-header">
        <div>
          <h1>Zones de travail</h1>
          <p>Consultez les espaces disponibles à Paris République.</p>
        </div>

        <button
          type="button"
          (click)="loadZones()"
          [disabled]="isLoading">
          {{ isLoading ? 'Chargement...' : 'Actualiser' }}
        </button>
      </div>

      <div class="summary-card">
        <span>Zones enregistrées</span>
        <strong>{{ zones.length }}</strong>
      </div>

      <div *ngIf="isLoading" class="loading" role="status">
        Chargement des zones...
      </div>

      <div *ngIf="errorMessage" class="error" role="alert">
        {{ errorMessage }}
      </div>

      <div
        *ngIf="!isLoading && !errorMessage && zones.length === 0"
        class="empty-message">
        Aucune zone n'a été trouvée.
      </div>

      <div
        class="zones-grid"
        *ngIf="!isLoading && !errorMessage && zones.length > 0">

        <article class="zone-card" *ngFor="let zone of zones">

          <div class="zone-top">
            <span class="zone-code">{{ zone.code }}</span>

            <span
              [class.active]="zone.active"
              [class.inactive]="!zone.active">
              {{ zone.active ? 'Active' : 'Inactive' }}
            </span>
          </div>

          <h2>{{ zone.name }}</h2>

          <p>{{ zone.description }}</p>

          <div class="capacity">
            <strong>{{ zone.capacity }}</strong>
            <span>places au total</span>
          </div>

          <div class="pmr-info">
            <span class="pmr-badge">
              ♿ Accessibilité PMR
            </span>

            <p>
              {{ getPmrCount(zone.id) }}
              poste(s) accessible(s) PMR
            </p>
          </div>

        </article>
      </div>

    </section>
  `,


  styles: [`
    .page-container {
      padding: 30px;
      width: 100%;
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

    .summary-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 25px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: 1px solid #e5ebf0;
    }

    .summary-card strong {
      font-size: 28px;
    }

    /* Grille des zones */
    .zones-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 22px;
      align-items: stretch;
    }

    /* Carte de chaque zone */
    .zone-card {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      min-width: 0;
      background: white;
      padding: 24px;
      border-radius: 12px;
      border: 1px solid #e5ebf0;
      box-shadow: 0 3px 12px rgba(20, 45, 65, 0.035);
    }

    .zone-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }

    .zone-code {
      font-weight: bold;
      color: #183b56;
    }

    .active {
      color: #16845b;
      font-weight: 600;
    }

    .inactive {
      color: #c03945;
      font-weight: 600;
    }

    .zone-card h2 {
      margin: 0 0 10px;
      font-size: 19px;
      overflow-wrap: anywhere;
    }

    .zone-card > p {
      color: #748397;
      line-height: 1.6;
      margin: 0;
    }

    /* Capacité */
    .capacity {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid #e5ebf0;
    }

    .capacity strong {
      font-size: 26px;
      color: #183b56;
    }

    .capacity span {
      color: #748397;
      font-size: 14px;
    }

    /* Accessibilité PMR */
    .pmr-info {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      margin-top: 18px;
      padding: 15px;
      background: #f5f9fd;
      border-radius: 9px;
    }

    .pmr-badge {
      display: inline-block;
      padding: 7px 12px;
      border-radius: 20px;
      background: #e8f3ff;
      color: #155a91;
      font-size: 13px;
      font-weight: 600;
    }

    .pmr-info p {
      margin: 0;
      color: #475569;
      font-size: 14px;
      line-height: 1.5;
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

    @media (max-width: 600px) {
      .page-container {
        padding: 15px;
      }

      .page-header {
        align-items: flex-start;
        flex-direction: column;
      }

      .zones-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
  export class ZonesComponent implements OnInit {

  zones: Zone[] = [];
  workstations: Workstation[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadZones();
  }

  loadZones(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.detectChanges();

    forkJoin({
      zones: this.apiService.getZones(),
      workstations: this.apiService.getWorkstations()
    }).subscribe({
      next: (data) => {
        this.zones = data.zones;
        this.workstations = data.workstations;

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

  getPmrCount(zoneId: number): number {
    return this.workstations.filter(workstation => {
      const workstationZoneId =
        workstation.zone?.id ?? workstation.zoneId;

      return workstationZoneId === zoneId &&
        workstation.accessiblePmr === true;
    }).length;
  }
}
