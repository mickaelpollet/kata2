import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';

import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';


// Specific imports
import { AuthService } from '../../services/auth.service';
import { ProfileManagerComponent } from '../profile-manager/profile-manager.component';


@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    RouterModule,
    FormsModule,
    MatToolbarModule,
    MatMenuModule,
    MatTooltipModule,
    MatIconModule,
    MatButtonModule
],
  templateUrl: './menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent {

  authenticated = false;
  keycloakStatus = false;
  private readonly dialog = inject(MatDialog);

  selectedProfile = '';
  profileNames: string[] = [];

  private readonly auth = inject(AuthService);

  constructor() {
    effect(() => {
      this.authenticated = this.auth.isAuthenticated();
      this.keycloakStatus = this.auth.serverAvailable();
    });
  }

  login() {
    this.auth.login();
  }

  logout() {
    this.auth.logout();
  }

  openProfileModal() {
    this.dialog.open(ProfileManagerComponent, {
      width: '600px',
      disableClose: true
    });
  }
}
