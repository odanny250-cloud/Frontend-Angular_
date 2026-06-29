import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  // Admin login
  adminEmail = '';
  adminPassword = '';

  // Alumno login
  alumnoControl = '';
  alumnoPassword = '';

  // Registro alumno
  regNombre = '';
  regApaterno = '';
  regAmaterno = '';
  regControl = '';
  regPassword = '';

  mostrarLoginAdmin = false;
  mostrarLoginAlumno = false;
  mostrarRegistro = false;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  loginAdmin() {
    this.apiService.loginBibliotecario(this.adminEmail, this.adminPassword).subscribe({
      next: (response) => {
        alert('✅ Bienvenido ' + response.bibliotecario.nombre);
        this.router.navigate(['/admin']);
      },
      error: () => alert('❌ Credenciales incorrectas')
    });
  }

  loginAlumno() {
    this.apiService.loginAlumno(this.alumnoControl, this.alumnoPassword).subscribe({
      next: (response) => {
        alert('✅ Bienvenido ' + response.alumno.nombre);
        localStorage.setItem('alumnoId', response.alumno.id);
        this.router.navigate(['/alumno']);
      },
      error: () => alert('❌ Credenciales incorrectas')
    });
  }

  registrarAlumno() {
    const alumno = {
      nombre: this.regNombre,
      apaterno: this.regApaterno,
      amaterno: this.regAmaterno,
      numero_control: this.regControl,
      password: this.regPassword
    };

    this.apiService.registrarAlumno(alumno).subscribe({
      next: () => {
        alert('✅ Alumno registrado con éxito');
        this.mostrarRegistro = false;
        this.mostrarLoginAlumno = true;
      },
      error: (err) => alert('❌ ' + (err.error?.error || 'Error al registrar'))
    });
  }

  mostrarLoginAdminFn() {
    this.mostrarLoginAdmin = true;
    this.mostrarLoginAlumno = false;
    this.mostrarRegistro = false;
  }

  mostrarLoginAlumnoFn() {
    this.mostrarLoginAlumno = true;
    this.mostrarLoginAdmin = false;
    this.mostrarRegistro = false;
  }

  mostrarRegistroFn() {
    this.mostrarRegistro = true;
    this.mostrarLoginAlumno = false;
    this.mostrarLoginAdmin = false;
  }

  volver() {
    this.mostrarLoginAdmin = false;
    this.mostrarLoginAlumno = false;
    this.mostrarRegistro = false;
  }
}
