export type UserRole = 'admin' | 'user' | 'guest';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  active: boolean;
  image?: string;
}

export interface CreateUserDto {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  active: boolean;
}

export type UpdateUserDto = Partial<CreateUserDto>;

/** Raw shape returned by DummyJSON /users endpoint. */
export interface DummyJsonUser {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: string;
  image?: string;
  [key: string]: unknown;
}

export interface DummyJsonUsersResponse {
  users: DummyJsonUser[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface GetUsersParams {
  limit: number;
  skip: number;
}

/** Maps a DummyJSON user DTO to our internal User model. */
export function mapDummyJsonUser(dto: DummyJsonUser): User {
  const role = normalizeRole(dto.role);

  // Derive a stable created_at from the user id
  const base = new Date('2023-01-01T00:00:00.000Z');
  base.setDate(base.getDate() + dto.id);

  return {
    id: dto.id,
    username: dto.username,
    email: dto.email,
    first_name: dto.firstName,
    last_name: dto.lastName,
    role,
    created_at: base.toISOString(),
    updated_at: new Date().toISOString(),
    // DummyJSON has no active field — default to true, toggled locally
    active: true,
    image: dto.image,
  };
}

function normalizeRole(raw: string): UserRole {
  if (raw === 'admin') return 'admin';
  if (raw === 'moderator') return 'guest';
  return 'user';
}

/** Maps our internal role back to the value DummyJSON expects in filter queries. */
export function toApiRole(role: UserRole | ''): string {
  if (role === 'guest') return 'moderator';
  return role;
}
