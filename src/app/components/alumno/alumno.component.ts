import { Component, OnInit, inject, DestroyRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  alumnoId: number = 0;
  alumnoNombre: string = '';
  alumnoControl: string = '';

  seccionActual: string = 'libros';
  libros: Libro[] = [];
  autores: Autor[] = [];
  prestamos: Prestamo[] = [];
  isLoading = false;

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
    this.apiService.getAlumno(this.alumnoId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.alumnoNombre = `${data.nombre} ${data.apaterno} ${data.amaterno || ''}`;
          this.alumnoControl = data.numero_control || 'No disponible';
          console.log('Datos del alumno:', data);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al cargar alumno:', err);
          this.alumnoNombre = 'Alumno no encontrado';
          this.alumnoControl = '---';
          this.cdr.detectChanges();
        }
      });
  }

  cargarSeccion(seccion: string) {
    this.seccionActual = seccion;
    this.isLoading = true;
    this.libros = [];
    this.autores = [];
    this.prestamos = [];

    if (seccion === 'libros') {
      this.apiService.getLibros()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.libros = data;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error al cargar libros:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
    } else if (seccion === 'autores') {
      this.apiService.getAutores()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.autores = data;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error al cargar autores:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
    } else if (seccion === 'prestamos') {
      this.apiService.getPrestamosByAlumno(this.alumnoId)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.prestamos = data;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error al cargar préstamos:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
    }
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
    })
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: () => {
        this.mostrarModalPrestamo = false;
        alert('✅ Préstamo solicitado con éxito');
        this.cargarSeccion('prestamos');
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert('❌ ' + (err.error?.error || 'Error al solicitar préstamo'));
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion() {
    if (confirm('¿Cerrar sesión?')) {
      localStorage.removeItem('alumnoId');
      this.router.navigate(['/']);
    }
  }

  // ✅ FUNCIÓN AGREGADA PARA FORMATEAR FECHAS
  formatFecha(fecha: string | undefined): string {
    if (!fecha) return '-';
    return fecha.split('T')[0];
  }
}
