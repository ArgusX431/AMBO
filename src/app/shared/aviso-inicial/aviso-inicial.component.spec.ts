import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { AvisoInicialComponent } from './aviso-inicial.component';

describe('AvisoInicialComponent', () => {
  it('dice que la app no reemplaza la indicación médica ni la historia clínica', () => {
    const fixture = TestBed.createComponent(AvisoInicialComponent);
    fixture.detectChanges();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('No reemplaza la indicación médica');
    expect(texto).toContain('historia');
  });

  it('es un diálogo modal, sin botón de cerrar, y el foco arranca en "Entiendo y acepto"', () => {
    const fixture = TestBed.createComponent(AvisoInicialComponent);
    fixture.detectChanges();
    const dialogo = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.getAttribute('aria-modal')).toBe('true');
    const botones = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    expect(botones.map((b) => b.textContent?.trim())).toEqual(['Entiendo y acepto']);
    expect(document.activeElement).toBe(botones[0]);
  });

  it('avisa cuando se acepta', () => {
    const fixture = TestBed.createComponent(AvisoInicialComponent);
    fixture.detectChanges();
    let aceptado = false;
    fixture.componentInstance.aceptar.subscribe(() => (aceptado = true));
    (fixture.nativeElement.querySelector('.aceptar') as HTMLButtonElement).click();
    expect(aceptado).toBe(true);
  });
});
