import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { TaskResponse, CreateTaskDto, UpdateTaskDto, TaskQueryDto, TaskStatus, TaskCategory } from '@acme/data';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private readonly API_URL = 'http://localhost:3000/api';
  
  private tasksSubject = new BehaviorSubject<TaskResponse[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadTasks(query?: TaskQueryDto): Observable<TaskResponse[]> {
    let params = new HttpParams();
    if (query?.status) params = params.set('status', query.status);
    if (query?.category) params = params.set('category', query.category);
    if (query?.sortBy) params = params.set('sortBy', query.sortBy);
    if (query?.sortDir) params = params.set('sortDir', query.sortDir);

    return this.http.get<TaskResponse[]>(`${this.API_URL}/tasks`, { params }).pipe(
      tap((tasks) => this.tasksSubject.next(tasks))
    );
  }

  createTask(task: CreateTaskDto): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(`${this.API_URL}/tasks`, task).pipe(
      tap(() => this.loadTasks().subscribe())
    );
  }

  updateTask(id: number, task: UpdateTaskDto): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(`${this.API_URL}/tasks/${id}`, task).pipe(
      tap(() => this.loadTasks().subscribe())
    );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/tasks/${id}`).pipe(
      tap(() => this.loadTasks().subscribe())
    );
  }

  getTasks(): TaskResponse[] {
    return this.tasksSubject.value;
  }
}
