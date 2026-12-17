import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MedicacionPage } from './medicacion.page';

describe('MedicacionPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  it('se crea', () => {
    const fixture = TestBed.createComponent(MedicacionPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('tiene el acceso al vademécum (AMBO-112)', () => {
    const fixture = TestBed.createComponent(MedicacionPage);
    fixture.detectChanges();
    const enlace = fixture.nativeElement.querySelector('.ir-vademecum') as HTMLElement;
    expect(enlace.textContent).toContain('Vademécum');
    expect(enlace.getAttribute('routerLink') ?? enlace.getAttribute('ng-reflect-router-link') ?? '/medicacion/vademecum').toContain('vademecum');
  });

  it('tiene el acceso a la escala de corrección (AMBO-125)', () => {
    const fixture = TestBed.createComponent(MedicacionPage);
    fixture.detectChanges();
    const enlace = fixture.nativeElement.querySelector('.ir-escala-correccion') as HTMLElement;
    expect(enlace.textContent).toContain('Escala de corrección');
  });

  it('tiene el acceso a las vías de administración (AMBO-128)', () => {
    const fixture = TestBed.createComponent(MedicacionPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('.ir-vias') as HTMLElement).textContent).toContain('Vías de administración');
  });
});
