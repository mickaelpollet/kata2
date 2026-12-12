import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KeycloakServerComponent } from './keycloak-server.component';
import { AuthService } from '../../services/auth.service';
import { createAuthServiceStub } from '../../services/auth.service.stub';

describe('KeycloakServerComponent', () => {
  let component: KeycloakServerComponent;
  let fixture: ComponentFixture<KeycloakServerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeycloakServerComponent],
      providers: [{ provide: AuthService, useValue: createAuthServiceStub() }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KeycloakServerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
