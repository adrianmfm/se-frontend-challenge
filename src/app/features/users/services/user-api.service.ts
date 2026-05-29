import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { LoggerService } from '../../../core/services/logger.service';
import {
  CreateUserDto,
  DummyJsonUser,
  DummyJsonUsersResponse,
  GetUsersParams,
  PaginatedResponse,
  UpdateUserDto,
  User,
  mapDummyJsonUser,
  toApiRole,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  private readonly http = inject(HttpClient);
  private readonly logger = inject(LoggerService);

  getUsers(params: GetUsersParams): Observable<PaginatedResponse<User>> {
    const httpParams = new HttpParams().set('limit', params.limit).set('skip', params.skip);

    return this.http.get<DummyJsonUsersResponse>('/users', { params: httpParams }).pipe(
      tap(r => this.logger.debug('getUsers response', { total: r.total, count: r.users.length })),
      map(r => ({
        data: r.users.map(mapDummyJsonUser),
        total: r.total,
        skip: r.skip,
        limit: r.limit,
      })),
    );
  }

  searchUsers(query: string, params: GetUsersParams): Observable<PaginatedResponse<User>> {
    const httpParams = new HttpParams()
      .set('q', query)
      .set('limit', params.limit)
      .set('skip', params.skip);

    return this.http.get<DummyJsonUsersResponse>('/users/search', { params: httpParams }).pipe(
      tap(r => this.logger.debug('searchUsers response', { query, total: r.total })),
      map(r => ({
        data: r.users.map(mapDummyJsonUser),
        total: r.total,
        skip: r.skip,
        limit: r.limit,
      })),
    );
  }

  getUsersByRole(role: string, params: GetUsersParams): Observable<PaginatedResponse<User>> {
    const httpParams = new HttpParams()
      .set('key', 'role')
      .set('value', toApiRole(role as 'admin' | 'user' | 'guest' | '')) // 'guest' → 'moderator'
      .set('limit', params.limit)
      .set('skip', params.skip);

    return this.http.get<DummyJsonUsersResponse>('/users/filter', { params: httpParams }).pipe(
      tap(r => this.logger.debug('getUsersByRole response', { role, total: r.total })),
      map(r => ({
        data: r.users.map(mapDummyJsonUser),
        total: r.total,
        skip: r.skip,
        limit: r.limit,
      })),
    );
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<DummyJsonUser>(`/users/${id}`).pipe(
      tap(() => this.logger.debug('getUserById', { id })),
      map(mapDummyJsonUser),
    );
  }

  createUser(dto: CreateUserDto): Observable<User> {
    const payload = {
      firstName: dto.first_name,
      lastName: dto.last_name,
      username: dto.username,
      email: dto.email,
      role: dto.role,
    };
    return this.http.post<DummyJsonUser>('/users/add', payload).pipe(
      tap(r => this.logger.debug('createUser response', r)),
      map(mapDummyJsonUser),
    );
  }

  updateUser(id: number, dto: UpdateUserDto): Observable<User> {
    const payload: Record<string, unknown> = {};
    if (dto.first_name !== undefined) payload['firstName'] = dto.first_name;
    if (dto.last_name !== undefined) payload['lastName'] = dto.last_name;
    if (dto.username !== undefined) payload['username'] = dto.username;
    if (dto.email !== undefined) payload['email'] = dto.email;
    if (dto.role !== undefined) payload['role'] = dto.role;

    return this.http.put<DummyJsonUser>(`/users/${id}`, payload).pipe(
      tap(() => this.logger.debug('updateUser', { id })),
      map(mapDummyJsonUser),
    );
  }

  deleteUser(id: number): Observable<{ id: number; isDeleted: boolean }> {
    return this.http
      .delete<{ id: number; isDeleted: boolean }>(`/users/${id}`)
      .pipe(tap(() => this.logger.debug('deleteUser', { id })));
  }
}
