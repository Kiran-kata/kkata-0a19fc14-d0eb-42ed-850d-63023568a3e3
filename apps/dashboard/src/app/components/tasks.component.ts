import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { TasksService } from '../services/tasks.service';
import { AuthService } from '../services/auth.service';
import { TaskResponse, TaskStatus, TaskCategory, CreateTaskDto, UpdateTaskDto } from '@acme/data';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  template: `
    <div class="min-h-screen bg-gray-100">
      <!-- Header -->
      <header class="bg-white shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-900">Task Management</h1>
          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-600">{{ user?.email }}</span>
            <button
              (click)="logout()"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Filters and Actions -->
        <div class="bg-white rounded-lg shadow p-6 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                [(ngModel)]="filterStatus"
                (change)="applyFilters()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All</option>
                <option value="Todo">Todo</option>
                <option value="Doing">Doing</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                [(ngModel)]="filterCategory"
                (change)="applyFilters()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                [(ngModel)]="sortBy"
                (change)="applyFilters()"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="orderIndex">Order</option>
                <option value="title">Title</option>
                <option value="createdAt">Created</option>
              </select>
            </div>

            <div class="flex items-end">
              <button
                (click)="showCreateForm = true"
                class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              >
                + New Task
              </button>
            </div>
          </div>
        </div>

        <!-- Create Task Form -->
        @if (showCreateForm) {
          <div class="bg-white rounded-lg shadow p-6 mb-6">
            <h3 class="text-lg font-semibold mb-4">Create New Task</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                [(ngModel)]="newTask.title"
                placeholder="Task title"
                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <select
                [(ngModel)]="newTask.category"
                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
              </select>
              <select
                [(ngModel)]="newTask.status"
                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="Todo">Todo</option>
                <option value="Doing">Doing</option>
                <option value="Done">Done</option>
              </select>
              <div class="flex gap-2">
                <button
                  (click)="createTask()"
                  class="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
                >
                  Create
                </button>
                <button
                  (click)="showCreateForm = false"
                  class="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </div>
            <textarea
              [(ngModel)]="newTask.description"
              placeholder="Description (optional)"
              rows="3"
              class="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>
        }

        <!-- Task Columns (Kanban Style) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (status of taskStatuses; track status) {
            <div class="bg-white rounded-lg shadow p-4">
              <h3 class="text-lg font-semibold mb-4 text-gray-800">{{ status }}</h3>
              <div
                cdkDropList
                [cdkDropListData]="getTasksByStatus(status)"
                (cdkDropListDropped)="drop($event, status)"
                class="min-h-[200px] space-y-3"
              >
                @for (task of getTasksByStatus(status); track task.id) {
                  <div
                    cdkDrag
                    class="bg-gray-50 border border-gray-200 rounded-lg p-4 cursor-move hover:shadow-md transition"
                  >
                    @if (editingTaskId === task.id) {
                      <input
                        [(ngModel)]="editingTask.title"
                        class="w-full px-2 py-1 mb-2 border border-gray-300 rounded"
                      />
                      <select
                        [(ngModel)]="editingTask.category"
                        class="w-full px-2 py-1 mb-2 border border-gray-300 rounded"
                      >
                        <option value="Work">Work</option>
                        <option value="Personal">Personal</option>
                      </select>
                      <textarea
                        [(ngModel)]="editingTask.description"
                        rows="2"
                        class="w-full px-2 py-1 mb-2 border border-gray-300 rounded"
                      ></textarea>
                      <div class="flex gap-2">
                        <button
                          (click)="saveEdit(task.id)"
                          class="px-3 py-1 bg-green-600 text-white text-sm rounded"
                        >
                          Save
                        </button>
                        <button
                          (click)="cancelEdit()"
                          class="px-3 py-1 bg-gray-300 text-gray-800 text-sm rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    } @else {
                      <h4 class="font-semibold text-gray-900 mb-1">{{ task.title }}</h4>
                      <p class="text-sm text-gray-600 mb-2">{{ task.description }}</p>
                      <div class="flex items-center justify-between">
                        <span
                          class="px-2 py-1 text-xs rounded"
                          [class.bg-blue-100]="task.category === 'Work'"
                          [class.text-blue-800]="task.category === 'Work'"
                          [class.bg-green-100]="task.category === 'Personal'"
                          [class.text-green-800]="task.category === 'Personal'"
                        >
                          {{ task.category }}
                        </span>
                        <div class="flex gap-2">
                          <button
                            (click)="startEdit(task)"
                            class="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            Edit
                          </button>
                          <button
                            (click)="deleteTask(task.id)"
                            class="text-red-600 hover:text-red-800 text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </main>
    </div>
  `,
})
export class TasksComponent implements OnInit {
  tasks: TaskResponse[] = [];
  taskStatuses: TaskStatus[] = [TaskStatus.Todo, TaskStatus.Doing, TaskStatus.Done];
  
  filterStatus: string = '';
  filterCategory: string = '';
  sortBy: string = 'orderIndex';
  
  showCreateForm = false;
  newTask: CreateTaskDto = {
    title: '',
    description: '',
    category: TaskCategory.Work,
    status: TaskStatus.Todo,
    orgId: 0,
  };

  editingTaskId: number | null = null;
  editingTask: any = {};

  user: any;

  constructor(
    private tasksService: TasksService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getUser();
    this.newTask.orgId = this.user.orgId;
    this.loadTasks();
  }

  loadTasks(): void {
    const query: any = {
      sortBy: this.sortBy,
      sortDir: 'ASC',
    };
    if (this.filterStatus) query.status = this.filterStatus;
    if (this.filterCategory) query.category = this.filterCategory;

    this.tasksService.loadTasks(query).subscribe((tasks) => {
      this.tasks = tasks;
    });
  }

  applyFilters(): void {
    this.loadTasks();
  }

  getTasksByStatus(status: TaskStatus): TaskResponse[] {
    return this.tasks.filter((task) => task.status === status);
  }

  createTask(): void {
    if (!this.newTask.title) return;

    this.tasksService.createTask(this.newTask).subscribe(() => {
      this.newTask = {
        title: '',
        description: '',
        category: TaskCategory.Work,
        status: TaskStatus.Todo,
        orgId: this.user.orgId,
      };
      this.showCreateForm = false;
    });
  }

  startEdit(task: TaskResponse): void {
    this.editingTaskId = task.id;
    this.editingTask = { ...task };
  }

  saveEdit(taskId: number): void {
    const update: UpdateTaskDto = {
      title: this.editingTask.title,
      description: this.editingTask.description,
      category: this.editingTask.category,
    };

    this.tasksService.updateTask(taskId, update).subscribe(() => {
      this.editingTaskId = null;
    });
  }

  cancelEdit(): void {
    this.editingTaskId = null;
  }

  deleteTask(taskId: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.tasksService.deleteTask(taskId).subscribe();
    }
  }

  drop(event: CdkDragDrop<TaskResponse[]>, newStatus: TaskStatus): void {
    const task = event.item.data || event.previousContainer.data[event.previousIndex];
    
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      
      // Update order indexes
      event.container.data.forEach((t, index) => {
        this.tasksService.updateTask(t.id, { orderIndex: index }).subscribe();
      });
    } else {
      // Move between columns - update status
      this.tasksService.updateTask(task.id, { status: newStatus }).subscribe();
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
