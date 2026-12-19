import { CrmAuthType } from '../../../generated/prisma/client';

export class CreateCrmConnectionDto {
  projectId!: number;
  name!: string;
  provider!: string;
  baseUrl!: string;

  authType!: CrmAuthType;

  apiKey?: string;
  bearerToken?: string;

  username?: string;
  password?: string;
}