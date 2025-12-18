import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermissions } from '@acme/auth';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto, TaskResponse, Permission } from '@acme/data';

@Controller('tasks')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  @RequirePermissions(Permission.TaskCreate)
  async create(@Request() req, @Body() createTaskDto: CreateTaskDto): Promise<TaskResponse> {
    return this.tasksService.create(req.user.userId, req.user.orgId, createTaskDto);
  }

  @Get()
  @RequirePermissions(Permission.TaskRead)
  async findAll(@Request() req, @Query() query: TaskQueryDto): Promise<TaskResponse[]> {
    return this.tasksService.findAll(req.user.userId, query);
  }

  @Get(':id')
  @RequirePermissions(Permission.TaskRead)
  async findOne(@Request() req, @Param('id') id: string): Promise<TaskResponse> {
    return this.tasksService.findOne(req.user.userId, +id);
  }

  @Put(':id')
  @RequirePermissions(Permission.TaskUpdate)
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto
  ): Promise<TaskResponse> {
    return this.tasksService.update(req.user.userId, +id, updateTaskDto);
  }

  @Delete(':id')
  @RequirePermissions(Permission.TaskDelete)
  async remove(@Request() req, @Param('id') id: string): Promise<void> {
    return this.tasksService.remove(req.user.userId, +id);
  }
}
