import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TokensComponent } from '../tokens/tokens.component';
import { UserComponent } from '../user/user.component';
import { KeycloakServerComponent } from '../keycloak-server/keycloak-server.component';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    UserComponent,
    KeycloakServerComponent,
    TokensComponent
],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})

export class HomeComponent {
  authenticated = false;
  private readonly auth = inject(AuthService);

  constructor() {
    effect(() => {
      this.authenticated = this.auth.isAuthenticated();
    });
  }
}
