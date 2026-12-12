import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

// Specific modules
import { ToastrService } from 'ngx-toastr';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    CommonModule,
    MatTooltipModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './user.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './user.component.scss'
})
export class UserComponent {

  authenticated = false;
  private readonly auth = inject(AuthService);

  standardKeys = [
    'exp', 'iat', 'auth_time', 'jti', 'iss', 'aud', 'sub', 'typ', 'azp', 'sid', 'acr',
    'allowed-origins', 'realm_access', 'resource_access', 'scope',
    'email_verified', 'name', 'groups', 'preferred_username',
    'given_name', 'family_name', 'email'
  ];

  currentUser = {
    email: '',
    email_verified: false,
    family_name: '',
    given_name: '',
    name: '',
    sub: '',
    preferred_username: '',
    groups: [] as string[],
    realmRoles: [] as string[],
    clientRoles: {} as { [clientName: string]: string[] },
  };

  attributes: { key: string, value: string | string[] }[] = [];

  constructor(private toastr: ToastrService) {
    effect(() => {
      // Les claims affichés ici viennent de l'access token décodé.
      const claims = this.auth.accessTokenClaims();
      this.authenticated = this.auth.isAuthenticated();

      if (!claims) {
        this.resetCurrentUser();
        return;
      }

      this.currentUser.email = (claims['email'] as string) ?? '';
      this.currentUser.email_verified = (claims['email_verified'] as boolean) ?? false;
      this.currentUser.family_name = (claims['family_name'] as string) ?? '';
      this.currentUser.given_name = (claims['given_name'] as string) ?? '';
      this.currentUser.name = (claims['name'] as string) ?? '';
      this.currentUser.sub = (claims['sub'] as string) ?? '';
      this.currentUser.preferred_username = (claims['preferred_username'] as string) ?? '';
      this.currentUser.groups = Array.isArray(claims['groups'])
        ? (claims['groups'] as string[])
        : [];
      this.currentUser.realmRoles = this.auth.realmRoles();
      this.currentUser.clientRoles = this.auth.clientRoles();

      this.attributes = [];
      for (const [key, value] of Object.entries(claims)) {
        if (!this.standardKeys.includes(key)) {
          this.attributes.push({ key, value: value as string | string[] });
        }
      }

      this.authenticated = true;
    });
  }

  private resetCurrentUser(): void {
    this.currentUser = {
      email: '',
      email_verified: false,
      family_name: '',
      given_name: '',
      name: '',
      sub: '',
      preferred_username: '',
      groups: [],
      realmRoles: [],
      clientRoles: {},
    };
    this.attributes = [];
  }

  copyToClipboard(value: any): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value.toString()).then(() => {
        this.toastr.success('Copied to clipboard !', 'Success');
      }).catch(err => {
        console.error('Clipboard copy failed', err);
        this.toastr.error('Failed to copy! ', 'Error');
      });
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = value.toString();
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this.toastr.success('Copied to clipboard ! ', 'Success');
    }
  }

  getObjectKeys(obj: object | undefined): string[] {
    return obj ? Object.keys(obj) : [];
  }

  isArray(value: unknown): value is Array<unknown> {
    return Array.isArray(value);
  }
}
