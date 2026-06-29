import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  @Output() seccionSeleccionada = new EventEmitter<string>();

  constructor(private router: Router) {}

  seleccionarSeccion(seccion: string) {
    this.seccionSeleccionada.emit(seccion);
  }

  cerrarSesion() {
    if (confirm('¿Cerrar sesión?')) {
      this.router.navigate(['/']);
    }
  }
}
