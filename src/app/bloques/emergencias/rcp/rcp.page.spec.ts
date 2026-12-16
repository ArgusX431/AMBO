import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RcpPage } from './rcp.page';
import { MetronomoSonidoService } from '../../../core/servicios/metronomo-sonido.service';
import { VibracionService } from '../../../core/servicios/vibracion.service';
import { PantallaEncendidaService } from '../../../core/servicios/pantalla-encendida.service';

describe('RcpPage', () => {
  let fixture: ComponentFixture<RcpPage>;
  let pagina: RcpPage;
  const texto = (selector: string) => (fixture.nativeElement.querySelector(selector) as HTMLElement).textContent?.trim();
  const cambio = (value: string) => new CustomEvent('ionChange', { detail: { value } });

  beforeEach(() => {
    fixture = TestBed.createComponent(RcpPage);
    pagina = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('arranca en adulto con un reanimador: 30:2', () => {
    expect(texto('.escenario')).toBe('Adulto · 1 reanimador · 30:2');
    expect(texto('.relacion')).toBe('30:2');
  });

  it('niño con dos reanimadores muestra 15:2 y deja visible el escenario elegido', () => {
    pagina.elegirPaciente(cambio('nino'));
    pagina.elegirReanimadores(cambio('2'));
    fixture.detectChanges();
    expect(texto('.escenario')).toBe('Niño · 2 o más reanimadores · 15:2');
    expect(texto('.relacion')).toBe('15:2');
  });

  it('el escenario está en el encabezado fijo, no en el contenido que se desplaza', () => {
    expect(fixture.nativeElement.querySelector('ion-header .escenario')).toBeTruthy();
  });

  it('al elegir adulto, niño o lactante cambia la técnica que se muestra', () => {
    expect(texto('.tecnica .profundidad')).toBe('Al menos 5 cm y no más de 6 cm.');
    pagina.elegirPaciente(cambio('nino'));
    fixture.detectChanges();
    expect(texto('.tecnica .profundidad')).toContain('alrededor de 5 cm');
    pagina.elegirPaciente(cambio('lactante'));
    fixture.detectChanges();
    expect(texto('.tecnica .profundidad')).toContain('alrededor de 4 cm');
    expect(texto('.tecnica .manos')).toContain('Dos pulgares');
    expect(texto('.tecnica h2')).toContain('Lactante');
  });

  it('el escenario elegido se puede elegir en dos toques: tres pacientes y dos opciones de reanimadores', () => {
    const botones = (id: string) => fixture.nativeElement.querySelectorAll(`#${id} ion-segment-button`).length;
    expect(botones('selector-paciente')).toBe(3);
    expect(botones('selector-reanimadores')).toBe(2);
  });

  it('ignora valores desconocidos', () => {
    pagina.elegirPaciente(cambio('pediatrico'));
    pagina.elegirReanimadores(cambio('7'));
    fixture.detectChanges();
    expect(texto('.relacion')).toBe('30:2');
  });

  it('avisa que el contenido está pendiente de revisión', () => {
    expect(texto('app-aviso')).toContain('pendiente de revisión');
  });

  describe('metrónomo', () => {
    afterEach(() => TestBed.inject(MetronomoSonidoService).detener());

    it('arranca en 110 por minuto y se inicia y detiene con el mismo botón', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      expect(texto('.bpm')).toBe('110 por minuto');
      pagina.alternarMetronomo();
      fixture.detectChanges();
      expect(servicio.funcionando()).toBe(true);
      expect(texto('.alternar-metronomo')).toBe('Detener');
      pagina.alternarMetronomo();
      fixture.detectChanges();
      expect(servicio.funcionando()).toBe(false);
    });

    it('el ritmo se ajusta con el control deslizante', () => {
      pagina.cambiarRitmo(new CustomEvent('ionChange', { detail: { value: 118 } }));
      fixture.detectChanges();
      expect(texto('.bpm')).toBe('118 por minuto');
      pagina.cambiarRitmo(new CustomEvent('ionChange', { detail: { value: 110 } }));
    });

    it('adulto: cuenta las compresiones y avisa las ventilaciones tras la 30', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarMetronomo();
      servicio.latido.set(11);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 12 de 30');
      servicio.latido.set(30);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Ventilá 2 veces');
      expect(texto('.contador .ciclo')).toBe('Ciclo 1');
    });

    it('lactante con 2 o más: avisa las ventilaciones tras 15 compresiones', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.elegirPaciente(cambio('lactante'));
      pagina.elegirReanimadores(cambio('2'));
      pagina.alternarMetronomo();
      servicio.latido.set(14);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 15 de 15');
      servicio.latido.set(15);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Ventilá 2 veces');
    });

    it('si se cambia el escenario con el metrónomo andando, el ciclo vuelve a la compresión 1', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.elegirPaciente(cambio('lactante')); // 1 reanimador: 30:2
      pagina.alternarMetronomo();
      servicio.latido.set(20);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 21 de 30');
      pagina.elegirReanimadores(cambio('2')); // pasa a 15:2
      servicio.latido.set(21);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 1 de 15');
    });

    it('con 1 reanimador muestra pedir ayuda y la guía, y no el aviso de cambio', () => {
      let reloj = 0;
      pagina.ahora = () => reloj;
      pagina.alternarMetronomo();
      reloj = 121_000;
      pagina.actualizarTiempo();
      fixture.detectChanges();
      const avisos = Array.from(fixture.nativeElement.querySelectorAll('.aviso-rcp')) as HTMLElement[];
      expect(avisos.map((a) => a.classList.contains('pedir-ayuda') || a.classList.contains('guia-ventilaciones'))).toEqual([true, true]);
      expect(fixture.nativeElement.querySelector('.aviso-rcp.cambio')).toBeNull();
    });

    it('con 2 o más avisa a los 2 minutos el control de ritmo y el cambio', () => {
      let reloj = 0;
      pagina.ahora = () => reloj;
      pagina.elegirReanimadores(cambio('2'));
      pagina.alternarMetronomo();
      reloj = 60_000;
      pagina.actualizarTiempo();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.aviso-rcp')).toBeNull();
      expect(texto('.cronometro')).toContain('Próximo cambio en 01:00');
      reloj = 122_000;
      pagina.actualizarTiempo();
      fixture.detectChanges();
      expect(texto('.aviso-rcp.cambio')).toContain('control de ritmo');
      expect(fixture.nativeElement.querySelector('.aviso-rcp.pedir-ayuda')).toBeNull();
    });

    it('con vía aérea avanzada: compresiones continuas y ventilación cada 6 s en adulto', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarMetronomo();
      pagina.alternarViaAerea();
      fixture.detectChanges();
      expect(texto('.alternar-via-aerea')).toBe('Vía aérea avanzada: sí');
      expect(texto('.texto-via-aerea')).toContain('cada 6 segundos');
      servicio.latido.set(5);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresiones continuas');
      servicio.latido.set(30); // nunca pausa para ventilar, aunque pasen 30 compresiones
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).not.toContain('Ventilá 2 veces');
    });

    it('con vía aérea avanzada en lactante indica cada 2 a 3 segundos', () => {
      pagina.elegirPaciente(cambio('lactante'));
      pagina.alternarViaAerea();
      fixture.detectChanges();
      expect(texto('.texto-via-aerea')).toContain('cada 2 a 3 segundos');
    });

    it('el registro anota el inicio y cada evento con su hora', () => {
      let reloj = new Date(2026, 11, 1, 10, 0, 0).getTime();
      pagina.ahora = () => reloj;
      pagina.alternarMetronomo();
      reloj += 120_000;
      pagina.anotar('ritmo');
      reloj += 15_000;
      pagina.anotar('descarga');
      fixture.detectChanges();
      const lineas = Array.from(fixture.nativeElement.querySelectorAll('.lista-eventos li')).map((li) =>
        (li as HTMLElement).textContent?.trim(),
      );
      expect(lineas).toEqual(['10:00:00 (00:00) Inicio de RCP', '10:02:00 (02:00) Control de ritmo', '10:02:15 (02:15) Descarga']);
      expect(texto('.evento[data-tipo="descarga"]')).toContain('(1)');
    });

    it('al detener muestra el resumen y se puede copiar como texto', async () => {
      let reloj = new Date(2026, 11, 1, 10, 0, 0).getTime();
      pagina.ahora = () => reloj;
      pagina.alternarMetronomo();
      reloj += 60_000;
      pagina.anotar('acceso');
      reloj += 60_000;
      pagina.alternarMetronomo();
      fixture.detectChanges();
      expect(texto('.texto-resumen')).toContain('Fin: 10:02:00 (duración 02:00)');
      const escrito: string[] = [];
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (t: string) => void escrito.push(t) },
        configurable: true,
      });
      expect(await pagina.copiarResumen()).toBe(true);
      expect(escrito[0]).toContain('Acceso vascular');
      pagina.nuevoRegistro();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.resumen-rcp')).toBeNull();
    });

    it('cambiar entre escenarios con la misma relación no corta el ciclo', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarMetronomo(); // adulto 1: 30:2
      servicio.latido.set(9);
      pagina.elegirReanimadores(cambio('2')); // adulto 2: sigue 30:2
      servicio.latido.set(10);
      fixture.detectChanges();
      expect(texto('.contador .instruccion')).toBe('Compresión 11 de 30');
    });
  });

  describe('señal visual y vibración (AMBO-86)', () => {
    afterEach(() => {
      TestBed.inject(MetronomoSonidoService).detener();
      vi.restoreAllMocks();
    });

    it('muestra una señal grande que dice qué hacer: comprimir y después ventilar', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarMetronomo();
      servicio.latido.set(4);
      fixture.detectChanges();
      expect(texto('.senal .senal-texto')).toBe('Comprimí');
      expect(fixture.nativeElement.querySelector('.senal').classList).toContain('pulso-a');
      servicio.latido.set(5);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.senal').classList).toContain('pulso-b');
      servicio.latido.set(30);
      fixture.detectChanges();
      expect(texto('.senal .senal-texto')).toBe('Ventilá');
      expect(fixture.nativeElement.querySelector('.senal').classList).toContain('ventilar');
    });

    it('con el sonido apagado el metrónomo sigue marcando los latidos', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      pagina.alternarSonido();
      pagina.alternarMetronomo();
      fixture.detectChanges();
      expect(servicio.silencio()).toBe(true);
      expect(texto('.alternar-sonido')).toBe('Sonido: no');
      servicio.latido.set(2);
      fixture.detectChanges();
      expect(texto('.senal .senal-texto')).toBe('Comprimí');
      expect(fixture.nativeElement.querySelector('.sin-sonido')).toBeTruthy();
    });

    it('vibra en cada compresión y no durante la pausa para ventilar', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      const vibrar = vi.spyOn(TestBed.inject(VibracionService), 'vibrar').mockReturnValue(true);
      pagina.alternarMetronomo();
      servicio.latido.set(3);
      fixture.detectChanges();
      expect(vibrar).toHaveBeenCalledTimes(1);
      vibrar.mockClear();
      servicio.latido.set(31); // segundo latido de la pausa de ventilación
      fixture.detectChanges();
      expect(vibrar).not.toHaveBeenCalled();
    });

    it('la vibración se puede apagar', () => {
      const servicio = TestBed.inject(MetronomoSonidoService);
      const vibrar = vi.spyOn(TestBed.inject(VibracionService), 'vibrar').mockReturnValue(true);
      pagina.alternarVibracion();
      pagina.alternarMetronomo();
      servicio.latido.set(3);
      fixture.detectChanges();
      expect(vibrar).not.toHaveBeenCalled();
      expect(texto('.alternar-vibracion')).toBe('Vibración: no');
    });
  });

  describe('pantalla encendida (AMBO-87)', () => {
    afterEach(() => {
      TestBed.inject(MetronomoSonidoService).detener();
      vi.restoreAllMocks();
    });

    it('pide mantener la pantalla encendida al iniciar y la libera al detener', () => {
      const pantalla = TestBed.inject(PantallaEncendidaService);
      const mantener = vi.spyOn(pantalla, 'mantener').mockResolvedValue(true);
      const liberar = vi.spyOn(pantalla, 'liberar').mockResolvedValue();
      pagina.alternarMetronomo();
      expect(mantener).toHaveBeenCalledTimes(1);
      pagina.alternarMetronomo();
      expect(liberar).toHaveBeenCalled();
    });

    it('avisa cuando la pantalla queda encendida', () => {
      const pantalla = TestBed.inject(PantallaEncendidaService);
      vi.spyOn(pantalla, 'mantener').mockResolvedValue(true);
      pagina.alternarMetronomo();
      pantalla.activa.set(true);
      fixture.detectChanges();
      expect(texto('.pantalla-encendida')).toContain('encendida');
      pantalla.activa.set(false);
    });
  });
});
