import { TestBed } from '@angular/core/testing';
import { LoggerService } from './logger.service';

describe('LoggerService', () => {
  let service: LoggerService;
  let consoleSpy: { log: jest.SpyInstance; info: jest.SpyInstance; warn: jest.SpyInstance; error: jest.SpyInstance; debug: jest.SpyInstance };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoggerService);

    consoleSpy = {
      log:   jest.spyOn(console, 'log').mockImplementation(() => {}),
      info:  jest.spyOn(console, 'info').mockImplementation(() => {}),
      warn:  jest.spyOn(console, 'warn').mockImplementation(() => {}),
      error: jest.spyOn(console, 'error').mockImplementation(() => {}),
      debug: jest.spyOn(console, 'debug').mockImplementation(() => {}),
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call console.log when logging a message', () => {
    service.log('test message');
    expect(consoleSpy.log).toHaveBeenCalledWith('[LOG] test message');
  });

  it('should always call console.error regardless of enableLogging flag', () => {
    // error is always logged even in production
    service.error('something broke', { detail: 'x' });
    expect(consoleSpy.error).toHaveBeenCalledWith('[ERROR] something broke', { detail: 'x' });
  });

  it('should pass additional arguments to the underlying console method', () => {
    service.warn('heads up', { code: 42 });
    expect(consoleSpy.warn).toHaveBeenCalledWith('[WARN] heads up', { code: 42 });
  });
});
