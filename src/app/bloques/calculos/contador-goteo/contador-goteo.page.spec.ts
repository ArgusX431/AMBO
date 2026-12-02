import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContadorGoteoPage } from './contador-goteo.page';

describe('ContadorGoteoPage', () => {
  let fixture: ComponentFixture<ContadorGoteoPage>;
  let pagina: ContadorGoteoPage;
  let reloj = 0;
  const pantalla = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    reloj = 0;
    fixture = TestBed.createComponent(ContadorGoteoPage);
    pagina = fixture.componentInstance;
    pagina.ahora = () => reloj;
    fixture.detectChanges();
  });

  it('10 toques en 30 s muestran 20 gotas/min', () => {
    pagina.iniciar();
    for (let i = 0; i < 10; i++) {
      reloj += 2_500;
      pagina.tocar();
    }
    reloj = 30_000;
    pagina.refrescar();
    fixture.detectChanges();
    expect(pantalla().querySelector('.resultado .valor')?.textContent).toBe('20');
    pagina.reiniciar();
  });

  it('cada toque da respuesta visual: sube el número y cambia la animación', () => {
    pagina.iniciar();
    fixture.detectChanges();
    const zona = () => pantalla().querySelector('.zona-toque') as HTMLElement;
    const claseAntes = zona().className;
    reloj += 500;
    zona().click();
    fixture.detectChanges();
    expect(pantalla().querySelector('.toques')?.textContent).toBe('1');
    expect(zona().className).not.toBe(claseAntes);
    pagina.reiniciar();
  });
});
