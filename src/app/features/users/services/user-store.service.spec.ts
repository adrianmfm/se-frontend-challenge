import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { PaginatedResponse, User } from '../models/user.model';
import { UserApiService } from './user-api.service';
import { UserStoreService } from './user-store.service';

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  first_name: 'Emily',
  last_name: 'Johnson',
  role: 'admin',
  active: true,
  created_at: '2023-01-02T00:00:00.000Z',
  updated_at: new Date().toISOString(),
  ...overrides,
});

const makePageResponse = (users: User[], total = users.length): PaginatedResponse<User> => ({
  data: users,
  total,
  skip: 0,
  limit: 10,
});

describe('UserStoreService', () => {
  let store: UserStoreService;
  let apiService: jasmine.SpyObj<UserApiService>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj<UserApiService>('UserApiService', [
      'getUsers', 'searchUsers', 'getUsersByRole', 'getUserById',
      'createUser', 'updateUser', 'deleteUser',
    ]);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: UserApiService, useValue: spy },
      ],
    });

    store = TestBed.inject(UserStoreService);
    apiService = TestBed.inject(UserApiService) as jasmine.SpyObj<UserApiService>;
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('initial state should have empty users and no error', () => {
    expect(store.users()).toEqual([]);
    expect(store.error()).toBeNull();
    expect(store.loading()).toBeFalse();
  });

  it('loadUsers() should populate the users signal on success', fakeAsync(() => {
    const { of } = require('rxjs');
    const user = makeUser();
    apiService.getUsers.and.returnValue(of(makePageResponse([user])));

    store.loadUsers();
    tick();

    expect(store.users()).toHaveSize(1);
    expect(store.users()[0].username).toBe('emilys');
    expect(store.total()).toBe(1);
    expect(store.loading()).toBeFalse();
  }));

  it('loadUsers() should set error signal when API fails', fakeAsync(() => {
    const { throwError } = require('rxjs');
    apiService.getUsers.and.returnValue(throwError(() => new Error('Network error')));

    store.loadUsers();
    tick();

    expect(store.error()).toBe('Network error');
    expect(store.users()).toHaveSize(0);
  }));

  it('deleteUser() should remove user from the list', fakeAsync(() => {
    const { of } = require('rxjs');
    const user = makeUser();
    apiService.getUsers.and.returnValue(of(makePageResponse([user])));
    apiService.deleteUser.and.returnValue(of({ id: 1, isDeleted: true }));

    store.loadUsers();
    tick();
    expect(store.users()).toHaveSize(1);

    store.deleteUser(1);
    tick();
    expect(store.users()).toHaveSize(0);
  }));

  it('updateUser() should reflect the update in the users list', fakeAsync(() => {
    const { of } = require('rxjs');
    const user = makeUser();
    apiService.getUsers.and.returnValue(of(makePageResponse([user])));
    apiService.updateUser.and.returnValue(of(makeUser({ first_name: 'Updated' })));

    store.loadUsers();
    tick();
    store.updateUser(1, { first_name: 'Updated' });
    tick();

    expect(store.users()[0].first_name).toBe('Updated');
  }));

  it('isEmpty computed should be true when there are no users and not loading', fakeAsync(() => {
    const { of } = require('rxjs');
    apiService.getUsers.and.returnValue(of(makePageResponse([])));

    store.loadUsers();
    tick();

    expect(store.isEmpty()).toBeTrue();
  }));
});
