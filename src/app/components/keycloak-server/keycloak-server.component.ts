import { Component, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

// Specific modules
import { ToastrService } from 'ngx-toastr';
import { TimestampToDatePipe } from '../../pipes/timestamp-to-date.pipe';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-keycloak-server',
  standalone: true,
  imports: [
    CommonModule,
    TimestampToDatePipe,
    MatTooltipModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './keycloak-server.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './keycloak-server.component.scss'
})
export class KeycloakServerComponent {
  
  private readonly auth = inject(AuthService);
  authenticated = false;
  remainingTime = 0;
  private countdownInterval?: ReturnType<typeof setInterval>;
  warningThresholdInSeconds = 120;
  hasWarned = false;

  keycloakServer = {
    scope: '',
    exp: 0,
    iat: 0,
    iss: '',
    azp: '',
    sid: '',
    acr: '',
    allowedOrigins: [] as string[]
  };

  keycloakServerAT = {
    exp: 0,
    iat: 0,
  };

  constructor(private toastr: ToastrService) {
    effect(() => {
      // Les informations affichées ici viennent de l'access token décodé.
      const claims = this.auth.accessTokenClaims();
      this.authenticated = this.auth.isAuthenticated();

      if (!claims) return;

      this.keycloakServer.scope = (claims['scope'] as string) ?? '';
      this.keycloakServer.exp = (claims['exp'] as number) ?? 0;
      this.keycloakServer.iat = (claims['iat'] as number) ?? 0;
      this.keycloakServer.iss = (claims['iss'] as string) ?? '';
      this.keycloakServer.azp = (claims['azp'] as string) ?? '';
      this.keycloakServer.sid = (claims['sid'] as string) ?? '';
      this.keycloakServer.acr = (claims['acr'] as string) ?? '';
      this.keycloakServer.allowedOrigins = Array.isArray(claims['allowed-origins'])
        ? (claims['allowed-origins'] as string[])
        : [];

      // Token Expiration Countdown
      if (this.keycloakServer.exp && this.keycloakServer.iat) {
        const totalDuration = this.keycloakServer.exp - this.keycloakServer.iat;
        if (totalDuration / 3 >= this.warningThresholdInSeconds) {
            this.warningThresholdInSeconds = totalDuration / 3;
        }
        const elapsedSinceIat = Math.floor(Date.now() / 1000) - this.keycloakServer.iat;
        this.remainingTime = totalDuration - elapsedSinceIat;
        // Nouveau token (login ou refresh) : on réarme l'avertissement.
        this.hasWarned = false;
        this.startCountdown();
      }

      this.authenticated = true;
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

  startCountdown(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  
    this.countdownInterval = setInterval(() => {
      if (this.remainingTime > 0) {
        this.remainingTime--;
  
        if (this.remainingTime <= this.warningThresholdInSeconds && !this.hasWarned) {
          this.hasWarned = true;
          this.toastr.warning('Your session will expire soon!', 'Warning');
        }
  
      } else {
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }


  getBadgeClass(): string {
    if (this.remainingTime > this.warningThresholdInSeconds) {
      return 'badge-success'; // Vert
    } else if (this.remainingTime > 60) {
      return 'badge-warning'; // Orange
    } else {
      return 'badge-danger'; // Rouge
    }
  }

  formatRemainingTime(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  }
}
