import { Routes } from '@angular/router';
import { Listagem } from './components/listagem/listagem';
import { Formulario } from './components/formulario/formulario';

export const routes: Routes = [
  { path: '', redirectTo: 'habitos', pathMatch: 'full' },
  { path: 'habitos', component: Listagem },
  { path: 'habitos/novo', component: Formulario },
  { path: 'habitos/:id/editar', component: Formulario },
  { path: '**', redirectTo: 'habitos' }
];
