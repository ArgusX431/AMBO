import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EstadiosLppPage } from './estadios-lpp.page';
import datos from '../../../../assets/heridas/estadios-lpp.json';

describe('EstadiosLppPage (AMBO-162)', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function crear() {
    const fixture = TestBed.createComponent(EstadiosLppPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/heridas/estadios-lpp.json').flush(datos);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra todos los estadios, cada uno con su dibujo', () => {
    const el = crear();
    const tarjetas = el.querySelectorAll('ion-card.estadio');
    expect(tarjetas.length).toBe(6);
    tarjetas.forEach((t) => expect(t.querySelector('app-ilustracion-lpp svg')).not.toBeNull());
    const titulos = Array.from(el.querySelectorAll('ion-card-title')).map((t) => t.textContent?.trim());
    expect(titulos).toEqual(['Estadio 1', 'Estadio 2', 'Estadio 3', 'Estadio 4', 'No estadificable', 'Lesión de tejidos profundos']);
  });

  it('explica las capas del dibujo y muestra la fuente', () => {
    const el = crear();
    expect(el.querySelectorAll('.referencias li').length).toBe(5);
    expect(el.querySelector('.fuente')?.textContent).toContain('Pressure Injury Staging');
  });

  it('avisa si no puede cargar los datos', () => {
    const fixture = TestBed.createComponent(EstadiosLppPage);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/heridas/estadios-lpp.json').flush('no', { status: 404, statusText: 'No encontrado' });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.error')).not.toBeNull();
  });
});
