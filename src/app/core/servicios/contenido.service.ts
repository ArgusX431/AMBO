import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, shareReplay, switchMap, throwError } from 'rxjs';
import { Ficha, FichaEncontrada, IndiceContenido, PaqueteContenido } from '../modelos/ficha.model';

@Injectable({ providedIn: 'root' })
export class ContenidoService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<PaqueteContenido>>();

  /** Lee assets/contenido/<nombre>.json. Si ya se leyó, lo devuelve de memoria. */
  cargarPaquete(nombre: string): Observable<PaqueteContenido> {
    let paquete$ = this.cache.get(nombre);
    if (!paquete$) {
      paquete$ = this.http.get<PaqueteContenido>(`assets/contenido/${nombre}.json`).pipe(
        catchError((error) => {
          this.cache.delete(nombre); // si falló, que se pueda reintentar
          return throwError(() => error);
        }),
        shareReplay(1),
      );
      this.cache.set(nombre, paquete$);
    }
    return paquete$;
  }

  /** Todas las fichas de un paquete. */
  obtenerFichas(nombre: string): Observable<Ficha[]> {
    return this.cargarPaquete(nombre).pipe(map((paquete) => paquete.fichas));
  }

  /** Una ficha por su id, o undefined si no existe. */
  obtenerFicha(nombre: string, id: string): Observable<Ficha | undefined> {
    return this.obtenerFichas(nombre).pipe(map((fichas) => fichas.find((f) => f.id === id)));
  }

  /**
   * Todas las fichas de todos los paquetes listados en assets/contenido/indice.json.
   * Si un paquete no se puede leer, se saltea y se devuelven las demás.
   */
  obtenerTodasLasFichas(): Observable<FichaEncontrada[]> {
    return this.http.get<IndiceContenido>('assets/contenido/indice.json').pipe(
      switchMap((indice) => {
        if (indice.paquetes.length === 0) {
          return of([] as FichaEncontrada[][]);
        }
        return forkJoin(
          indice.paquetes.map((paquete) =>
            this.obtenerFichas(paquete).pipe(
              map((fichas) => fichas.map((ficha) => ({ paquete, ficha }))),
              catchError(() => of([] as FichaEncontrada[])),
            ),
          ),
        );
      }),
      map((listas) => listas.flat()),
    );
  }
}
