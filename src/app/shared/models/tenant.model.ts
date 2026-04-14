import { PaginatedRequest } from './pagination.model';

import { TenantBusinessDomain, TenantRank, TenantStatus, TenantType } from '../enums/tenant.enums';

export type TenantStatusFilter = 'all' | TenantStatus;

export interface TenantContactPerson {
  name: string;
  email: string;
  phone: string;
}

export interface TenantAccountManager {
  username?: string | null;
}

export interface TenantManager {
  id?: string | null;
  username?: string | null;
  name?: string | null;
  email?: string | null;
}

export interface TenantAttachment {
  id: string;
  originalFileName?: string | null;
}

export interface Tenant {
  id: string;
  name: string;
  nameAr: string;

  companyUniqueNumber?: number | null;

  tenantManagerId?: string | null;
  tenantManager?: TenantManager | null;

  tenantType: TenantType;
  businessDomain: TenantBusinessDomain;
  rank: TenantRank;
  status: TenantStatus;

  dataRegion: string;
  gdprCompliance: boolean;

  attachmentIds?: string[] | null;
  contactPerson?: TenantContactPerson | null;
  accountManager?: TenantAccountManager | null;
  attachments?: TenantAttachment[] | null;

  createdAt: string;
  modifiedAt: string;
}

export interface CreateTenantRequest {
  name: string;
  nameAr: string;
  tenantType: TenantType;
  businessDomain: TenantBusinessDomain;
  rank: TenantRank;
  companyUniqueNumber?: number | null | undefined;

  dataRegion: string;
  gdprCompliance: boolean;

  contactPerson: TenantContactPerson;

  tenantManagerUsername: string;
  attachmentIds?: string[] | null | undefined;
}

export interface UpdateTenantRequest {
  id: string;

  name: string;
  nameAr: string;
  tenantType: TenantType;
  businessDomain: TenantBusinessDomain;
  rank: TenantRank;
  companyUniqueNumber?: number | null;

  dataRegion: string;
  gdprCompliance: boolean;

  contactPerson: TenantContactPerson;

  tenantManagerUsername: string;
  attachmentIds?: string[] | null;
}

export interface UpdateTenantStatusRequest {
  id: string;
  status: TenantStatus;
}

export interface TenantListFilter extends PaginatedRequest {
  status?: TenantStatus | null;
  tenantType?: TenantType | null;
  businessDomain?: TenantBusinessDomain | null;
  rank?: TenantRank | null;
}
