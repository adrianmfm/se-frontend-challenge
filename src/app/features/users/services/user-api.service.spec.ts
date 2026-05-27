import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DummyJsonUsersResponse } from '../models/user.model';
import { UserApiService } from './user-api.service';

const MOCK_RESPONSE: DummyJsonUsersResponse = {
  users: [
    {
      id: 1,
      firstName: 'Emily',
      lastName: 'Johnson',
      username: 'emilys',
      email: 'emily@example.com',
      role: 'admin',
      image: 'https://dummyjson.com/icon/emilys/128',
    },
  ],
  total: 208,
  skip: 0,
  limit: 10,
};

describe('UserApiService', () => {
  let service: UserApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getUsers() should map DummyJSON response to our User model', () => {
    service.getUsers({ limit: 10, skip: 0 }).subscribe(result => {
      expect(result.total).toBe(208);
      expect(result.data).toHaveLength(1);
      const user = result.data[0];
      expect(user.first_name).toBe('Emily');
      expect(user.last_name).toBe('Johnson');
      expect(user.role).toBe('admin');
      expect(user.active).toBe(true);
      expect(user.created_at).toBeTruthy();
    });

    const req = httpMock.expectOne(r => r.url.includes('/users'));
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_RESPONSE);
  });

  it('searchUsers() should call /users/search with the query param', () => {
    service.searchUsers('emily', { limit: 10, skip: 0 }).subscribe();

    const req = httpMock.expectOne(r => r.url.includes('/users/search'));
    expect(req.request.params.get('q')).toBe('emily');
    req.flush({ users: [], total: 0, skip: 0, limit: 10 });
  });

  it('getUserById() should call /users/:id and map the response', () => {
    const mockUser = { ...MOCK_RESPONSE.users[0] };
    service.getUserById(1).subscribe(user => {
      expect(user.id).toBe(1);
      expect(user.username).toBe('emilys');
    });

    const req = httpMock.expectOne(r => r.url.includes('/users/1'));
    req.flush(mockUser);
  });

  it('deleteUser() should call DELETE /users/:id', () => {
    service.deleteUser(1).subscribe(res => {
      expect(res.isDeleted).toBe(true);
    });

    const req = httpMock.expectOne(r => r.url.includes('/users/1'));
    expect(req.request.method).toBe('DELETE');
    req.flush({ id: 1, isDeleted: true });
  });

  it('normalises "moderator" role to "guest"', () => {
    const response: DummyJsonUsersResponse = {
      users: [{ ...MOCK_RESPONSE.users[0], role: 'moderator' }],
      total: 1, skip: 0, limit: 10,
    };
    service.getUsers({ limit: 10, skip: 0 }).subscribe(result => {
      expect(result.data[0].role).toBe('guest');
    });
    httpMock.expectOne(r => r.url.includes('/users')).flush(response);
  });
});
