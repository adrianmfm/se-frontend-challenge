import { TestBed } from '@angular/core/testing';
import { LoggerService } from './logger.service';

describe('LoggerService', () => {
  let service: LoggerService;
  let consoleSpy: {
    log: ReturnType<typeof vi.spyOn>;
    info: ReturnType<typeof vi.spyOn>;
    warn: ReturnType<typeof vi.spyOn>;
    error: ReturnType<typeof vi.spyOn>;
    debug: ReturnType<typeof vi.spyOn>;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoggerService);

    consoleSpy = {
      log: vi.spyOn(console, 'log').mockImplementation(() => {}),
      info: vi.spyOn(console, 'info').mockImplementation(() => {}),
      warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
      error: vi.spyOn(console, 'error').mockImplementation(() => {}),
      debug: vi.spyOn(console, 'debug').mockImplementation(() => {}),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call console.log when logging a message', () => {
    service.log('test message');
    expect(consoleSpy.log).toHaveBeenCalledWith('[LOG] test message');
  });

  it('should always call console.error regardless of enableLogging flag', () => {
    service.error('something broke', { detail: 'x' });
    expect(consoleSpy.error).toHaveBeenCalledWith('[ERROR] something broke', { detail: 'x' });
  });

  it('should pass additional arguments to the underlying console method', () => {
    service.warn('heads up', { code: 42 });
    expect(consoleSpy.warn).toHaveBeenCalledWith('[WARN] heads up', { code: 42 });
  });
});
