import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';

import { UsersService } from './users.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  // ============================================================
  // CREATE / RESET SUPER ADMIN
  // ============================================================

  @Post('create-super-admin')
  async createSuperAdmin() {
    return this.usersService.createSuperAdmin();
  }

  // ============================================================
  // CURRENT LOGGED-IN USER
  // ============================================================

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: Request) {
    return {
      message: 'JWT authentication successful',
      user: req.user,
    };
  }

  // ============================================================
  // GET ALL USERS
  // GET /users
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_VIEW')
  @Get()
  async findAll() {
    return this.usersService.findAll();
  }

  // ============================================================
  // GET USER BY EMPLOYEE CODE
  // GET /users/employee/MARS001
  //
  // IMPORTANT:
  // This must come BEFORE @Get(':id')
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_VIEW')
  @Get('employee/:employeeCode')
  async findByEmployeeCode(
    @Param('employeeCode') employeeCode: string,
  ) {
    return this.usersService.findByEmployeeCode(
      employeeCode,
    );
  }

  // ============================================================
  // GET USER BY ID
  // GET /users/1
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_VIEW')
  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.findOne(id);
  }

  // ============================================================
  // ACTIVATE USER
  // POST /users/1/activate
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_UPDATE')
  @Post(':id/activate')
  async activate(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.activate(id);
  }

  // ============================================================
  // DEACTIVATE USER
  // POST /users/1/deactivate
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_UPDATE')
  @Post(':id/deactivate')
  async deactivate(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.deactivate(id);
  }

  // ============================================================
  // BLOCK USER
  // POST /users/1/block
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_UPDATE')
  @Post(':id/block')
  async block(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.block(id);
  }

  // ============================================================
  // PERMISSION TEST
  // GET /users/permission-test
  // ============================================================

  @UseGuards(JwtAuthGuard, PermissionGuard)
  @Permissions('USER_VIEW')
  @Get('permission-test')
  async permissionTest() {
    return {
      message: 'USER_VIEW permission granted',
    };
  }
}