import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';


import { PrettyJsonPipe } from '../../pipes/pretty-json.pipe';
import { ToastrService } from 'ngx-toastr';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tokens',
  standalone: true,
  imports: [
    PrettyJsonPipe,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule
],
  templateUrl: './tokens.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tokens.component.scss'
})
export class TokensComponent {
  authenticated = false;
  private readonly auth = inject(AuthService);
  /** Tokens affichés explicitement depuis AuthService (plus de JSON.stringify de l'objet Keycloak). */
  tokens: {
    token: string | null;
    tokenParsed: Record<string, unknown> | null;
    idToken: string | null;
    idTokenParsed: Record<string, unknown> | null;
    refreshToken: string | null;
    refreshTokenParsed: Record<string, unknown> | null;
  } | null = null;
  tokensJson: string | null = null;

  constructor(private toastr: ToastrService) {
    effect(() => {
      this.authenticated = this.auth.isAuthenticated();
      const accessToken = this.auth.accessToken();
      const idToken = this.auth.idToken();
      const refreshToken = this.auth.refreshToken();
      this.tokens = {
        token: accessToken,
        tokenParsed: this.auth.accessTokenClaims(),
        idToken,
        idTokenParsed: this.auth.idTokenClaims(),
        refreshToken,
        refreshTokenParsed: this.auth.refreshTokenClaims(),
      };
      this.tokensJson = JSON.stringify(this.tokens);
    });
  }

    copyToClipboard(value: any): void {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(value.toString()).then(() => {
          this.toastr.success('Copied to clipboard!', 'Success');
        }).catch(err => {
          console.error('Clipboard copy failed', err);
          this.toastr.error('Failed to copy!', 'Error');
        });
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value.toString();
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        this.toastr.success('Copied to clipboard!', 'Success');
      }
  }
}
