import { CrmHttpMethod } from '../../../generated/prisma/client';

export class UpdateEndpointDto {
  name?: string;
  description?: string;

  apiType?: string;

  method?: CrmHttpMethod | string;

  path?: string;
  fullUrl?: string;

  requestContentType?: string;
  responseContentType?: string;

  paginationEnabled?: boolean;

  pageParameter?: string;
  limitParameter?: string;
  defaultPageSize?: number;

  clientIdField?: string;
  firstNameField?: string;
  lastNameField?: string;
  emailField?: string;
  phoneField?: string;
  addressField?: string;
  projectField?: string;
  unitNumberField?: string;

  isActive?: boolean;
}