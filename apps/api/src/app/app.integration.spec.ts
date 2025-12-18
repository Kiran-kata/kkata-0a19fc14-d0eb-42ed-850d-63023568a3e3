import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { AppModule } from '../src/app/app.module';
import { Organization, User, RoleAssignment } from '../src/app/entities';
import * as bcrypt from 'bcrypt';
import { Role } from '@acme/data';

describe('API Integration Tests', () => {
  let app: INestApplication;
  let ownerToken: string;
  let adminToken: string;
  let viewerToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    // Login as owner
    const ownerRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'owner@example.com', password: 'password123' });
    ownerToken = ownerRes.body.accessToken;

    // Login as admin
    const adminRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'password123' });
    adminToken = adminRes.body.accessToken;

    // Login as viewer
    const viewerRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'viewer@example.com', password: 'password123' });
    viewerToken = viewerRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Authentication', () => {
    it('/api/auth/login (POST) should return token for valid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'owner@example.com', password: 'password123' })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('user');
        });
    });

    it('/api/auth/login (POST) should reject invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'owner@example.com', password: 'wrongpassword' })
        .expect(401);
    });
  });

  describe('Task RBAC', () => {
    let taskId: number;

    it('Owner should create task', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Owner Task',
          description: 'Test task',
          category: 'Work',
          status: 'Todo',
          orgId: 1,
        })
        .expect(201);

      taskId = res.body.id;
      expect(res.body.title).toBe('Owner Task');
    });

    it('Admin should create task', () => {
      return request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Admin Task',
          description: 'Test task',
          category: 'Personal',
          status: 'Todo',
          orgId: 2,
        })
        .expect(201);
    });

    it('Viewer should NOT create task', () => {
      return request(app.getHttpServer())
        .post('/api/tasks')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          title: 'Viewer Task',
          description: 'Test task',
          category: 'Work',
          status: 'Todo',
          orgId: 2,
        })
        .expect(403);
    });

    it('Viewer should read tasks', () => {
      return request(app.getHttpServer())
        .get('/api/tasks')
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('Owner should update task', () => {
      return request(app.getHttpServer())
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Updated Task' })
        .expect(200);
    });

    it('Viewer should NOT update task', () => {
      return request(app.getHttpServer())
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({ title: 'Hacked' })
        .expect(403);
    });

    it('Viewer should NOT delete task', () => {
      return request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(403);
    });
  });

  describe('Audit Log', () => {
    it('Owner should access audit log', () => {
      return request(app.getHttpServer())
        .get('/api/audit-log')
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('Viewer should NOT access audit log', () => {
      return request(app.getHttpServer())
        .get('/api/audit-log')
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(403);
    });
  });

  describe('Task Filtering', () => {
    it('should filter tasks by status', () => {
      return request(app.getHttpServer())
        .get('/api/tasks?status=Todo')
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          res.body.forEach((task: any) => {
            expect(task.status).toBe('Todo');
          });
        });
    });

    it('should filter tasks by category', () => {
      return request(app.getHttpServer())
        .get('/api/tasks?category=Work')
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });
});
