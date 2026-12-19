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

import { CrmService } from './crm.service';

@Controller('crm')
export class CrmController {
  constructor(
    private readonly crmService: CrmService,
  ) {}

  // ============================================================
  // CRM CONNECTIONS
  // ============================================================

  @Post('connections')
  create(@Body() body: any) {
    return this.crmService.create(body);
  }

  @Get('connections')
  findAll() {
    return this.crmService.findAll();
  }

  @Get('connections/project/:projectId')
  findByProject(
    @Param('projectId', ParseIntPipe)
    projectId: number,
  ) {
    return this.crmService.findByProject(projectId);
  }

  @Get('connections/:id')
  findOne(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.findOne(id);
  }

  @Patch('connections/:id')
  update(
    @Param('id', ParseIntPipe)
    id: number,
    @Body() body: any,
  ) {
    return this.crmService.update(id, body);
  }

  @Delete('connections/:id')
  remove(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.remove(id);
  }

  @Post('connections/:id/activate')
  activate(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.activate(id);
  }

  @Post('connections/:id/deactivate')
  deactivate(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.deactivate(id);
  }

  @Post('connections/:id/test')
  testConnection(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.testConnection(id);
  }

  // ============================================================
  // CRM API ENDPOINTS
  // ============================================================

  @Post('connections/:connectionId/endpoints')
  createEndpoint(
    @Param('connectionId', ParseIntPipe)
    connectionId: number,
    @Body() body: any,
  ) {
    return this.crmService.createEndpoint(
      connectionId,
      body,
    );
  }

  @Get('connections/:connectionId/endpoints')
  findEndpoints(
    @Param('connectionId', ParseIntPipe)
    connectionId: number,
  ) {
    return this.crmService.findEndpoints(
      connectionId,
    );
  }

  @Get('endpoints/:id')
  findEndpoint(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.findEndpoint(id);
  }

  @Patch('endpoints/:id')
  updateEndpoint(
    @Param('id', ParseIntPipe)
    id: number,
    @Body() body: any,
  ) {
    return this.crmService.updateEndpoint(
      id,
      body,
    );
  }

  @Delete('endpoints/:id')
  removeEndpoint(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.removeEndpoint(id);
  }

  // ============================================================
  // TEST INDIVIDUAL CRM API
  // ============================================================

  @Post('endpoints/:id/test')
  testEndpoint(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.testEndpoint(id);
  }

  // ============================================================
  // SYNC CRM CUSTOMER DATA TO MARS CLIENTS
  // ============================================================

  @Post('endpoints/:id/sync')
  syncEndpoint(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.crmService.syncEndpoint(id);
  }
}