import { PaginatedRequest } from './pagination.model';

import { EntityClassification, EntityStatus, EntityType } from '../enums/entity.enums';

export type EntityStatusCode = EntityStatus.Inactive | EntityStatus.Active;
export type EntityApiStatusValue = EntityStatusCode | number | string | null | undefined;

export interface EntityAttachment {
  id: string;
  originalFileName?: string | null;
}

export interface EntityApi {
  id: string;
  createdAt: string;
  modifiedAt: string;

  tenantId: string;
  parentId?: string | null;

  name: string;
  type: EntityType;
  classification: EntityClassification;
  status?: EntityApiStatusValue;
  attachmentIds?: string[] | null;
  attachments?: EntityAttachment[] | null;
}

export type Entity = EntityApi;

export interface CreateEntityRequest {
  tenantId: string;
  parentId?: string | null | undefined;
  name: string;
  type: EntityType;
  classification: EntityClassification;
  attachmentIds?: string[] | null | undefined;
}

export interface UpdateEntityRequestApi {
  id: string;
  parentId?: string | null | undefined;
  name: string;
  type: EntityType;
  classification: EntityClassification;
  attachmentIds?: string[] | null | undefined;
}

export type UpdateEntityRequest = UpdateEntityRequestApi;

export interface UpdateEntityStatusRequest {
  id: string;
  status: EntityStatusCode;
}

export interface EntityListFilter extends PaginatedRequest {
  tenantId?: string | null;
  type?: EntityType | null;
  classification?: EntityClassification | null;
}
