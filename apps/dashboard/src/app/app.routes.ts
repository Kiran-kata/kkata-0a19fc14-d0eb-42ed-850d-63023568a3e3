import { Route } from '@angular/router';
import { LoginComponent } from './components/login.component';
import { TasksComponent } from './components/tasks.component';
import { authGuard } from './guards/auth.guard';

export const appRoutes: Route[] = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'tasks', component: TasksComponent, canActivate: [authGuard] },
];
