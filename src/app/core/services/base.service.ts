import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';

import { PageResponse, PaginatedRequest } from '../../shared/models/pagination.model';
import { ApiConfigService } from './api-config.service';
import { buildUrl, joinUrl } from '../../shared/utils/url-helper';

export class BaseService<TEntity, TCreate = TEntity, TUpdate = TEntity> {
  protected readonly http = inject(HttpClient);
  protected readonly apiConfig = inject(ApiConfigService);

  protected readonly controllerPath: string;
  protected readonly listPath: string;

  constructor(controllerPath: string, listPath?: string) {
    const trimmed: string = controllerPath.trim();
    if (!trimmed) throw new Error('controllerPath is required.');
    this.controllerPath = trimmed;
    this.listPath = listPath?.trim() ?? 'filter';
  }

  protected get controllerUrl(): string {
    return joinUrl(this.apiConfig.baseUrl, this.controllerPath);
  }

  list<TFilter extends PaginatedRequest, TItem = TEntity>(
    request: Readonly<TFilter>,
  ): Observable<PageResponse<TItem>> {
    if (!request) throw new Error('List request is required.');
    return this.http.post<PageResponse<TItem>>(this.buildUrl(this.listPath), request);
  }

  getById(id: string): Observable<TEntity> {
    return this.http.get<TEntity>(this.buildUrl(this.encodePathParam(id, 'id')));
  }

  create<TResponse = TEntity>(request: Readonly<TCreate>): Observable<TResponse> {
    return this.http.post<TResponse>(this.controllerUrl, request);
  }

  update<TResponse = TEntity>(request: Readonly<TUpdate>): Observable<TResponse> {
    return this.http.put<TResponse>(this.controllerUrl, request);
  }
  patchById<TResponse = TEntity, TBody = Partial<TUpdate>>(
    id: string,
    body: Readonly<TBody>,
  ): Observable<TResponse> {
    return this.http.patch<TResponse>(this.buildUrl(this.encodePathParam(id, 'id')), body);
  }
  delete<TResponse = void>(id: string): Observable<TResponse> {
    return this.http.delete<TResponse>(this.buildUrl(this.encodePathParam(id, 'id')));
  }

  protected encodePathParam(value: string, paramName = 'id'): string {
    const trimmed: string = (value ?? '').trim();
    if (!trimmed) throw new Error(`Missing required path param: ${paramName}.`);
    return encodeURIComponent(trimmed);
  }

  protected buildUrl(...segments: Array<string | null | undefined>): string {
    return buildUrl(this.controllerUrl, ...(segments as string[]));
  }
}
