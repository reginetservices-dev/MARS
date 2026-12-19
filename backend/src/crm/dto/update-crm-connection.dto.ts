import { CrmAuthType, CrmConnectionStatus } from '../../../generated/prisma/client';

export class UpdateCrmConnectionDto {
  name?: string;
  provider?: string;
  baseUrl?: string;

  authType?: CrmAuthType;

  apiKey?: string | null;
  bearerToken?: string | null;

  username?: string | null;
  password?: string | null;

  status?: CrmConnectionStatus;
  isActive?: boolean;
}