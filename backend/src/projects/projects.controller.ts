import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { AssignUserDto } from './dto/assign-user.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('projects')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
  ) {}

  // ============================================================
  // CREATE PROJECT
  // ============================================================

  @Post()
  @Permissions('PROJECT_CREATE')
  create(
    @Body() createProjectDto: CreateProjectDto,
  ) {
    return this.projectsService.create(
      createProjectDto,
    );
  }

  // ============================================================
  // ASSIGN USER TO PROJECT
  // ============================================================

  @Post(':id/assign-user')
  @Permissions('PROJECT_UPDATE')
  assignUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignUserDto: AssignUserDto,
  ) {
    return this.projectsService.assignUser(
      id,
      assignUserDto.userId,
    );
  }

  // ============================================================
  // GET ALL PROJECTS
  // ============================================================

  @Get()
  @Permissions('PROJECT_VIEW')
  findAll() {
    return this.projectsService.findAll();
  }

  // ============================================================
  // GET PROJECT BY ID
  // ============================================================

  @Get(':id')
  @Permissions('PROJECT_VIEW')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.projectsService.findOne(id);
  }

  // ============================================================
  // UPDATE PROJECT
  // ============================================================

  @Patch(':id')
  @Permissions('PROJECT_UPDATE')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.update(
      id,
      updateProjectDto,
    );
  }

  // ============================================================
  // DELETE PROJECT
  // ============================================================

  @Delete(':id')
  @Permissions('PROJECT_DELETE')
  remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.projectsService.remove(id);
  }
}