import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { GuardarEnFichaComponent, ContenidoFicha } from './guardar-en-ficha.component';
import { DatosLocalesService } from '../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../core/datos/datos-locales-falso';
import { PacientesService } from '../../core/servicios/pacientes.service';
import { datosVacios } from '../../core/modelos/paciente';

const esperar = () => new Promise((r) => setTimeout(r, 0));

const escala: ContenidoFicha = {
  tipo: 'escala',
  datos: { escalaId: 'glasgow', titulo: 'Glasgow', puntaje: 15, maximo: 15, interpretacion: 'Leve' },
};

describe('GuardarEnFichaComponent (AMBO-252)', () => {
  let base: DatosLocalesFalso;

  beforeEach(() => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    TestBed.configureTestingModule({ providers: [{ provide: DatosLocalesService, useValue: base }] });
  });

  async function crear(contenido: ContenidoFicha) {
    const fixture = TestBed.createComponent(GuardarEnFichaComponent);
    fixture.componentRef.setInput('contenido', contenido);
    fixture.detectChanges();
    await esperar();
    fixture.detectChanges();
    return fixture;
  }

  it('no aparece en el navegador', async () => {
    base.disponible = false;
    const el: HTMLElement = (await crear(escala)).nativeElement;
    expect(el.querySelector('.guardar-en-ficha')).toBeNull();
  });

  it('sin pacientes a cargo, invita a cargarlos', async () => {
    const el: HTMLElement = (await crear(escala)).nativeElement;
    expect(el.querySelector('.sin-pacientes')?.textContent).toContain('Mi guardia');
  });

  it('guarda la escala en la ficha elegida', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    if (!r.ok) throw new Error('no creó');
    const fixture = await crear(escala);
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('.elegir-ficha')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: r.registro.id } }));
    fixture.detectChanges();
    (el.querySelector('.guardar-ficha') as HTMLElement).click();
    await esperar();
    fixture.detectChanges();
    expect(el.querySelector('.mensaje-guardado')?.textContent).toContain('Guardado en la ficha de JP');
    expect((await pacientes.leer(r.registro.id))!.datos.escalas?.[0].puntaje).toBe(15);
  });

  it('guarda el balance', async () => {
    const pacientes = TestBed.inject(PacientesService);
    const r = await pacientes.crear({ ...datosVacios(), identificador: 'JP', sector: 'UTI', cama: '4' });
    if (!r.ok) throw new Error('no creó');
    const fixture = await crear({ tipo: 'balance', datos: { ingresos: 2000, egresos: 1500, texto: '+500 ml' } });
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('.elegir-ficha')!.dispatchEvent(new CustomEvent('ionChange', { detail: { value: r.registro.id } }));
    fixture.detectChanges();
    (el.querySelector('.guardar-ficha') as HTMLElement).click();
    await esperar();
    expect((await pacientes.leer(r.registro.id))!.datos.balances?.[0].texto).toBe('+500 ml');
  });
});
