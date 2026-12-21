import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import { FichaPaciente } from '../../../core/modelos/paciente';
import {
  CANTIDADES_EXUDADO,
  DatosControl,
  ESTADIOS_LPP,
  TEJIDOS,
  TIPOS_EXUDADO,
  cambioSuperficie,
  controlVacio,
  evolucion,
  leerMedida,
  problemasDeControl,
  superficie,
  textoMedidas,
} from '../../../core/modelos/herida';

type Medida = 'largo' | 'ancho' | 'profundidad';
type Texto = 'estadio' | 'exudadoCantidad' | 'exudadoTipo' | 'bordesYPiel' | 'nota';

/** Evolución de una herida por fecha y carga de un control nuevo (AMBO-263). Sin fotos. */
@Component({
  selector: 'app-herida',
  templateUrl: './herida.page.html',
  styleUrls: ['./herida.page.scss'],
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonCheckbox,
    IonTextarea,
    IonButton,
    IonNote,
    IonText,
    IonSpinner,
  ],
})
export class HeridaPage implements OnInit {
  private readonly pacientes = inject(PacientesService);
  private readonly router = inject(Router);
  private readonly params = inject(ActivatedRoute).snapshot.paramMap;
  protected readonly fichaId = this.params.get('id') ?? '';
  protected readonly heridaId = this.params.get('heridaId') ?? '';

  protected readonly estadios = ESTADIOS_LPP;
  protected readonly tejidos = TEJIDOS;
  protected readonly cantidades = CANTIDADES_EXUDADO;
  protected readonly tiposExudado = TIPOS_EXUDADO;
  protected readonly medidas = textoMedidas;
  protected readonly superficie = superficie;

  protected readonly ficha = signal<FichaPaciente | null>(null);
  protected readonly cargando = signal(true);
  protected readonly control = signal<DatosControl>(controlVacio());
  /** Lo escrito en las medidas, para poder avisar si no es un número. */
  protected readonly textos = signal<Record<Medida, string>>({ largo: '', ancho: '', profundidad: '' });
  protected readonly errores = signal<string[]>([]);
  protected readonly confirmarBorrado = signal(false);

  protected readonly herida = computed(() => this.ficha()?.heridas?.find((h) => h.id === this.heridaId) ?? null);
  protected readonly filas = computed(() => {
    const h = this.herida();
    if (!h) return [];
    const lista = evolucion(h);
    return lista.map((c, i) => ({ control: c, cambio: cambioSuperficie(c, lista[i - 1]) })).reverse();
  });

  async ngOnInit(): Promise<void> {
    try {
      this.ficha.set((await this.pacientes.leer(this.fichaId))?.datos ?? null);
    } catch {
      this.ficha.set(null);
    }
    this.cargando.set(false);
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected exudado(c: { exudadoCantidad: string; exudadoTipo: string }): string {
    return [c.exudadoCantidad, c.exudadoTipo].filter((x) => !!x).join(', ').toLowerCase();
  }

  protected cambiarMedida(campo: Medida, evento: Event): void {
    const texto = this.valor(evento);
    this.textos.update((t) => ({ ...t, [campo]: texto }));
    this.control.update((c) => ({ ...c, [campo]: leerMedida(texto) }));
  }

  protected cambiarTexto(campo: Texto, evento: Event): void {
    const v = this.valor(evento);
    this.control.update((c) => ({ ...c, [campo]: v }));
  }

  protected alternarTejido(tejido: string): void {
    this.control.update((c) => ({
      ...c,
      tejidos: c.tejidos.includes(tejido) ? c.tejidos.filter((t) => t !== tejido) : [...c.tejidos, tejido],
    }));
  }

  protected async guardar(): Promise<void> {
    const problemas = problemasDeControl(this.control());
    if (problemas.length) {
      this.errores.set(problemas);
      return;
    }
    const r = await this.pacientes.agregarControlHerida(this.fichaId, this.heridaId, this.control());
    if (!r.ok) {
      this.errores.set(r.problemas);
      return;
    }
    this.ficha.set(r.registro.datos);
    this.control.set(controlVacio());
    this.textos.set({ largo: '', ancho: '', profundidad: '' });
    this.errores.set([]);
  }

  /** Primer toque pide confirmación; el segundo borra la herida con sus controles. */
  protected async borrar(): Promise<void> {
    if (!this.confirmarBorrado()) {
      this.confirmarBorrado.set(true);
      return;
    }
    await this.pacientes.borrarHerida(this.fichaId, this.heridaId);
    await this.router.navigate(['/mi-guardia/ficha', this.fichaId], { replaceUrl: true });
  }
}
