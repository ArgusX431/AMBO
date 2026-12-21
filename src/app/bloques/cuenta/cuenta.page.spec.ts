import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { CuentaPage } from './cuenta.page';
import { AjustesGuardiaService } from '../../core/servicios/ajustes-guardia.service';

describe('CuentaPage', () => {
  let fixture: ComponentFixture<CuentaPage>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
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
});
