
import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logo">C</div>
        <div>
          <strong>Coworkia</strong>
          <span>Workspace management</span>
        </div>
      </div>

      <p class="menu-title">MENU PRINCIPAL</p>

      <nav aria-label="Navigation principale">
        <a routerLink="/dashboard" routerLinkActive="active">
          <span aria-hidden="true">⌂</span>
          Tableau de bord
        </a>

        <a routerLink="/zones" routerLinkActive="active">
          <span aria-hidden="true">▦</span>
          Zones
        </a>

        <a routerLink="/workstations" routerLinkActive="active">
          <span aria-hidden="true">▤</span>
          Postes de travail
        </a>

        <a routerLink="/reservations" routerLinkActive="active">
          <span aria-hidden="true">▣</span>
          Réservations
        </a>

        <a routerLink="/occupancy" routerLinkActive="active">
          <span aria-hidden="true">◷</span>
          Suivi d'occupation
        </a>
      </nav>

      <div class="account-section">
        <p class="menu-title">MON ESPACE</p>

        @if (isAuthenticated) {
          <div class="user-info">
            <span class="user-icon" aria-hidden="true">●</span>
            <span>{{ userEmail }}</span>
          </div>

          <button type="button" class="auth-link logout-button"
                  (click)="logout()">
            <span aria-hidden="true">↪</span>
            Déconnexion
          </button>
        } @else {
          <a routerLink="/login" routerLinkActive="active">
            <span aria-hidden="true">↪</span>
              Connexion
          </a>
        }
      </div>

      <div class="sidebar-bottom">
        <span>Site pilote</span>
        <strong>Paris République</strong>
      </div>
    </aside>
  `
})
export class SidebarComponent {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  get userEmail(): string {
    return this.authService.getUser()?.email ?? '';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
