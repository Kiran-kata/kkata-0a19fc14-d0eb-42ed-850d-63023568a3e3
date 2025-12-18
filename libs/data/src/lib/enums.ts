export enum Role {
  Owner = 'Owner',
  Admin = 'Admin',
  Viewer = 'Viewer',
}

export enum Permission {
  TaskCreate = 'TaskCreate',
  TaskRead = 'TaskRead',
  TaskUpdate = 'TaskUpdate',
  TaskDelete = 'TaskDelete',
  AuditRead = 'AuditRead',
}

export enum TaskCategory {
  Work = 'Work',
  Personal = 'Personal',
}

export enum TaskStatus {
  Todo = 'Todo',
  Doing = 'Doing',
  Done = 'Done',
}

export enum AuditAction {
  TASK_CREATE = 'TASK_CREATE',
  TASK_READ = 'TASK_READ',
  TASK_UPDATE = 'TASK_UPDATE',
  TASK_DELETE = 'TASK_DELETE',
  AUDIT_READ = 'AUDIT_READ',
  LOGIN = 'LOGIN',
}
