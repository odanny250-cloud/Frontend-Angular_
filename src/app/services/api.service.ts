import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Libro, Autor, Alumno, Prestamo, Bibliotecario } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'https://pfinal.tesvg.site/api';

  constructor(private http: HttpClient) {}

  // ========== LIBROS ==========
  getLibros(): Observable<Libro[]> {
    return this.http.get<Libro[]>(`${this.baseUrl}/libros/todos`);
  }
  getLibro(id: number): Observable<Libro> {
    return this.http.get<Libro>(`${this.baseUrl}/libros/${id}`);
  }
  createLibro(libro: Libro): Observable<Libro> {
    return this.http.post<Libro>(`${this.baseUrl}/libros`, libro);
  }
  updateLibro(id: number, libro: Libro): Observable<Libro> {
    return this.http.put<Libro>(`${this.baseUrl}/libros/${id}`, libro);
  }
  deleteLibro(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/libros/${id}`);
  }
  reactivarLibro(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/libros/${id}/reactivar`, {});
  }

  // ========== AUTORES ==========
  getAutores(): Observable<Autor[]> {
    return this.http.get<Autor[]>(`${this.baseUrl}/autores/todos`);
  }
  getAutor(id: number): Observable<Autor> {
    return this.http.get<Autor>(`${this.baseUrl}/autores/${id}`);
  }
  createAutor(autor: Autor): Observable<Autor> {
    return this.http.post<Autor>(`${this.baseUrl}/autores`, autor);
  }
  updateAutor(id: number, autor: Autor): Observable<Autor> {
    return this.http.put<Autor>(`${this.baseUrl}/autores/${id}`, autor);
  }
  deleteAutor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/autores/${id}`);
  }
  reactivarAutor(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/autores/${id}/reactivar`, {});
  }

  // ========== ALUMNOS ==========
  getAlumnos(): Observable<Alumno[]> {
    return this.http.get<Alumno[]>(`${this.baseUrl}/alumnos/todos`);
  }
  getAlumno(id: number): Observable<Alumno> {
    return this.http.get<Alumno>(`${this.baseUrl}/alumnos/${id}`);
  }
  registrarAlumno(alumno: Alumno): Observable<Alumno> {
    return this.http.post<Alumno>(`${this.baseUrl}/alumnos/registro`, alumno);
  }
  updateAlumno(id: number, alumno: Alumno): Observable<Alumno> {
    return this.http.put<Alumno>(`${this.baseUrl}/alumnos/${id}`, alumno);
  }
  deleteAlumno(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/alumnos/${id}`);
  }
  reactivarAlumno(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/alumnos/${id}/reactivar`, {});
  }
  loginAlumno(numero_control: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/alumnos/login`, { numero_control, password });
  }

  // ========== BIBLIOTECARIOS ==========
  loginBibliotecario(email: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/bibliotecarios/login`, { email, password });
  }

  // ========== PRESTAMOS ==========
  getPrestamos(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(`${this.baseUrl}/prestamos`);
  }
  getPrestamosByAlumno(alumnoId: number): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(`${this.baseUrl}/prestamos/alumno/${alumnoId}`);
  }
  createPrestamo(prestamo: Prestamo): Observable<Prestamo> {
    return this.http.post<Prestamo>(`${this.baseUrl}/prestamos`, prestamo);
  }
  devolverPrestamo(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/prestamos/${id}/devolver`, {});
  }
  deletePrestamo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/prestamos/${id}`);
  }
}
