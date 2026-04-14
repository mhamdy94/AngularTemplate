import { PaginatedRequest } from './pagination.model';
import { SenderNameStatus } from '../enums/sender-name.enums';

export enum SenderNameType {
  Warning = 'Warning',
  Awareness = 'Awareness',
  Service = 'Service',
  Promotional = 'Promotional',
}

export interface SenderNameAuthorizedPerson {
  name: string;
  title: string;
  email: string;
  id: string;
  mobileNumber: string;
  internalPhoneNumber: string;
  city: string;
  poBox: string;
}

export interface CreateSenderNameRequest {
  tenantId: string;
  senderName: string;
  senderType: SenderNameType;
  status: SenderNameApiStatusValue;
  tenantUnifiedNumber?: number | null;
  authorizedPerson: SenderNameAuthorizedPerson;
  attachmentIds?: string[] | null;
}

export const SenderNameTableColumnKey: {
  readonly Id: 'id';
  readonly SenderName: 'senderName';
  readonly Status: 'status';
  readonly ExpiryDate: 'expiryDate';
  readonly EntityName: 'entityName';
  readonly TenantName: 'tenantName';
  readonly CreatedAt: 'createdAt';
} = {
  Id: 'id',
  SenderName: 'senderName',
  Status: 'status',
  ExpiryDate: 'expiryDate',
  EntityName: 'entityName',
  TenantName: 'tenantName',
  CreatedAt: 'createdAt',
} as const;

export const SenderNameTableSortField: {
  readonly ExpiryDate: 1;
  readonly Status: 2;
  readonly CreatedAt: 3;
} = {
  ExpiryDate: 1,
  Status: 2,
  CreatedAt: 3,
} as const;

export type SenderNameStatusCode =
  | SenderNameStatus.None
  | SenderNameStatus.Active
  | SenderNameStatus.WaitingApproval
  | SenderNameStatus.Approved
  | SenderNameStatus.UnderCitcReview
  | SenderNameStatus.Rejected
  | SenderNameStatus.Expired;

export type SenderNameApiStatusValue = SenderNameStatusCode | number | string | null | undefined;

export interface SenderName {
  id: string;
  senderName: string;
  status: SenderNameApiStatusValue;
  expiryDate?: string | null;
  entityName?: string | null;
  tenantName?: string | null;
  createdAt: string;
}

export interface UpdateSenderNameStatusRequest {
  id: string;
  status: SenderNameStatusCode;
}

export type SenderNameStatusFilter = 'all' | SenderNameStatusCode;

export interface SenderNameListFilter extends PaginatedRequest {
  status?: SenderNameStatusCode | null;
  tenantId?: string | null;
}

export type SenderNamePaginationState = { pageNumber: number; pageSize: number };

export type SenderNameStatusOption = {
  labelKey: string;
  value: SenderNameStatusFilter;
};
