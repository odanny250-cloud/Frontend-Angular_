import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { AdminComponent } from './components/admin/admin.component';
import { AlumnoComponent } from './components/alumno/alumno.component';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'alumno', component: AlumnoComponent },
  { path: '**', redirectTo: '' }
];
