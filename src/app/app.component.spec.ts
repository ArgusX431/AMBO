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
    const etiquetas = fixture.nativeElement.querySelectorAll('#inbox-list .bloque ion-label');
    expect(etiquetas.length).toBe(14);
    expect(etiquetas[0].innerHTML).toContain('Herramientas de cálculo');
    expect(etiquetas[13].innerHTML).toContain('Cuenta y privacidad');
  });

  it('cada bloque apunta a su ruta', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const enlaces = fixture.debugElement.queryAll(By.directive(RouterLink));
    const urls = enlaces
      .map((e) => router.serializeUrl(e.injector.get(RouterLink).urlTree!))
      .filter((url) => url !== '/buscar' && url !== '/favoritos' && url !== '/bioseguridad/cortopunzante');
    expect(urls.length).toBe(14);
    expect(urls[0]).toBe('/calculos');
    expect(urls[9]).toBe('/mi-guardia');
    expect(urls[13]).toBe('/cuenta');
  });

  it('el menú empieza con la búsqueda global', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const primero = fixture.debugElement.queryAll(By.directive(RouterLink))[0];
    expect(router.serializeUrl(primero.injector.get(RouterLink).urlTree!)).toBe('/buscar');
  });

  it('el menú tiene la pantalla de favoritos, después de la búsqueda', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const segundo = fixture.debugElement.queryAll(By.directive(RouterLink))[1];
    expect(router.serializeUrl(segundo.injector.get(RouterLink).urlTree!)).toBe('/favoritos');
  });

  it('el menú tiene el acceso de un toque a "Me pinché o me salpiqué", después de favoritos (AMBO-228)', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const tercero = fixture.debugElement.queryAll(By.directive(RouterLink))[2];
    expect(router.serializeUrl(tercero.injector.get(RouterLink).urlTree!)).toBe('/bioseguridad/cortopunzante');
    expect((fixture.nativeElement as HTMLElement).querySelector('#item-cortopunzante')?.textContent).toContain('Me pinché');
  });

  it('el menú tiene el selector de tamaño de letra con tres niveles', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const opciones = fixture.nativeElement.querySelectorAll('#selector-letra ion-segment-button');
    const valores = Array.from(opciones).map((o) => (o as unknown as { value?: string }).value);
    expect(valores).toEqual(['normal', 'grande', 'muy-grande']);
  });

  it('el menú tiene el selector de tema claro, noche y automático', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const opciones = fixture.nativeElement.querySelectorAll('#selector-tema ion-segment-button');
    const valores = Array.from(opciones).map((o) => (o as unknown as { value?: string }).value);
    expect(valores).toEqual(['claro', 'noche', 'automatico']);
  });

  it('los selectores del menú tienen nombre para el lector de pantalla', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const segmentos = Array.from(fixture.nativeElement.querySelectorAll('ion-segment')) as HTMLElement[];
    expect(segmentos.length).toBe(2);
    for (const segmento of segmentos) {
      const id = segmento.getAttribute('aria-labelledby');
      expect(id).toBeTruthy();
      expect(fixture.nativeElement.querySelector('#' + id)?.textContent?.trim()).not.toBe('');
    }
  });

  it('los íconos del menú son decorativos (el lector lee el texto, no el ícono)', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const iconos = Array.from(fixture.nativeElement.querySelectorAll('ion-icon')) as HTMLElement[];
    expect(iconos.length).toBeGreaterThan(0);
    expect(iconos.every((i) => i.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('la primera vez muestra el aviso de uso y deja la app inerte hasta aceptarlo', () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const pantalla = fixture.nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-aviso-inicial')).toBeTruthy();
    expect(pantalla.querySelector('ion-app')?.hasAttribute('inert')).toBe(true);

    (pantalla.querySelector('app-aviso-inicial .aceptar') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(pantalla.querySelector('app-aviso-inicial')).toBeNull();
    expect(pantalla.querySelector('ion-app')?.hasAttribute('inert')).toBe(false);
  });

  it('si ya se aceptó, no lo vuelve a mostrar', () => {
    localStorage.setItem('ambo.aviso-aceptado', '1');
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-aviso-inicial')).toBeNull();
    localStorage.clear();
  });
});
