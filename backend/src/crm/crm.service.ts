import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  CrmAuthType,
  CrmConnectionStatus,
  CrmHttpMethod,
} from '../../generated/prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import {
  CreateCrmConnectionDto,
  UpdateCrmConnectionDto,
  CreateEndpointDto,
  UpdateEndpointDto,
} from './dto';

@Injectable()
export class CrmService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ============================================================
  // CREATE CRM CONNECTION
  // ============================================================

  async create(
    data: CreateCrmConnectionDto,
  ) {
    if (!data.projectId) {
      throw new BadRequestException(
        'Project ID is required.',
      );
    }

    if (!data.name?.trim()) {
      throw new BadRequestException(
        'CRM name is required.',
      );
    }

    if (!data.provider?.trim()) {
      throw new BadRequestException(
        'CRM provider is required.',
      );
    }

    if (!data.baseUrl?.trim()) {
      throw new BadRequestException(
        'CRM base URL is required.',
      );
    }

    if (!data.authType) {
      throw new BadRequestException(
        'Authentication type is required.',
      );
    }

    const project =
      await this.prisma.project.findUnique({
        where: {
          id: data.projectId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${data.projectId} not found.`,
      );
    }

    this.validateAuthentication(data);

    const authType =
      data.authType as CrmAuthType;

    return this.prisma.crmConnection.create({
      data: {
        projectId: data.projectId,

        name: data.name.trim(),

        provider: data.provider.trim(),

        baseUrl: data.baseUrl.trim(),

        authType,

        apiKey:
          data.apiKey?.trim() || null,

        bearerToken:
          data.bearerToken?.trim() || null,

        username:
          data.username?.trim() || null,

        password:
          data.password?.trim() || null,

        status:
          CrmConnectionStatus.INACTIVE,

        isActive: false,
      },

      select: this.safeSelect(),
    });
  }

  // ============================================================
  // GET ALL CRM CONNECTIONS
  // ============================================================

  async findAll() {
    const connections =
      await this.prisma.crmConnection.findMany({
        orderBy: {
          createdAt: 'desc',
        },

        select: this.safeSelect(),
      });

    return {
      value: connections,
      Count: connections.length,
    };
  }

  // ============================================================
  // GET CRM CONNECTIONS BY PROJECT
  // ============================================================

  async findByProject(
    projectId: number,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: {
          id: projectId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${projectId} not found.`,
      );
    }

    const connections =
      await this.prisma.crmConnection.findMany({
        where: {
          projectId,
        },

        orderBy: {
          createdAt: 'desc',
        },

        select: this.safeSelect(),
      });

    return {
      value: connections,
      Count: connections.length,
    };
  }

  // ============================================================
  // GET CRM CONNECTION BY ID
  // ============================================================

  async findOne(id: number) {
    const connection =
      await this.prisma.crmConnection.findUnique({
        where: {
          id,
        },

        select: this.safeSelect(),
      });

    if (!connection) {
      throw new NotFoundException(
        `CRM connection with ID ${id} not found.`,
      );
    }

    return connection;
  }

  // ============================================================
  // UPDATE CRM CONNECTION
  // ============================================================

  async update(
    id: number,
    data: UpdateCrmConnectionDto,
  ) {
    const existing =
      await this.prisma.crmConnection.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `CRM connection with ID ${id} not found.`,
      );
    }

    const authType =
      data.authType !== undefined
        ? (data.authType as CrmAuthType)
        : existing.authType;

    const mergedData: CreateCrmConnectionDto = {
      projectId:
        existing.projectId,

      name:
        data.name ??
        existing.name,

      provider:
        data.provider ??
        existing.provider,

      baseUrl:
        data.baseUrl ??
        existing.baseUrl,

      authType,

      apiKey:
        data.apiKey !== undefined
          ? data.apiKey ?? undefined
          : existing.apiKey ?? undefined,

      bearerToken:
        data.bearerToken !== undefined
          ? data.bearerToken ?? undefined
          : existing.bearerToken ?? undefined,

      username:
        data.username !== undefined
          ? data.username ?? undefined
          : existing.username ?? undefined,

      password:
        data.password !== undefined
          ? data.password ?? undefined
          : existing.password ?? undefined,
    };

    this.validateAuthentication(
      mergedData,
    );

    return this.prisma.crmConnection.update({
      where: {
        id,
      },

      data: {
        ...(data.name !== undefined && {
          name: data.name.trim(),
        }),

        ...(data.provider !== undefined && {
          provider: data.provider.trim(),
        }),

        ...(data.baseUrl !== undefined && {
          baseUrl: data.baseUrl.trim(),
        }),

        ...(data.authType !== undefined && {
          authType: data.authType,
        }),

        ...(data.apiKey !== undefined && {
          apiKey: data.apiKey || null,
        }),

        ...(data.bearerToken !== undefined && {
          bearerToken:
            data.bearerToken || null,
        }),

        ...(data.username !== undefined && {
          username:
            data.username || null,
        }),

        ...(data.password !== undefined && {
          password:
            data.password || null,
        }),

        ...(data.status !== undefined && {
          status: data.status,
        }),

        ...(data.isActive !== undefined && {
          isActive: data.isActive,
        }),
      },

      select: this.safeSelect(),
    });
  }

  // ============================================================
  // DELETE CRM CONNECTION
  // ============================================================

  async remove(id: number) {
    const existing =
      await this.prisma.crmConnection.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `CRM connection with ID ${id} not found.`,
      );
    }

    await this.prisma.crmConnection.delete({
      where: {
        id,
      },
    });

    return {
      message:
        'CRM connection deleted successfully.',
    };
  }

  // ============================================================
  // ACTIVATE CRM
  // ============================================================

  async activate(id: number) {
    const existing =
      await this.prisma.crmConnection.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `CRM connection with ID ${id} not found.`,
      );
    }

    return this.prisma.crmConnection.update({
      where: {
        id,
      },

      data: {
        isActive: true,

        status:
          CrmConnectionStatus.ACTIVE,
      },

      select: this.safeSelect(),
    });
  }

  // ============================================================
  // DEACTIVATE CRM
  // ============================================================

  async deactivate(id: number) {
    const existing =
      await this.prisma.crmConnection.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `CRM connection with ID ${id} not found.`,
      );
    }

    return this.prisma.crmConnection.update({
      where: {
        id,
      },

      data: {
        isActive: false,

        status:
          CrmConnectionStatus.INACTIVE,
      },

      select: this.safeSelect(),
    });
  }

  // ============================================================
  // TEST CRM CONNECTION
  // ============================================================

  async testConnection(id: number) {
    const connection =
      await this.prisma.crmConnection.findUnique({
        where: {
          id,
        },
      });

    if (!connection) {
      throw new NotFoundException(
        `CRM connection with ID ${id} not found.`,
      );
    }

    try {
      const headers: Record<
        string,
        string
      > = {
        Accept: 'application/json',
      };

      this.applyAuthentication(
        connection,
        headers,
      );

      const response =
        await fetch(
          connection.baseUrl,
          {
            method: 'GET',
            headers,
          },
        );

      const success =
        response.ok;

      await this.prisma.crmConnection.update({
        where: {
          id,
        },

        data: {
          status:
            success
              ? CrmConnectionStatus.ACTIVE
              : CrmConnectionStatus.ERROR,

          isActive: success,

          lastSyncAt: new Date(),

          lastSyncStatus:
            success
              ? 'SUCCESS'
              : 'FAILED',

          lastSyncMessage:
            success
              ? `CRM connection successful. HTTP ${response.status}.`
              : `CRM connection failed. HTTP ${response.status}.`,
        },
      });

      return {
        success,

        statusCode:
          response.status,

        message:
          success
            ? 'CRM connection successful.'
            : `CRM connection failed with HTTP ${response.status}.`,
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to connect to CRM.';

      await this.prisma.crmConnection.update({
        where: {
          id,
        },

        data: {
          status:
            CrmConnectionStatus.ERROR,

          isActive: false,

          lastSyncAt: new Date(),

          lastSyncStatus: 'FAILED',

          lastSyncMessage: message,
        },
      });

      return {
        success: false,

        statusCode: null,

        message,
      };
    }
  }

  // ============================================================
  // CREATE CRM API ENDPOINT
  // ============================================================

  async createEndpoint(
    connectionId: number,
    data: CreateEndpointDto,
  ) {
    const connection =
      await this.prisma.crmConnection.findUnique({
        where: {
          id: connectionId,
        },
      });

    if (!connection) {
      throw new NotFoundException(
        `CRM connection with ID ${connectionId} not found.`,
      );
    }

    if (!data.name?.trim()) {
      throw new BadRequestException(
        'Endpoint name is required.',
      );
    }

    if (!data.apiType?.trim()) {
      throw new BadRequestException(
        'API type is required.',
      );
    }

    if (!data.path?.trim()) {
      throw new BadRequestException(
        'API path is required.',
      );
    }

    const method =
      (
        data.method ||
        'GET'
      )
        .trim()
        .toUpperCase();

    if (
      method !== 'GET' &&
      method !== 'POST'
    ) {
      throw new BadRequestException(
        'Only GET and POST methods are currently supported.',
      );
    }

    return this.prisma.crmApiEndpoint.create({
      data: {
        crmConnectionId:
          connectionId,

        name:
          data.name.trim(),

        description:
          data.description?.trim() ||
          null,

        apiType:
          data.apiType
            .trim()
            .toUpperCase(),

        method:
          method as CrmHttpMethod,

        path:
          data.path.trim(),

        fullUrl:
          data.fullUrl?.trim() ||
          null,

        requestContentType:
          data.requestContentType ||
          'application/json',

        responseContentType:
          data.responseContentType ||
          'application/json',

        paginationEnabled:
          data.paginationEnabled ??
          false,

        pageParameter:
          data.pageParameter?.trim() ||
          null,

        limitParameter:
          data.limitParameter?.trim() ||
          null,

        defaultPageSize:
          data.defaultPageSize ??
          null,

        clientIdField:
          data.clientIdField?.trim() ||
          null,

        firstNameField:
          data.firstNameField?.trim() ||
          null,

        lastNameField:
          data.lastNameField?.trim() ||
          null,

        emailField:
          data.emailField?.trim() ||
          null,

        phoneField:
          data.phoneField?.trim() ||
          null,

        addressField:
          data.addressField?.trim() ||
          null,

        projectField:
          data.projectField?.trim() ||
          null,

        unitNumberField:
          data.unitNumberField?.trim() ||
          null,

        isActive:
          data.isActive ??
          true,
      },
    });
  }

  // ============================================================
  // GET ALL ENDPOINTS FOR CRM
  // ============================================================

  async findEndpoints(
    connectionId: number,
  ) {
    const connection =
      await this.prisma.crmConnection.findUnique({
        where: {
          id: connectionId,
        },
      });

    if (!connection) {
      throw new NotFoundException(
        `CRM connection with ID ${connectionId} not found.`,
      );
    }

    const endpoints =
      await this.prisma.crmApiEndpoint.findMany({
        where: {
          crmConnectionId:
            connectionId,
        },

        orderBy: {
          createdAt: 'desc',
        },
      });

    return {
      value: endpoints,

      Count:
        endpoints.length,
    };
  }

  // ============================================================
  // GET ENDPOINT BY ID
  // ============================================================

  async findEndpoint(
    id: number,
  ) {
    const endpoint =
      await this.prisma.crmApiEndpoint.findUnique({
        where: {
          id,
        },
      });

    if (!endpoint) {
      throw new NotFoundException(
        `CRM API endpoint with ID ${id} not found.`,
      );
    }

    return endpoint;
  }

  // ============================================================
  // UPDATE CRM API ENDPOINT
  // ============================================================

  async updateEndpoint(
    id: number,
    data: UpdateEndpointDto,
  ) {
    const existing =
      await this.prisma.crmApiEndpoint.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `CRM API endpoint with ID ${id} not found.`,
      );
    }

    if (
      data.name !== undefined &&
      !data.name.trim()
    ) {
      throw new BadRequestException(
        'Endpoint name cannot be empty.',
      );
    }

    if (
      data.apiType !== undefined &&
      !data.apiType.trim()
    ) {
      throw new BadRequestException(
        'API type cannot be empty.',
      );
    }

    if (
      data.path !== undefined &&
      !data.path.trim()
    ) {
      throw new BadRequestException(
        'API path cannot be empty.',
      );
    }

    const method =
      data.method !== undefined
        ? data.method
            .trim()
            .toUpperCase()
        : undefined;

    if (
      method !== undefined &&
      method !== 'GET' &&
      method !== 'POST'
    ) {
      throw new BadRequestException(
        'Only GET and POST methods are currently supported.',
      );
    }

    return this.prisma.crmApiEndpoint.update({
      where: {
        id,
      },

      data: {
        ...(data.name !== undefined && {
          name: data.name.trim(),
        }),

        ...(data.description !== undefined && {
          description:
            data.description.trim() ||
            null,
        }),

        ...(data.apiType !== undefined && {
          apiType:
            data.apiType
              .trim()
              .toUpperCase(),
        }),

        ...(method !== undefined && {
          method:
            method as CrmHttpMethod,
        }),

        ...(data.path !== undefined && {
          path: data.path.trim(),
        }),

        ...(data.fullUrl !== undefined && {
          fullUrl:
            data.fullUrl?.trim() ||
            null,
        }),

        ...(data.requestContentType !== undefined && {
          requestContentType:
            data.requestContentType ||
            null,
        }),

        ...(data.responseContentType !== undefined && {
          responseContentType:
            data.responseContentType ||
            null,
        }),

        ...(data.paginationEnabled !== undefined && {
          paginationEnabled:
            data.paginationEnabled,
        }),

        ...(data.pageParameter !== undefined && {
          pageParameter:
            data.pageParameter?.trim() ||
            null,
        }),

        ...(data.limitParameter !== undefined && {
          limitParameter:
            data.limitParameter?.trim() ||
            null,
        }),

        ...(data.defaultPageSize !== undefined && {
          defaultPageSize:
            data.defaultPageSize ??
            null,
        }),

        ...(data.clientIdField !== undefined && {
          clientIdField:
            data.clientIdField?.trim() ||
            null,
        }),

        ...(data.firstNameField !== undefined && {
          firstNameField:
            data.firstNameField?.trim() ||
            null,
        }),

        ...(data.lastNameField !== undefined && {
          lastNameField:
            data.lastNameField?.trim() ||
            null,
        }),

        ...(data.emailField !== undefined && {
          emailField:
            data.emailField?.trim() ||
            null,
        }),

        ...(data.phoneField !== undefined && {
          phoneField:
            data.phoneField?.trim() ||
            null,
        }),

        ...(data.addressField !== undefined && {
          addressField:
            data.addressField?.trim() ||
            null,
        }),

        ...(data.projectField !== undefined && {
          projectField:
            data.projectField?.trim() ||
            null,
        }),

        ...(data.unitNumberField !== undefined && {
          unitNumberField:
            data.unitNumberField?.trim() ||
            null,
        }),

        ...(data.isActive !== undefined && {
          isActive:
            data.isActive,
        }),
      },
    });
  }

  // ============================================================
  // DELETE CRM API ENDPOINT
  // ============================================================

  async removeEndpoint(
    id: number,
  ) {
    const existing =
      await this.prisma.crmApiEndpoint.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `CRM API endpoint with ID ${id} not found.`,
      );
    }

    await this.prisma.crmApiEndpoint.delete({
      where: {
        id,
      },
    });

    return {
      message:
        'CRM API endpoint deleted successfully.',
    };
  }

  // ============================================================
  // TEST CRM API ENDPOINT
  // ============================================================

  async testEndpoint(
    id: number,
  ) {
    const endpoint =
      await this.prisma.crmApiEndpoint.findUnique({
        where: {
          id,
        },

        include: {
          crmConnection: true,
        },
      });

    if (!endpoint) {
      throw new NotFoundException(
        `CRM API endpoint with ID ${id} not found.`,
      );
    }

    const connection =
      endpoint.crmConnection;

    if (!connection.isActive) {
      throw new BadRequestException(
        'CRM connection is not active. Activate the CRM connection first.',
      );
    }

    try {
      const headers: Record<
        string,
        string
      > = {
        Accept:
          endpoint.responseContentType ||
          'application/json',
      };

      this.applyAuthentication(
        connection,
        headers,
      );

      let url =
        endpoint.fullUrl ||
        this.buildEndpointUrl(
          connection.baseUrl,
          endpoint.path,
        );

      if (
        endpoint.paginationEnabled
      ) {
        const pageParameter =
          endpoint.pageParameter ||
          'page';

        const limitParameter =
          endpoint.limitParameter ||
          'limit';

        const pageSize =
          endpoint.defaultPageSize ||
          100;

        const urlObject =
          new URL(url);

        urlObject.searchParams.set(
          pageParameter,
          '1',
        );

        urlObject.searchParams.set(
          limitParameter,
          String(pageSize),
        );

        url =
          urlObject.toString();
      }

      let body:
        | string
        | undefined;

      if (
        endpoint.method ===
        CrmHttpMethod.POST
      ) {
        headers['Content-Type'] =
          endpoint.requestContentType ||
          'application/json';

        if (
          endpoint.paginationEnabled
        ) {
          body =
            JSON.stringify({
              [endpoint.pageParameter ||
                'page']:
                1,

              [endpoint.limitParameter ||
                'limit']:
                endpoint.defaultPageSize ||
                100,
            });
        }
      }

      const method =
        endpoint.method.toUpperCase();

      const response =
        await fetch(url, {
          method,
          headers,
          body,
        });

      const responseText =
        await response.text();

      const success =
        response.ok;

      let responseData:
        | unknown
        | null = null;

      try {
        responseData =
          responseText
            ? JSON.parse(
                responseText,
              )
            : null;
      } catch {
        responseData =
          responseText;
      }

      await this.prisma.crmApiEndpoint.update({
        where: {
          id,
        },

        data: {
          lastSyncAt:
            new Date(),

          lastSyncStatus:
            success
              ? 'SUCCESS'
              : 'FAILED',

          lastSyncMessage:
            success
              ? `API test successful. HTTP ${response.status}.`
              : `API test failed. HTTP ${response.status}.`,
        },
      });

      return {
        success,

        statusCode:
          response.status,

        url,

        method,

        data:
          responseData,

        message:
          success
            ? 'CRM API endpoint test successful.'
            : `CRM API endpoint test failed with HTTP ${response.status}.`,
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to connect to CRM API.';

      await this.prisma.crmApiEndpoint.update({
        where: {
          id,
        },

        data: {
          lastSyncAt:
            new Date(),

          lastSyncStatus:
            'FAILED',

          lastSyncMessage:
            message,
        },
      });

      return {
        success: false,

        statusCode: null,

        message,
      };
    }
  }

  // ============================================================
  // SYNC CRM CUSTOMERS TO MARS CLIENTS
  // ============================================================

  async syncEndpoint(
    id: number,
  ) {
    const endpoint =
      await this.prisma.crmApiEndpoint.findUnique({
        where: {
          id,
        },

        include: {
          crmConnection: true,
        },
      });

    if (!endpoint) {
      throw new NotFoundException(
        `CRM API endpoint with ID ${id} not found.`,
      );
    }

    if (
      endpoint.apiType.toUpperCase() !==
      'CUSTOMER'
    ) {
      throw new BadRequestException(
        'This endpoint is not configured as a CUSTOMER endpoint.',
      );
    }

    const connection =
      endpoint.crmConnection;

    if (!connection.isActive) {
      throw new BadRequestException(
        'CRM connection is not active.',
      );
    }

    try {
      const headers: Record<
        string,
        string
      > = {
        Accept:
          endpoint.responseContentType ||
          'application/json',
      };

      this.applyAuthentication(
        connection,
        headers,
      );

      let url =
        endpoint.fullUrl ||
        this.buildEndpointUrl(
          connection.baseUrl,
          endpoint.path,
        );

      if (
        endpoint.paginationEnabled
      ) {
        const urlObject =
          new URL(url);

        urlObject.searchParams.set(
          endpoint.pageParameter ||
            'page',
          '1',
        );

        urlObject.searchParams.set(
          endpoint.limitParameter ||
            'limit',
          String(
            endpoint.defaultPageSize ||
              100,
          ),
        );

        url =
          urlObject.toString();
      }

      let body:
        | string
        | undefined;

      if (
        endpoint.method ===
        CrmHttpMethod.POST
      ) {
        headers['Content-Type'] =
          endpoint.requestContentType ||
          'application/json';

        if (
          endpoint.paginationEnabled
        ) {
          body =
            JSON.stringify({
              [endpoint.pageParameter ||
                'page']:
                1,

              [endpoint.limitParameter ||
                'limit']:
                endpoint.defaultPageSize ||
                100,
            });
        }
      }

      // --------------------------------------------------------
      // CALL CRM API
      // --------------------------------------------------------

      const response =
        await fetch(url, {
          method:
            endpoint.method.toUpperCase(),

          headers,

          body,
        });

      const responseText =
        await response.text();

      if (!response.ok) {
        const message =
          `CRM API returned HTTP ${response.status}.`;

        await this.updateSyncFailure(
          id,
          connection.id,
          message,
        );

        return {
          success: false,

          statusCode:
            response.status,

          totalFetched: 0,

          created: 0,

          updated: 0,

          skipped: 0,

          failed: 0,

          message,

          data: responseText,
        };
      }

      // --------------------------------------------------------
      // PARSE JSON
      // --------------------------------------------------------

      let responseData: any;

      try {
        responseData =
          responseText
            ? JSON.parse(
                responseText,
              )
            : null;
      } catch {
        throw new BadRequestException(
          'CRM API returned invalid JSON.',
        );
      }

      // --------------------------------------------------------
      // EXTRACT CUSTOMER RECORDS
      // --------------------------------------------------------

      const customers =
        this.extractCustomerRecords(
          responseData,
        );

      if (
        !Array.isArray(customers)
      ) {
        throw new BadRequestException(
          'Unable to identify customer records in CRM response.',
        );
      }

      let created = 0;
      let updated = 0;
      let skipped = 0;
      let failed = 0;

      // --------------------------------------------------------
      // PROCESS CUSTOMERS
      // --------------------------------------------------------

      for (
        const customer of customers
      ) {
        try {
          const clientCode =
            this.getMappedValue(
              customer,
              endpoint.clientIdField,
            );

          const firstName =
            this.getMappedValue(
              customer,
              endpoint.firstNameField,
            );

          const lastName =
            this.getMappedValue(
              customer,
              endpoint.lastNameField,
            );

          const email =
            this.getMappedValue(
              customer,
              endpoint.emailField,
            );

          const phone =
            this.getMappedValue(
              customer,
              endpoint.phoneField,
            );

          const address =
            this.getMappedValue(
              customer,
              endpoint.addressField,
            );

          const unitNumber =
            this.getMappedValue(
              customer,
              endpoint.unitNumberField,
            );

          // ----------------------------------------------------
          // REQUIRED FIELDS
          // ----------------------------------------------------

          if (
            clientCode === undefined ||
            clientCode === null ||
            String(clientCode).trim() === ''
          ) {
            skipped++;
            continue;
          }

          if (
            firstName === undefined ||
            firstName === null ||
            String(firstName).trim() === ''
          ) {
            skipped++;
            continue;
          }

          // ----------------------------------------------------
          // PROJECT
          // ----------------------------------------------------

          const projectValue =
            this.getMappedValue(
              customer,
              endpoint.projectField,
            );

          let projectId =
            connection.projectId;

          if (
            projectValue !==
              undefined &&
            projectValue !== null &&
            String(
              projectValue,
            ).trim() !== ''
          ) {
            const parsedProjectId =
              Number(projectValue);

            if (
              Number.isInteger(
                parsedProjectId,
              ) &&
              parsedProjectId > 0
            ) {
              const project =
                await this.prisma.project.findUnique({
                  where: {
                    id:
                      parsedProjectId,
                  },
                });

              if (project) {
                projectId =
                  project.id;
              }
            }
          }

          // ----------------------------------------------------
          // FIND EXISTING CLIENT
          // ----------------------------------------------------

          const existing =
            await this.prisma.client.findUnique({
              where: {
                clientCode:
                  String(
                    clientCode,
                  ),
              },
            });

          // ----------------------------------------------------
          // UPDATE CLIENT
          // ----------------------------------------------------

          if (existing) {
            await this.prisma.client.update({
              where: {
                id: existing.id,
              },

              data: {
                firstName:
                  String(
                    firstName,
                  ),

                lastName:
                  lastName !==
                    undefined &&
                  lastName !== null
                    ? String(
                        lastName,
                      )
                    : null,

                email:
                  email !==
                    undefined &&
                  email !== null
                    ? String(
                        email,
                      )
                    : null,

                phone:
                  phone !==
                    undefined &&
                  phone !== null
                    ? String(
                        phone,
                      )
                    : null,

                address:
                  address !==
                    undefined &&
                  address !== null
                    ? String(
                        address,
                      )
                    : null,

                projectId,
              },
            });

            updated++;

            continue;
          }

          // ----------------------------------------------------
          // CREATE CLIENT
          // ----------------------------------------------------

          await this.prisma.client.create({
            data: {
              clientCode:
                String(
                  clientCode,
                ),

              firstName:
                String(
                  firstName,
                ),

              lastName:
                lastName !==
                  undefined &&
                lastName !== null
                  ? String(
                      lastName,
                    )
                  : null,

              email:
                email !==
                  undefined &&
                email !== null
                  ? String(
                      email,
                    )
                  : null,

              phone:
                phone !==
                  undefined &&
                phone !== null
                  ? String(
                      phone,
                    )
                  : null,

              address:
                address !==
                  undefined &&
                address !== null
                  ? String(
                      address,
                    )
                  : null,

              projectId,
            },
          });

          created++;
        } catch (error) {
          failed++;

          console.error(
            'CRM customer sync error:',
            error,
          );
        }
      }

      // --------------------------------------------------------
      // SYNC RESULT
      // --------------------------------------------------------

      const message =
        `CRM customer synchronization completed. ` +
        `Fetched: ${customers.length}, ` +
        `Created: ${created}, ` +
        `Updated: ${updated}, ` +
        `Skipped: ${skipped}, ` +
        `Failed: ${failed}.`;

      await this.prisma.crmApiEndpoint.update({
        where: {
          id,
        },

        data: {
          lastSyncAt:
            new Date(),

          lastSyncStatus:
            failed > 0
              ? 'PARTIAL'
              : 'SUCCESS',

          lastSyncMessage:
            message,
        },
      });

      await this.prisma.crmConnection.update({
        where: {
          id:
            connection.id,
        },

        data: {
          lastSyncAt:
            new Date(),

          lastSyncStatus:
            failed > 0
              ? 'PARTIAL'
              : 'SUCCESS',

          lastSyncMessage:
            message,
        },
      });

      return {
        success: true,

        endpointId:
          id,

        statusCode:
          response.status,

        totalFetched:
          customers.length,

        created,

        updated,

        skipped,

        failed,

        message,
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'CRM customer synchronization failed.';

      await this.prisma.crmApiEndpoint.update({
        where: {
          id,
        },

        data: {
          lastSyncAt:
            new Date(),

          lastSyncStatus:
            'FAILED',

          lastSyncMessage:
            message,
        },
      });

      throw new BadRequestException(
        message,
      );
    }
  }

  // ============================================================
  // EXTRACT CUSTOMER RECORDS
  // ============================================================

  private extractCustomerRecords(
    responseData: any,
  ): any[] {
    if (
      Array.isArray(
        responseData,
      )
    ) {
      return responseData;
    }

    if (
      responseData &&
      Array.isArray(
        responseData.data,
      )
    ) {
      return responseData.data;
    }

    if (
      responseData &&
      Array.isArray(
        responseData.customers,
      )
    ) {
      return responseData.customers;
    }

    if (
      responseData &&
      Array.isArray(
        responseData.results,
      )
    ) {
      return responseData.results;
    }

    if (
      responseData &&
      Array.isArray(
        responseData.items,
      )
    ) {
      return responseData.items;
    }

    if (
      responseData &&
      responseData.data &&
      Array.isArray(
        responseData.data.items,
      )
    ) {
      return responseData.data.items;
    }

    return [];
  }

  // ============================================================
  // GET MAPPED CRM VALUE
  // ============================================================

  private getMappedValue(
    customer: any,
    field?: string | null,
  ): any {
    if (!field) {
      return undefined;
    }

    const parts =
      field.split('.');

    let value =
      customer;

    for (
      const part of parts
    ) {
      if (
        value === null ||
        value === undefined
      ) {
        return undefined;
      }

      value =
        value[part];
    }

    return value;
  }

  // ============================================================
  // BUILD ENDPOINT URL
  // ============================================================

  private buildEndpointUrl(
    baseUrl: string,
    path: string,
  ) {
    const base =
      baseUrl.replace(
        /\/+$/,
        '',
      );

    const endpointPath =
      path.replace(
        /^\/+/,
        '',
      );

    return `${base}/${endpointPath}`;
  }

  // ============================================================
  // APPLY CRM AUTHENTICATION
  // ============================================================

  private applyAuthentication(
    connection: any,
    headers: Record<
      string,
      string
    >,
  ) {
    // ----------------------------------------------------------
    // API KEY
    // ----------------------------------------------------------

    if (
      connection.authType ===
      CrmAuthType.API_KEY
    ) {
      if (connection.apiKey) {
        headers['X-API-Key'] =
          connection.apiKey;
      }
    }

    // ----------------------------------------------------------
    // BEARER TOKEN
    // ----------------------------------------------------------

    if (
      connection.authType ===
      CrmAuthType.BEARER_TOKEN
    ) {
      if (
        connection.bearerToken
      ) {
        headers.Authorization =
          `Bearer ${connection.bearerToken}`;
      }
    }

    // ----------------------------------------------------------
    // BASIC AUTH
    // ----------------------------------------------------------

    if (
      connection.authType ===
      CrmAuthType.BASIC_AUTH
    ) {
      if (
        connection.username &&
        connection.password
      ) {
        const credentials =
          Buffer.from(
            `${connection.username}:${connection.password}`,
          ).toString('base64');

        headers.Authorization =
          `Basic ${credentials}`;
      }
    }
  }

  // ============================================================
  // UPDATE SYNC FAILURE
  // ============================================================

  private async updateSyncFailure(
    endpointId: number,
    connectionId: number,
    message: string,
  ) {
    await this.prisma.crmApiEndpoint.update({
      where: {
        id: endpointId,
      },

      data: {
        lastSyncAt:
          new Date(),

        lastSyncStatus:
          'FAILED',

        lastSyncMessage:
          message,
      },
    });

    await this.prisma.crmConnection.update({
      where: {
        id: connectionId,
      },

      data: {
        lastSyncAt:
          new Date(),

        lastSyncStatus:
          'FAILED',

        lastSyncMessage:
          message,
      },
    });
  }

  // ============================================================
  // VALIDATE AUTHENTICATION
  // ============================================================

  private validateAuthentication(
    data: CreateCrmConnectionDto,
  ) {
    switch (
      data.authType
    ) {
      case CrmAuthType.API_KEY:
        if (!data.apiKey) {
          throw new BadRequestException(
            'API key is required for API_KEY authentication.',
          );
        }
        break;

      case CrmAuthType.BEARER_TOKEN:
        if (!data.bearerToken) {
          throw new BadRequestException(
            'Bearer token is required for BEARER_TOKEN authentication.',
          );
        }
        break;

      case CrmAuthType.BASIC_AUTH:
        if (
          !data.username ||
          !data.password
        ) {
          throw new BadRequestException(
            'Username and password are required for BASIC_AUTH authentication.',
          );
        }
        break;

      case CrmAuthType.OAUTH2:
        // OAuth2 implementation can be added later.
        break;
    }
  }

  // ============================================================
  // SAFE CRM RESPONSE
  // ============================================================

  private safeSelect() {
    return {
      id: true,

      projectId: true,

      name: true,

      provider: true,

      baseUrl: true,

      authType: true,

      // NEVER return credentials
      apiKey: false,

      bearerToken: false,

      username: false,

      password: false,

      status: true,

      isActive: true,

      lastSyncAt: true,

      lastSyncStatus: true,

      lastSyncMessage: true,

      createdAt: true,

      updatedAt: true,
    };
  }
}