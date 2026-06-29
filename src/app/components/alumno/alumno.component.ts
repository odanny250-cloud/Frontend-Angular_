import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Libro, Autor, Prestamo } from '../../models/models';

@Component({
  selector: 'app-alumno',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alumno.component.html',
  styleUrls: ['./alumno.component.css']
})
export class AlumnoComponent implements OnInit {
  alumnoId: number = 0;
  alumnoNombre: string = '';
  alumnoControl: string = '';

  seccionActual: string = 'libros';
  libros: Libro[] = [];
  autores: Autor[] = [];
  prestamos: Prestamo[] = [];

  mostrarModalPrestamo: boolean = false;
  libroSeleccionado: number = 0;
  fechaDevolucion: string = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    const id = localStorage.getItem('alumnoId');
    if (!id) {
      this.router.navigate(['/']);
      return;
    }
    this.alumnoId = parseInt(id);
    this.cargarDatosAlumno();
    this.cargarSeccion('libros');
  }

  cargarDatosAlumno() {
    this.apiService.getAlumno(this.alumnoId).subscribe(data => {
      this.alumnoNombre = `${data.nombre} ${data.apaterno} ${data.amaterno || ''}`;
      this.alumnoControl = data.numero_control;
    });
  }

  cargarSeccion(seccion: string) {
    this.seccionActual = seccion;
    if (seccion === 'libros') {
      this.apiService.getLibros().subscribe(data => this.libros = data);
    } else if (seccion === 'autores') {
      this.apiService.getAutores().subscribe(data => this.autores = data);
    } else if (seccion === 'prestamos') {
      this.apiService.getPrestamosByAlumno(this.alumnoId).subscribe(data => this.prestamos = data);
    }
  }

  // ✅ FUNCIÓN AGREGADA (estaba faltando)
  formatFecha(fecha: string | undefined): string {
    if (!fecha) return '-';
    return fecha.split('T')[0];
  }

  abrirModalPrestamo(libroId: number) {
    this.libroSeleccionado = libroId;
    const hoy = new Date();
    const fechaMin = new Date(hoy);
    fechaMin.setDate(hoy.getDate() + 7);
    this.fechaDevolucion = fechaMin.toISOString().split('T')[0];
    this.mostrarModalPrestamo = true;
  }

  solicitarPrestamo() {
    if (!this.libroSeleccionado || !this.fechaDevolucion) {
      alert('⚠️ Selecciona un libro y una fecha');
      return;
    }

    this.apiService.createPrestamo({
      libro_id: this.libroSeleccionado,
      alumno_id: this.alumnoId,
      fecha_devolucion: this.fechaDevolucion
    }).subscribe({
      next: () => {
        this.mostrarModalPrestamo = false;
        alert('✅ Préstamo solicitado con éxito');
        this.cargarSeccion('prestamos');
      },
      error: (err) => alert('❌ ' + (err.error?.error || 'Error al solicitar préstamo'))
    });
  }

  cerrarSesion() {
    if (confirm('¿Cerrar sesión?')) {
      localStorage.removeItem('alumnoId');
      this.router.navigate(['/']);
    }
  }

  getEstadoClass(estado: string): string {
    if (estado === 'activo') return 'badge-activo';
    if (estado === 'devuelto') return 'badge-devuelto';
    return 'badge-vencido';
  }
}
