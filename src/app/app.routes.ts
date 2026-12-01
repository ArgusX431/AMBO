import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'calculos', pathMatch: 'full' },
  { path: 'calculos', loadComponent: () => import('./bloques/calculos/calculos.page').then((m) => m.CalculosPage) },
  { path: 'medicacion', loadComponent: () => import('./bloques/medicacion/medicacion.page').then((m) => m.MedicacionPage) },
  { path: 'valoracion', loadComponent: () => import('./bloques/valoracion/valoracion.page').then((m) => m.ValoracionPage) },
  { path: 'procedimientos', loadComponent: () => import('./bloques/procedimientos/procedimientos.page').then((m) => m.ProcedimientosPage) },
  { path: 'laboratorio', loadComponent: () => import('./bloques/laboratorio/laboratorio.page').then((m) => m.LaboratorioPage) },
  { path: 'patologias', loadComponent: () => import('./bloques/patologias/patologias.page').then((m) => m.PatologiasPage) },
  { path: 'cuidados', loadComponent: () => import('./bloques/cuidados/cuidados.page').then((m) => m.CuidadosPage) },
  { path: 'emergencias', loadComponent: () => import('./bloques/emergencias/emergencias.page').then((m) => m.EmergenciasPage) },
  { path: 'bioseguridad', loadComponent: () => import('./bloques/bioseguridad/bioseguridad.page').then((m) => m.BioseguridadPage) },
  { path: 'mi-guardia', loadComponent: () => import('./bloques/mi-guardia/mi-guardia.page').then((m) => m.MiGuardiaPage) },
  { path: 'pae', loadComponent: () => import('./bloques/pae/pae.page').then((m) => m.PaePage) },
  { path: 'estudio', loadComponent: () => import('./bloques/estudio/estudio.page').then((m) => m.EstudioPage) },
  { path: 'legislacion', loadComponent: () => import('./bloques/legislacion/legislacion.page').then((m) => m.LegislacionPage) },
  { path: 'cuenta', loadComponent: () => import('./bloques/cuenta/cuenta.page').then((m) => m.CuentaPage) },
  { path: 'rcp', loadComponent: () => import('./bloques/emergencias/rcp/rcp.page').then((m) => m.RcpPage) },
  { path: 'favoritos', loadComponent: () => import('./shared/favoritos/favoritos.page').then((m) => m.FavoritosPage) },
  { path: 'buscar', loadComponent: () => import('./shared/busqueda-global/busqueda-global.page').then((m) => m.BusquedaGlobalPage) },
  { path: 'escala/:id', loadComponent: () => import('./shared/vista-escala/vista-escala.page').then((m) => m.VistaEscalaPage) },
  { path: 'ficha/:paquete/:id', loadComponent: () => import('./shared/vista-ficha/vista-ficha.page').then((m) => m.VistaFichaPage) },
];