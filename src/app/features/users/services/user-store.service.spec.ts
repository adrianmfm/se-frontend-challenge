import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import { PaginatedResponse, User } from '../models/user.model';
import { UserApiService } from './user-api.service';
import { UserStoreService } from './user-store.service';

const translateServiceMock = { instant: (key: string) => key };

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
  let apiService: {
    getUsers: ReturnType<typeof vi.fn>;
    searchUsers: ReturnType<typeof vi.fn>;
    getUsersByRole: ReturnType<typeof vi.fn>;
    getUserById: ReturnType<typeof vi.fn>;
    createUser: ReturnType<typeof vi.fn>;
    updateUser: ReturnType<typeof vi.fn>;
    deleteUser: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    apiService = {
      getUsers: vi.fn(),
      searchUsers: vi.fn(),
      getUsersByRole: vi.fn(),
      getUserById: vi.fn(),
      createUser: vi.fn(),
      updateUser: vi.fn(),
      deleteUser: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: UserApiService, useValue: apiService },
        { provide: TranslateService, useValue: translateServiceMock },
      ],
    });

    store = TestBed.inject(UserStoreService);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('initial state should have empty users and no error', () => {
    expect(store.users()).toEqual([]);
    expect(store.error()).toBeNull();
    expect(store.loading()).toBe(false);
  });

  it('loadUsers() should populate the users signal on success', () => {
    const user = makeUser();
    apiService.getUsers.mockReturnValue(of(makePageResponse([user])));

    store.loadUsers();

    expect(store.users()).toHaveLength(1);
    expect(store.users()[0].username).toBe('emilys');
    expect(store.total()).toBe(1);
    expect(store.loading()).toBe(false);
  });

  it('loadUsers() should set error signal when API fails', () => {
    apiService.getUsers.mockReturnValue(throwError(() => new Error('Network error')));

    store.loadUsers();

    expect(store.error()).toBe('Network error');
    expect(store.users()).toHaveLength(0);
  });

  it('deleteUser() should remove user from the list', () => {
    const user = makeUser();
    apiService.getUsers.mockReturnValue(of(makePageResponse([user])));
    apiService.deleteUser.mockReturnValue(of({ id: 1, isDeleted: true }));

    store.loadUsers();
    expect(store.users()).toHaveLength(1);

    store.deleteUser(1);
    expect(store.users()).toHaveLength(0);
  });

  it('updateUser() should reflect the update in the users list', () => {
    const user = makeUser();
    apiService.getUsers.mockReturnValue(of(makePageResponse([user])));
    apiService.updateUser.mockReturnValue(of(makeUser({ first_name: 'Updated' })));

    store.loadUsers();
    store.updateUser(1, { first_name: 'Updated' });

    expect(store.users()[0].first_name).toBe('Updated');
  });

  it('isEmpty computed should be true when there are no users and not loading', () => {
    apiService.getUsers.mockReturnValue(of(makePageResponse([])));

    store.loadUsers();

    expect(store.isEmpty()).toBe(true);
  });
});
