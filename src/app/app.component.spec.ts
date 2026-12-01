import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, RouterLink } from '@angular/router';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('crea la app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra los 14 bloques en el orden del documento', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    // ion-label es un componente de Ionic que se dibuja de forma asíncrona: hay que esperar.
    await fixture.whenStable();
    const etiquetas = fixture.nativeElement.querySelectorAll('ion-label');
    expect(etiquetas.length).toBe(14);
    expect(etiquetas[0].innerHTML).toContain('Herramientas de cálculo');
    expect(etiquetas[13].innerHTML).toContain('Cuenta y privacidad');
  });

  it('cada bloque apunta a su ruta', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const enlaces = fixture.debugElement.queryAll(By.directive(RouterLink));
    const urls = enlaces.map((e) => router.serializeUrl(e.injector.get(RouterLink).urlTree!));
    expect(urls.length).toBe(14);
    expect(urls[0]).toBe('/calculos');
    expect(urls[9]).toBe('/mi-guardia');
    expect(urls[13]).toBe('/cuenta');
  });
});