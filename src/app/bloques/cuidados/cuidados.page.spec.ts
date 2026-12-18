import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CuidadosPage } from './cuidados.page';

describe('CuidadosPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('se crea', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('tiene el acceso a los estadios de lesiones por presión (AMBO-162)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('#item-estadios-lpp') as HTMLElement;
    expect(item.textContent).toContain('lesiones por presión');
  });

  it('tiene el acceso a la valoración de heridas (AMBO-163)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    const item = fixture.nativeElement.querySelector('#item-valoracion-heridas') as HTMLElement;
    expect(item.textContent).toContain('Valoración de una herida');
  });

  it('tiene el acceso a ostomías y traqueostomía (AMBO-157)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-ostomias') as HTMLElement).textContent).toContain('Ostomías');
    expect((fixture.nativeElement.querySelector('#item-apositos') as HTMLElement).textContent).toContain('apósito');
  });

  it('tiene el acceso al contenido de heridas (AMBO-165)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-heridas') as HTMLElement).textContent).toContain('Heridas');
  });

  it('tiene el acceso a cuidados por sistema (AMBO-196)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-cuidados-sistema') as HTMLElement).textContent).toContain('Cuidados por sistema');
  });

  it('tiene el acceso a dietas (AMBO-199)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-dietas') as HTMLElement).textContent).toContain('Dietas');
  });

  it('tiene el acceso a movilización (AMBO-204)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-movilizacion') as HTMLElement).textContent).toContain('Movilización');
  });

  it('tiene el acceso a los dibujos de posiciones (AMBO-205)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-posiciones') as HTMLElement).textContent).toContain('Posiciones');
  });

  it('tiene el acceso a cuidados post mortem (AMBO-213)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('#item-post-mortem') as HTMLElement).textContent).toContain('post mortem');
  });

  it('ya no tiene el acceso a las frases en otros idiomas (AMBO-343)', () => {
    const fixture = TestBed.createComponent(CuidadosPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('#item-frases')).toBeNull();
    expect(el.textContent).not.toContain('Comunicación con el paciente');
  });
});
