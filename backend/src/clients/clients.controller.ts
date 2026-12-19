import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { ClientsService } from './clients.service';

@Controller('clients')
export class ClientsController {
  constructor(
    private readonly clientsService: ClientsService,
  ) {}

  // ============================================================
  // GET ALL CLIENTS
  // ============================================================

  @Get()
  findAll() {
    return this.clientsService.findAll();
  }

  // ============================================================
  // GET CLIENTS BY PROJECT
  // ============================================================

  @Get('project/:projectId')
  findByProject(
    @Param(
      'projectId',
      ParseIntPipe,
    )
    projectId: number,
  ) {
    return this.clientsService.findByProject(
      projectId,
    );
  }

  // ============================================================
  // GET CLIENT BY ID
  // ============================================================

  @Get(':id')
  findOne(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.clientsService.findOne(id);
  }

  // ============================================================
  // CREATE CLIENT
  // ============================================================

  @Post()
  create(
    @Body() body: any,
  ) {
    return this.clientsService.create(
      body,
    );
  }

  // ============================================================
  // UPDATE CLIENT
  // ============================================================

  @Patch(':id')
  update(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,

    @Body() body: any,
  ) {
    return this.clientsService.update(
      id,
      body,
    );
  }

  // ============================================================
  // DELETE CLIENT
  // ============================================================

  @Delete(':id')
  remove(
    @Param(
      'id',
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.clientsService.remove(
      id,
    );
  }
}