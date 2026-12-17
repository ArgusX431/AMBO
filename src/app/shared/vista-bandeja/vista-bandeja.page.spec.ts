import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { BANDEJAS_DIBUJADAS, VistaBandejaPage } from './vista-bandeja.page';
import bandejas from '../../../assets/bandejas/bandejas.json';
import checklists from '../../../assets/checklists/checklists.json';

describe('VistaBandejaPage', () => {
  let servidorFalso: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VistaBandejaPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servidorFalso = TestBed.inject(HttpTestingController);
  });

  afterEach(() => servidorFalso.verify());

  function abrir(id: string) {
    const fixture = TestBed.createComponent(VistaBandejaPage);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    servidorFalso.expectOne('assets/bandejas/bandejas.json').flush(bandejas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush(checklists);
    fixture.detectChanges();
    return fixture;
  }

  it('muestra el dibujo y la lista de elementos de la bandeja de nebulización', () => {
    const pantalla = abrir('nebulizacion').nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-ilustracion-nebulizacion')).toBeTruthy();
    expect(pantalla.querySelectorAll('.elemento-lista').length).toBe(10);
  });

  it('al tocar un elemento en el dibujo se resalta y abre su ficha con todos los campos', () => {
    const fixture = abrir('nebulizacion');
    const pantalla = fixture.nativeElement as HTMLElement;
    const pieza = pantalla.querySelector('[aria-label="Aguja de carga"]') as SVGElement;
    pieza.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    const ficha = pantalla.querySelector('.ficha-elemento') as HTMLElement;
    expect(ficha.querySelector('h2')?.textContent).toBe('Aguja de carga');
    expect(ficha.textContent).toContain('También se lo llama');
    expect(ficha.textContent).toContain('Para qué sirve');
    expect(ficha.textContent).toContain('18 G');
    expect(ficha.textContent).toContain('Dónde se guarda');
    expect(ficha.querySelector('.foto-pendiente')).toBeTruthy();
    expect(pantalla.querySelector('.elemento.resaltado')?.getAttribute('aria-label')).toBe('Aguja de carga');
  });

  it('también se elige desde la lista, y tocar de nuevo lo cierra', () => {
    const fixture = abrir('nebulizacion');
    const boton = () =>
      Array.from(fixture.nativeElement.querySelectorAll('.elemento-lista')).find((b) =>
        (b as HTMLElement).textContent?.includes('Máscara'),
      ) as HTMLElement;
    boton().click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ficha-elemento h2')?.textContent).toContain('Máscara');
    boton().click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ficha-elemento')).toBeNull();
  });

  it('con ?ver= abre la ficha de ese elemento (AMBO-164)', () => {
    const fixture = TestBed.createComponent(VistaBandejaPage);
    fixture.componentRef.setInput('id', 'curaciones');
    fixture.componentRef.setInput('ver', 'aposito');
    fixture.detectChanges();
    servidorFalso.expectOne('assets/bandejas/bandejas.json').flush(bandejas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush(checklists);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ficha-elemento h2')?.textContent).toContain('Apósito');
  });

  it('con ?ver= de un elemento que no existe no abre nada', () => {
    const fixture = TestBed.createComponent(VistaBandejaPage);
    fixture.componentRef.setInput('id', 'curaciones');
    fixture.componentRef.setInput('ver', 'otro');
    fixture.detectChanges();
    servidorFalso.expectOne('assets/bandejas/bandejas.json').flush(bandejas);
    servidorFalso.expectOne('assets/checklists/checklists.json').flush(checklists);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ficha-elemento')).toBeNull();
  });

  it('avisa si la bandeja no existe', () => {
    expect(abrir('otra').nativeElement.textContent).toContain('No se encontró la bandeja.');
  });

  it('arranca con los números de referencia y el botón los oculta', () => {
    const fixture = abrir('nebulizacion');
    const pantalla = fixture.nativeElement as HTMLElement;
    expect(pantalla.querySelectorAll('.numero').length).toBe(10);
    expect(pantalla.querySelector('.numero-lista')?.textContent?.trim()).toBe('1');
    (pantalla.querySelector('.alternar-numeros') as HTMLElement).click();
    fixture.detectChanges();
    expect(pantalla.querySelectorAll('.numero').length).toBe(0);
    expect(pantalla.querySelector('.numero-lista')).toBeNull();
    expect(pantalla.querySelector('.alternar-numeros')?.textContent).toContain('Mostrar números');
  });

  it('la bandeja de sondaje vesical tiene su dibujo con números (AMBO-337)', () => {
    const pantalla = abrir('sondaje-vesical').nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-ilustracion-sondaje-vesical')).not.toBeNull();
    expect(pantalla.querySelector('.sin-dibujo')).toBeNull();
    expect(pantalla.querySelectorAll('.numero').length).toBe(11);
    expect(pantalla.querySelector('.alternar-numeros')).not.toBeNull();
  });

  it('la bandeja de sonda nasogástrica tiene su dibujo con números (AMBO-338)', () => {
    const pantalla = abrir('sng').nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-ilustracion-sng')).not.toBeNull();
    expect(pantalla.querySelector('.sin-dibujo')).toBeNull();
    expect(pantalla.querySelectorAll('.numero').length).toBe(12);
  });

  it('la bandeja de curaciones tiene su dibujo con números (AMBO-339)', () => {
    const pantalla = abrir('curaciones').nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-ilustracion-curaciones')).not.toBeNull();
    expect(pantalla.querySelector('.sin-dibujo')).toBeNull();
    expect(pantalla.querySelectorAll('.numero').length).toBe(12);
  });

  it('la bandeja de extracción tiene su dibujo con números (AMBO-340)', () => {
    const pantalla = abrir('extraccion').nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-ilustracion-extraccion')).not.toBeNull();
    expect(pantalla.querySelector('.sin-dibujo')).toBeNull();
    expect(pantalla.querySelectorAll('.numero').length).toBe(13);
  });

  it('la bandeja de canalización tiene su dibujo con números (AMBO-341)', () => {
    const pantalla = abrir('canalizacion').nativeElement as HTMLElement;
    expect(pantalla.querySelector('app-ilustracion-canalizacion')).not.toBeNull();
    expect(pantalla.querySelector('.sin-dibujo')).toBeNull();
    expect(pantalla.querySelectorAll('.numero').length).toBe(13);
  });

  it('las 6 bandejas ya tienen su dibujo (AMBO-341)', () => {
    expect([...BANDEJAS_DIBUJADAS].sort()).toEqual(bandejas.bandejas.map((b) => b.id).sort());
    expect(bandejas.bandejas.every((b) => b.disponible)).toBe(true);
  });

  it('enlaza al paso a paso que usa la bandeja (AMBO-150)', () => {
    const pantalla = abrir('canalizacion').nativeElement as HTMLElement;
    const enlace = pantalla.querySelector('.ir-procedimiento') as HTMLElement;
    expect(enlace.textContent).toContain('Canalización venosa periférica');
  });

  it('modo práctica: pide un elemento, marca acierto o error y muestra el puntaje (AMBO-83)', () => {
    const fixture = abrir('nebulizacion');
    const pagina = fixture.componentInstance;
    const pantalla = fixture.nativeElement as HTMLElement;
    pagina.azar = () => 0.999;
    (pantalla.querySelector('.practicar') as HTMLElement).click();
    fixture.detectChanges();
    const ids = bandejas.bandejas.find((b) => b.id === 'nebulizacion')!.elementos.map((e) => e.id);
    expect(pantalla.querySelector('.pedido')?.textContent).toContain('Bandeja o riñonera');
    expect(pantalla.querySelectorAll('.numero').length).toBe(0);
    expect(pantalla.querySelector('.lista-elementos')).toBeNull();
    pagina.tocarDibujo(ids[0]);
    fixture.detectChanges();
    expect(pantalla.querySelector('.resultado.acierto')).not.toBeNull();
    pagina.tocarDibujo(ids[0]);
    fixture.detectChanges();
    expect(pantalla.querySelector('.resultado.error')?.textContent).toContain('resaltado');
    for (const id of ids.slice(2)) pagina.tocarDibujo(id);
    fixture.detectChanges();
    expect(pantalla.querySelector('.puntaje')?.textContent).toContain(`${ids.length - 1} de ${ids.length}`);
    (pantalla.querySelector('.salir-practica') as HTMLElement).click();
    fixture.detectChanges();
    expect(pantalla.querySelector('.lista-elementos')).not.toBeNull();
  });
});
