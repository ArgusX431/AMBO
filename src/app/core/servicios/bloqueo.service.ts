import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { PinGuardado, crearPin, problemasDePin, verificarPin } from '../utilidades/pin';

const CLAVE_PIN = 'ambo.pin';
const CLAVE_MINUTOS = 'ambo.bloqueo-minutos';

/** Minutos de inactividad que se pueden elegir (AMBO-108). 0 = no bloquear por inactividad. */
export const MINUTOS_BLOQUEO: { minutos: number; texto: string }[] = [
  { minutos: 1, texto: '1 minuto' },
  { minutos: 5, texto: '5 minutos' },
  { minutos: 15, texto: '15 minutos' },
  { minutos: 30, texto: '30 minutos' },
  { minutos: 0, texto: 'Solo al abrir la app' },
];
export const MINUTOS_POR_DEFECTO = 5;
export const INTENTOS_ANTES_DE_ESPERAR = 5;
export const SEGUNDOS_DE_ESPERA = 30;

/**
 * PIN de uso diario (AMBO-106) y bloqueo por inactividad (AMBO-108). Con PIN activado, la app arranca
 * bloqueada y se vuelve a bloquear después del tiempo elegido sin usarla o en segundo plano.
 */
@Injectable({ providedIn: 'root' })
export class BloqueoService {
  private readonly documento = inject(DOCUMENT);
  /** Se puede reemplazar en tests. */
  ahora: () => number = () => Date.now();

  private readonly pin = signal<PinGuardado | null>(leerPin());
  readonly configurado = computed(() => this.pin() !== null);
  readonly bloqueado = signal(this.pin() !== null);
  readonly minutos = signal<number>(leerMinutos());
  readonly intentosFallidos = signal(0);
  readonly esperaHasta = signal(0);

  private ultimaActividad = Date.now();
  private vigilando = false;

  async activar(pin: string, repetido: string): Promise<string[]> {
    const problemas = problemasDePin(pin, repetido);
    if (problemas.length) return problemas;
    const guardado = await crearPin(pin);
    guardar(CLAVE_PIN, JSON.stringify(guardado));
    this.pin.set(guardado);
    this.registrarActividad();
    return [];
  }

  /** Desactiva el PIN; pide el actual. */
  async desactivar(pinActual: string): Promise<boolean> {
    const guardado = this.pin();
    if (!guardado || !(await verificarPin(pinActual, guardado))) return false;
    try {
      localStorage.removeItem(CLAVE_PIN);
    } catch {
      // Sin almacenamiento: no había nada guardado.
    }
    this.pin.set(null);
    this.bloqueado.set(false);
    return true;
  }

  /** Intenta desbloquear. Después de varios errores hay que esperar antes de volver a probar. */
  async desbloquear(pin: string): Promise<'ok' | 'incorrecto' | 'esperar'> {
    const guardado = this.pin();
    if (!guardado) {
      this.bloqueado.set(false);
      return 'ok';
    }
    if (this.ahora() < this.esperaHasta()) return 'esperar';
    if (await verificarPin(pin, guardado)) {
      this.bloqueado.set(false);
      this.intentosFallidos.set(0);
      this.registrarActividad();
      return 'ok';
    }
    const fallidos = this.intentosFallidos() + 1;
    this.intentosFallidos.set(fallidos);
    if (fallidos % INTENTOS_ANTES_DE_ESPERAR === 0) {
      this.esperaHasta.set(this.ahora() + SEGUNDOS_DE_ESPERA * 1000);
      return 'esperar';
    }
    return 'incorrecto';
  }

  bloquear(): void {
    if (this.configurado()) this.bloqueado.set(true);
  }

  cambiarMinutos(minutos: number): void {
    if (!MINUTOS_BLOQUEO.some((m) => m.minutos === minutos)) return;
    this.minutos.set(minutos);
    guardar(CLAVE_MINUTOS, String(minutos));
  }

  registrarActividad(): void {
    this.ultimaActividad = this.ahora();
  }

  /** Bloquea si pasó el tiempo de inactividad. Devuelve true si bloqueó. */
  revisar(): boolean {
    const minutos = this.minutos();
    if (!this.configurado() || this.bloqueado() || minutos === 0) return false;
    if (this.ahora() - this.ultimaActividad >= minutos * 60000) {
      this.bloqueado.set(true);
      return true;
    }
    return false;
  }

  /** Escucha la actividad y el paso a segundo plano. Se llama una vez desde la app. */
  iniciarVigilancia(destroyRef: DestroyRef): void {
    const ventana = this.documento.defaultView;
    if (this.vigilando || !ventana) return;
    this.vigilando = true;
    const actividad = () => this.registrarActividad();
    const visibilidad = () => {
      // Al volver a la app se revisa cuánto tiempo estuvo en segundo plano.
      if (this.documento.visibilityState === 'visible') this.revisar();
    };
    for (const e of ['pointerdown', 'keydown']) ventana.addEventListener(e, actividad, { passive: true });
    this.documento.addEventListener('visibilitychange', visibilidad);
    const intervalo = ventana.setInterval(() => this.revisar(), 15000);
    destroyRef.onDestroy(() => {
      for (const e of ['pointerdown', 'keydown']) ventana.removeEventListener(e, actividad);
      this.documento.removeEventListener('visibilitychange', visibilidad);
      ventana.clearInterval(intervalo);
      this.vigilando = false;
    });
  }
}

function leerPin(): PinGuardado | null {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_PIN) ?? 'null') as PinGuardado | null;
    return v && typeof v.hash === 'string' && typeof v.sal === 'string' && typeof v.iteraciones === 'number' ? v : null;
  } catch {
    return null;
  }
}

function leerMinutos(): number {
  try {
    const v = Number(localStorage.getItem(CLAVE_MINUTOS));
    if (localStorage.getItem(CLAVE_MINUTOS) !== null && MINUTOS_BLOQUEO.some((m) => m.minutos === v)) return v;
  } catch {
    // Valor dañado o sin almacenamiento: se usa el de por defecto.
  }
  return MINUTOS_POR_DEFECTO;
}

function guardar(clave: string, valor: string): void {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento: queda mientras la app está abierta.
  }
}
