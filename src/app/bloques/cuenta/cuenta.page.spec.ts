import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { CuentaPage } from './cuenta.page';
import { AjustesGuardiaService } from '../../core/servicios/ajustes-guardia.service';
import { DatosLocalesService } from '../../core/datos/datos-locales.service';
import { DatosLocalesFalso } from '../../core/datos/datos-locales-falso';
import { RECARGAR_APP } from '../../core/servicios/copia-seguridad.service';

describe('CuentaPage', () => {
  let fixture: ComponentFixture<CuentaPage>;
  let base: DatosLocalesFalso;
  let recargas: number;

  beforeEach(() => {
    localStorage.clear();
    base = new DatosLocalesFalso();
    recargas = 0;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DatosLocalesService, useValue: base },
        { provide: RECARGAR_APP, useValue: () => void recargas++ },
      ],
    });
    fixture = TestBed.createComponent(CuentaPage);
    fixture.detectChanges();
  });

  it('tiene un acceso a la política de privacidad', () => {
    const router = TestBed.inject(Router);
    const urls = fixture.debugElement
      .queryAll(By.directive(RouterLink))
      .map((e) => router.serializeUrl(e.injector.get(RouterLink).urlTree!));
    expect(urls).toContain('/legal/privacidad');
    expect(urls).toContain('/legal/terminos');
    expect(fixture.nativeElement.textContent).toContain('Política de privacidad');
  });

  it('configura el plazo de borrado de Mi guardia (AMBO-251)', () => {
    const el: HTMLElement = fixture.nativeElement;
    const select = el.querySelector('#plazo-borrado')!;
    expect((select as unknown as { value: string }).value).toBe('30');
    select.dispatchEvent(new CustomEvent('ionChange', { detail: { value: '7' } }));
    expect(TestBed.inject(AjustesGuardiaService).diasBorrado()).toBe(7);
    select.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'nunca' } }));
    expect(TestBed.inject(AjustesGuardiaService).diasBorrado()).toBeNull();
    expect(JSON.parse(localStorage.getItem('ambo.guardia')!)).toEqual({ diasBorrado: null });
  });

  it('borrar todo pide confirmación doble (AMBO-285)', async () => {
    await base.crear('pacientes', 'p1', { identificador: 'JP' });
    localStorage.setItem('ambo.favoritos', '[]');
    const el: HTMLElement = fixture.nativeElement;
    const boton = () => el.querySelector('#borrar-todo') as HTMLElement;
    boton().click();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.querySelector('#aviso-borrado')).toBeTruthy();
    boton().click();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(el.querySelector('#mensaje-borrado')?.textContent).toContain('Escribí BORRAR');
    expect(base.total()).toBe(1);
    el.querySelector('#palabra-borrado')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'borrar' } }));
    boton().click();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    expect(base.total()).toBe(0);
    expect(localStorage.getItem('ambo.favoritos')).toBeNull();
    expect(recargas).toBe(1);
  });

  it('para exportar pide una contraseña repetida de 8 caracteres o más (AMBO-286)', async () => {
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('#contrasena-copia')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'corta' } }));
    el.querySelector('#repetir-contrasena')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: 'otra' } }));
    (el.querySelector('#exportar-copia') as HTMLElement).click();
    await new Promise((r) => setTimeout(r, 0));
    fixture.detectChanges();
    const mensajes = Array.from(el.querySelectorAll('.mensaje-copia')).map((m) => m.textContent);
    expect(mensajes).toEqual(['La contraseña tiene que tener al menos 8 caracteres.', 'Las contraseñas no coinciden.']);
  });

  it('activa el PIN y muestra las opciones de bloqueo (AMBO-106 y 108)', async () => {
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('#pin-nuevo')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: '2580' } }));
    el.querySelector('#pin-repetido')!.dispatchEvent(new CustomEvent('ionInput', { detail: { value: '2580' } }));
    (el.querySelector('#activar-pin') as HTMLElement).click();
    for (let i = 0; i < 300 && !localStorage.getItem('ambo.pin'); i++) await new Promise((r) => setTimeout(r, 10));
    fixture.detectChanges();
    expect(el.querySelector('#pin-activo')).toBeTruthy();
    expect(el.querySelector('#minutos-bloqueo')).toBeTruthy();
    expect(localStorage.getItem('ambo.pin')).not.toContain('2580');
  });
});
