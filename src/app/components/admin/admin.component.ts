import { Component, OnInit, inject, DestroyRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SidebarComponent } from '../shared/sidebar/sidebar.component';
import { ApiService } from '../../services/api.service';
import { Libro, Autor, Alumno, Prestamo } from '../../models/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);  // ✅ Para forzar actualización de la vista

  seccionActual = 'libros';
  datos: any[] = [];
  columnas: string[] = [];
  isLoading = false;  // ✅ Para mostrar un indicador de carga

  // Modal
  mostrarModal = false;
  editando = false;
  editId: number | null = null;
  camposForm: any[] = [];
  datosForm: any = {};

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.cargarSeccion('libros');
  }

  cargarSeccion(seccion: string) {
    this.seccionActual = seccion;
    this.cargarDatos();
  }

  cargarDatos() {
    this.isLoading = true;  // ✅ Mostrar loading
    this.datos = [];        // ✅ Limpiar datos anteriores

    if (this.seccionActual === 'libros') {
      this.apiService.getLibros()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.datos = data;
            this.columnas = ['ID', 'Título', 'Autor', 'ISBN', 'Cantidad', 'Estado'];
            this.camposForm = [
              { nombre: 'titulo', label: 'Título', tipo: 'text', required: true },
              { nombre: 'autor_id', label: 'ID del Autor', tipo: 'number', required: true },
              { nombre: 'isbn', label: 'ISBN', tipo: 'text' },
              { nombre: 'cantidad_disponible', label: 'Cantidad', tipo: 'number' }
            ];
            this.isLoading = false;
            this.cdr.detectChanges();  // ✅ Forzar actualización de la vista
          },
          error: (err) => {
            console.error('Error al cargar libros:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
    } else if (this.seccionActual === 'autores') {
      this.apiService.getAutores()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.datos = data;
            this.columnas = ['ID', 'Nombre', 'Nacionalidad', 'Estado'];
            this.camposForm = [
              { nombre: 'nombre', label: 'Nombre', tipo: 'text', required: true },
              { nombre: 'nacionalidad', label: 'Nacionalidad', tipo: 'text' }
            ];
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error al cargar autores:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
    } else if (this.seccionActual === 'alumnos') {
      this.apiService.getAlumnos()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.datos = data;
            this.columnas = ['ID', 'Nombre', 'Apellido Paterno', 'Apellido Materno', 'Número Control', 'Estado'];
            this.camposForm = [
              { nombre: 'nombre', label: 'Nombre', tipo: 'text', required: true },
              { nombre: 'apaterno', label: 'Apellido Paterno', tipo: 'text', required: true },
              { nombre: 'amaterno', label: 'Apellido Materno', tipo: 'text', required: true },
              { nombre: 'numero_control', label: 'Número Control', tipo: 'text', required: true },
              { nombre: 'password', label: 'Contraseña', tipo: 'password', required: true }
            ];
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error al cargar alumnos:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
    } else if (this.seccionActual === 'prestamos') {
      this.apiService.getPrestamos()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (data) => {
            this.datos = data;
            this.columnas = ['ID', 'Libro', 'Alumno', 'Fecha Préstamo', 'Fecha Devolución', 'Estado'];
            this.camposForm = [
              { nombre: 'libro_id', label: 'Libro', tipo: 'select', options: [], required: true },
              { nombre: 'alumno_id', label: 'Alumno', tipo: 'select', options: [], required: true },
              { nombre: 'fecha_devolucion', label: 'Fecha Devolución', tipo: 'date', required: true }
            ];
            // Cargar opciones para selects (en paralelo)
            this.apiService.getLibros()
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: (libros) => {
                  const campo = this.camposForm.find(c => c.nombre === 'libro_id');
                  if (campo) campo.options = libros.map((l: any) => ({ value: l.id, label: l.titulo }));
                  this.cdr.detectChanges();
                },
                error: (err) => console.error('Error al cargar libros para select:', err)
              });
            this.apiService.getAlumnos()
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: (alumnos) => {
                  const campo = this.camposForm.find(c => c.nombre === 'alumno_id');
                  if (campo) campo.options = alumnos.map((a: any) => ({ value: a.id, label: `${a.nombre} ${a.apaterno}` }));
                  this.cdr.detectChanges();
                },
                error: (err) => console.error('Error al cargar alumnos para select:', err)
              });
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

  abrirModalAgregar() {
    this.editando = false;
    this.editId = null;
    this.datosForm = {};
    this.mostrarModal = true;
  }

  abrirModalEditar(item: any) {
    this.editando = true;
    this.editId = item.id;
    this.datosForm = { ...item };
    this.mostrarModal = true;
  }

  guardar() {
    const data = { ...this.datosForm };

    if (this.seccionActual === 'libros') {
      if (this.editando) {
        this.apiService.updateLibro(this.editId!, data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Libro actualizado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al actualizar libro: ' + err.message)
          });
      } else {
        this.apiService.createLibro(data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Libro agregado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al agregar libro: ' + err.message)
          });
      }
    } else if (this.seccionActual === 'autores') {
      if (this.editando) {
        this.apiService.updateAutor(this.editId!, data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Autor actualizado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al actualizar autor: ' + err.message)
          });
      } else {
        this.apiService.createAutor(data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Autor agregado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al agregar autor: ' + err.message)
          });
      }
    } else if (this.seccionActual === 'alumnos') {
      if (this.editando) {
        this.apiService.updateAlumno(this.editId!, data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Alumno actualizado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al actualizar alumno: ' + err.message)
          });
      } else {
        this.apiService.registrarAlumno(data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Alumno registrado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al registrar alumno: ' + err.message)
          });
      }
    } else if (this.seccionActual === 'prestamos') {
      if (this.editando) {
        alert('⚠️ Edición de préstamos no implementada');
        this.mostrarModal = false;
      } else {
        this.apiService.createPrestamo(data)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.mostrarModal = false;
              this.cargarDatos();
              alert('✅ Préstamo registrado');
              this.cdr.detectChanges();
            },
            error: (err) => alert('❌ Error al registrar préstamo: ' + err.message)
          });
      }
    }
  }

  eliminar(id: number) {
    if (!confirm('¿Eliminar este registro?')) return;

    if (this.seccionActual === 'libros') {
      this.apiService.deleteLibro(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al eliminar: ' + err.message)
        });
    } else if (this.seccionActual === 'autores') {
      this.apiService.deleteAutor(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al eliminar: ' + err.message)
        });
    } else if (this.seccionActual === 'prestamos') {
      this.apiService.deletePrestamo(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al eliminar: ' + err.message)
        });
    }
  }

  devolverPrestamo(id: number) {
    if (!confirm('¿Registrar devolución?')) return;
    this.apiService.devolverPrestamo(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.cargarDatos();
          this.cdr.detectChanges();
        },
        error: (err) => alert('❌ Error al devolver: ' + err.message)
      });
  }

  desactivar(id: number) {
    if (!confirm('¿Desactivar este registro?')) return;

    if (this.seccionActual === 'libros') {
      this.apiService.deleteLibro(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al desactivar: ' + err.message)
        });
    } else if (this.seccionActual === 'autores') {
      this.apiService.deleteAutor(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al desactivar: ' + err.message)
        });
    } else if (this.seccionActual === 'alumnos') {
      this.apiService.deleteAlumno(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al desactivar: ' + err.message)
        });
    }
  }

  reactivar(id: number) {
    if (!confirm('¿Reactivar este registro?')) return;

    if (this.seccionActual === 'libros') {
      this.apiService.reactivarLibro(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al reactivar: ' + err.message)
        });
    } else if (this.seccionActual === 'autores') {
      this.apiService.reactivarAutor(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al reactivar: ' + err.message)
        });
    } else if (this.seccionActual === 'alumnos') {
      this.apiService.reactivarAlumno(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargarDatos();
            this.cdr.detectChanges();
          },
          error: (err) => alert('❌ Error al reactivar: ' + err.message)
        });
    }
  }

  getKeys(obj: any): string[] {
    return Object.keys(obj).filter(key => key !== 'id' && key !== 'activo' && key !== 'autor_activo');
  }

  isActivo(item: any): boolean {
    return item.activo !== false;
  }

  isAutorActivo(item: any): boolean {
    return item.autor_activo !== false;
  }
}
