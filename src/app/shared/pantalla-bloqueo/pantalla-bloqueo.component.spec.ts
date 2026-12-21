import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PantallaBloqueoComponent } from './pantalla-bloqueo.component';
import { BloqueoService } from '../../core/servicios/bloqueo.service';

/** Espera a que se cumpla la condición (el hash del PIN tarda unos milisegundos). */
async function hasta(condicion: () => boolean): Promise<void> {
  for (let i = 0; i < 300 && !condicion(); i++) await new Promise((r) => setTimeout(r, 10));
}

describe('PantallaBloqueoComponent (AMBO-106)', () => {
  beforeEach(() => localStorage.clear());

  it('avisa si el PIN es incorrecto y desbloquea con el correcto', async () => {
    const bloqueo = TestBed.inject(BloqueoService);
    await bloqueo.activar('2580', '2580');
    bloqueo.bloquear();
    const fixture = TestBed.createComponent(PantallaBloqueoComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const enviar = (pin: string) => {
      const campo = el.querySelector('#pin-bloqueo') as HTMLInputElement;
      campo.value = pin;
      campo.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
    };

    enviar('0000');
    await hasta(() => {
      fixture.detectChanges();
      return !!el.querySelector('.mensaje');
    });
    expect(el.querySelector('.mensaje')?.textContent).toContain('PIN incorrecto');
    expect(bloqueo.bloqueado()).toBe(true);

    enviar('2580');
    await hasta(() => !bloqueo.bloqueado());
    expect(bloqueo.bloqueado()).toBe(false);
  });
});
