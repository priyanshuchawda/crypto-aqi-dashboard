import { describe, it, expect, vi, beforeEach } from 'vitest';

// Use vi.hoisted to share variables between the test file and the hoisted mock factory
const mocks = vi.hoisted(() => {
  const requestFn = vi.fn();
  const getFn = vi.fn();
  const interceptors = {
    request: { use: vi.fn() },
    response: { use: vi.fn() },
  };
  
  return {
    create: vi.fn(() => ({
      interceptors,
      get: getFn,
      request: requestFn,
    })),
    // Expose these for test assertions
    interceptors,
    requestFn,
    getFn,
  };
});

vi.mock('axios', () => {
  return {
    default: {
      create: mocks.create,
    },
  };
});

import { ApiClient } from './ApiClient';

describe('ApiClient', () => {
  let client: ApiClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new ApiClient();
  });

  // Feature: crypto-aqi-dashboard, Property 2: Error handling with retry
  it('Property 2: Error handling with retry - should retry on network error', async () => {
    // Access the error handler registered in the interceptor
    const responseInterceptorUse = mocks.interceptors.response.use;
    expect(responseInterceptorUse).toHaveBeenCalled();
    
    // The second arg is the error handler (onRejected)
    const errorHandler = responseInterceptorUse.mock.calls[0][1];
    
    // Simulate error
    const errorConfig = { url: '/test', method: 'get', __retryCount: 0 };
    const networkError = {
        config: errorConfig,
        response: { status: 500 },
        message: 'Server Error'
    };
    
    // Mock request failure on retry
    mocks.requestFn.mockRejectedValueOnce(new Error('Retry failed'));

    try {
        await errorHandler(networkError);
    } catch (e) {
        // Expected to fail after retries (or in this case, we just check call)
    }

    // Verify retry was attempted via request method
    expect(mocks.requestFn).toHaveBeenCalledWith(expect.objectContaining({
        __retryCount: 1
    }));
  });
});
