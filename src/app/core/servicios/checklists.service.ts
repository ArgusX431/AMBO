import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { Checklist, PaqueteChecklists } from '../modelos/checklist.model';

/** Lee assets/checklists/checklists.json (una sola vez) y entrega las listas. */
@Injectable({ providedIn: 'root' })
export class ChecklistsService {
  private readonly http = inject(HttpClient);
  private paquete$?: Observable<PaqueteChecklists>;

  obtenerChecklists(): Observable<Checklist[]> {
    if (!this.paquete$) {
      this.paquete$ = this.http.get<PaqueteChecklists>('assets/checklists/checklists.json').pipe(
        catchError((error) => {
          this.paquete$ = undefined; // que se pueda reintentar
          return throwError(() => error);
        }),
        shareReplay(1),
      );
    }
    return this.paquete$.pipe(map((p) => p.checklists));
  }

  obtenerChecklist(id: string): Observable<Checklist | undefined> {
    return this.obtenerChecklists().pipe(map((listas) => listas.find((l) => l.id === id)));
  }
}
