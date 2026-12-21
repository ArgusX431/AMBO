import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonListHeader,
  IonLabel,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PacientesService } from '../../../core/servicios/pacientes.service';
import {
  DatosFicha,
  MAX_IDENTIFICADOR,
  SECCIONES_FICHA,
  SEXOS,
  SeccionesFicha,
  UNIDADES_EDAD,
  datosVacios,
  problemasDeFicha,
} from '../../../core/modelos/paciente';

type CampoTexto = 'identificador' | 'sector' | 'cama';

/** Crear (AMBO-247) o editar (AMBO-249) una ficha, con sus secciones (AMBO-248). */
@Component({
  selector: 'app-ficha-form',
  templateUrl: './ficha-form.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonLabel,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonNote,
    IonText,
  ],
})
export class FichaFormPage implements OnInit {
  private readonly pacientes = inject(PacientesService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  protected readonly id = this.ruta.snapshot.paramMap.get('id');
  protected readonly sexos = SEXOS;
  protected readonly unidades = UNIDADES_EDAD;
  protected readonly secciones = SECCIONES_FICHA;
  protected readonly maximo = MAX_IDENTIFICADOR;

  protected readonly datos = signal<DatosFicha>(datosVacios());
  protected readonly intentado = signal(false);
  protected readonly guardando = signal(false);
  protected readonly noEncontrada = signal(false);
  protected readonly errores = signal<string[]>([]);
  protected readonly problemas = computed(() => problemasDeFicha(this.datos()));

  async ngOnInit(): Promise<void> {
    if (!this.id) return;
    const r = await this.pacientes.leer(this.id);
    if (!r) {
      this.noEncontrada.set(true);
      return;
    }
    const { identificador, edad, unidadEdad, sexo, sector, cama, secciones } = r.datos;
    this.datos.set({ identificador, edad, unidadEdad, sexo, sector, cama, secciones: { ...secciones } });
  }

  protected valor(evento: Event): string {
    return String((evento as CustomEvent<{ value?: string | null }>).detail.value ?? '');
  }

  protected cambiarTexto(campo: CampoTexto, evento: Event): void {
    const v = this.valor(evento);
    this.datos.update((d) => ({ ...d, [campo]: v }));
  }

  protected cambiarEdad(evento: Event): void {
    const v = this.valor(evento).trim();
    this.datos.update((d) => ({ ...d, edad: v === '' ? null : Number(v) }));
  }

  protected cambiarUnidad(evento: Event): void {
    const v = this.valor(evento) as DatosFicha['unidadEdad'];
    this.datos.update((d) => ({ ...d, unidadEdad: v || 'años' }));
  }

  protected cambiarSexo(evento: Event): void {
    const v = this.valor(evento) as DatosFicha['sexo'];
    this.datos.update((d) => ({ ...d, sexo: v || 'X' }));
  }

  protected cambiarSeccion(seccion: keyof SeccionesFicha, evento: Event): void {
    const v = this.valor(evento);
    this.datos.update((d) => ({ ...d, secciones: { ...d.secciones, [seccion]: v } }));
  }

  protected async guardar(): Promise<void> {
    this.intentado.set(true);
    if (this.problemas().length || this.guardando()) return;
    this.guardando.set(true);
    try {
      const r = this.id ? await this.pacientes.editar(this.id, this.datos()) : await this.pacientes.crear(this.datos());
      if (r.ok) {
        await this.router.navigate(['/mi-guardia/ficha', r.registro.id], { replaceUrl: true });
      } else {
        this.errores.set(r.problemas);
      }
    } catch {
      this.errores.set(['No se pudo guardar la ficha. Probá de nuevo.']);
    }
    this.guardando.set(false);
  }
}
