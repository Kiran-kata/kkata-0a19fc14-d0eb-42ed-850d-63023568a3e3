import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task } from '../entities/task.entity';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto, Permission, AuditAction } from '@acme/data';
import { RbacService } from '../rbac/rbac.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    private rbacService: RbacService,
    private auditService: AuditService
  ) {}

  async create(userId: number, userOrgId: number, createTaskDto: CreateTaskDto): Promise<Task> {
    const decision = await this.rbacService.checkAccess(
      userId,
      createTaskDto.orgId,
      Permission.TaskCreate,
      'TASK_CREATE'
    );

    await this.auditService.log(
      userId,
      AuditAction.TASK_CREATE,
      'Task',
      null,
      decision.allowed,
      decision.reason
    );

    if (!decision.allowed) {
      throw new ForbiddenException(decision.reason);
    }

    const task = this.taskRepository.create({
      ...createTaskDto,
      createdByUserId: userId,
    });

    return this.taskRepository.save(task);
  }

  async findAll(userId: number, query: TaskQueryDto): Promise<Task[]> {
    const accessibleOrgIds = await this.rbacService.getAccessibleOrgIds(userId);

    if (accessibleOrgIds.length === 0) {
      await this.auditService.log(
        userId,
        AuditAction.TASK_READ,
        'Task',
        null,
        false,
        'No accessible organizations'
      );
      return [];
    }

    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      .where('task.orgId IN (:...orgIds)', { orgIds: accessibleOrgIds });

    if (query.status) {
      queryBuilder.andWhere('task.status = :status', { status: query.status });
    }

    if (query.category) {
      queryBuilder.andWhere('task.category = :category', { category: query.category });
    }

    const sortBy = query.sortBy || 'orderIndex';
    const sortDir = query.sortDir || 'ASC';
    queryBuilder.orderBy(`task.${sortBy}`, sortDir);

    const tasks = await queryBuilder.getMany();

    await this.auditService.log(
      userId,
      AuditAction.TASK_READ,
      'Task',
      null,
      true,
      `Retrieved ${tasks.length} tasks`
    );

    return tasks;
  }

  async findOne(userId: number, id: number): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const decision = await this.rbacService.checkAccess(
      userId,
      task.orgId,
      Permission.TaskRead,
      'TASK_READ'
    );

    await this.auditService.log(
      userId,
      AuditAction.TASK_READ,
      'Task',
      id,
      decision.allowed,
      decision.reason
    );

    if (!decision.allowed) {
      throw new ForbiddenException(decision.reason);
    }

    return task;
  }

  async update(userId: number, id: number, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const decision = await this.rbacService.checkAccess(
      userId,
      task.orgId,
      Permission.TaskUpdate,
      'TASK_UPDATE'
    );

    await this.auditService.log(
      userId,
      AuditAction.TASK_UPDATE,
      'Task',
      id,
      decision.allowed,
      decision.reason
    );

    if (!decision.allowed) {
      throw new ForbiddenException(decision.reason);
    }

    Object.assign(task, updateTaskDto);
    return this.taskRepository.save(task);
  }

  async remove(userId: number, id: number): Promise<void> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const decision = await this.rbacService.checkAccess(
      userId,
      task.orgId,
      Permission.TaskDelete,
      'TASK_DELETE'
    );

    await this.auditService.log(
      userId,
      AuditAction.TASK_DELETE,
      'Task',
      id,
      decision.allowed,
      decision.reason
    );

    if (!decision.allowed) {
      throw new ForbiddenException(decision.reason);
    }

    await this.taskRepository.remove(task);
  }
}
