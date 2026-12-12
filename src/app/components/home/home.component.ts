import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';


import { TokensComponent } from '../tokens/tokens.component';
import { UserComponent } from '../user/user.component';
import { KeycloakServerComponent } from '../keycloak-server/keycloak-server.component';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    UserComponent,
    KeycloakServerComponent,
    TokensComponent
],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
