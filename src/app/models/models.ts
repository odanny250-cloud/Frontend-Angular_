export interface Libro {
  id?: number;
  titulo: string;
  autor_id: number;
  isbn: string;
  cantidad_disponible: number;
  autor_nombre?: string;
  activo?: boolean;
  autor_activo?: boolean;
}

export interface Autor {
  id?: number;
  nombre: string;
  nacionalidad: string;
  activo?: boolean;
}

export interface Alumno {
  id?: number;
  nombre: string;
  apaterno: string;
  amaterno: string;
  numero_control: string;
  password?: string;
  activo?: boolean;
}

export interface Prestamo {
  id?: number;
  libro_id: number;
  alumno_id: number;
  fecha_prestamo?: string;
  fecha_devolucion: string;
  fecha_regreso?: string;
  estado?: string;
  libro?: Libro;
  alumno?: Alumno;
}

export interface Bibliotecario {
  id?: number;
  nombre: string;
  apaterno: string;
  amaterno: string;
  email: string;
  password?: string;
}
