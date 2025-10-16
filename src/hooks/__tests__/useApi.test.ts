import { renderHook, waitFor } from '@testing-library/react';
import { useApi, useMutation } from '../useApi';
import { ApiResponse, ApiError } from '@/types';

// Mock API function
const mockApiCall = jest.fn();
const mockMutationFn = jest.fn();

describe('useApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useApi(mockApiCall, { immediate: false }));
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should execute API call immediately by default', async () => {
    const mockResponse: ApiResponse<string> = {
      data: 'test data',
      success: true,
    };
    mockApiCall.mockResolvedValue(mockResponse);
    
    const { result } = renderHook(() => useApi(mockApiCall));
    
    expect(result.current.loading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.data).toBe('test data');
    expect(result.current.error).toBeNull();
  });

  it('should handle API errors', async () => {
    const mockError: ApiError = {
      message: 'API Error',
      code: '500',
    };
    mockApiCall.mockRejectedValue(mockError);
    
    const { result } = renderHook(() => useApi(mockApiCall));
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.data).toBeNull();
    expect(result.current.error).toEqual(mockError);
  });

  it('should handle API response with success: false', async () => {
    const mockResponse: ApiResponse<string> = {
      data: '',
      success: false,
      message: 'Request failed',
      errors: ['Error 1', 'Error 2'],
    };
    mockApiCall.mockResolvedValue(mockResponse);
    
    const { result } = renderHook(() => useApi(mockApiCall));
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.data).toBeNull();
    expect(result.current.error).toEqual({
      message: 'Request failed',
      code: 'API_ERROR',
      details: ['Error 1', 'Error 2'],
    });
  });

  it('should not execute immediately when immediate is false', () => {
    renderHook(() => useApi(mockApiCall, { immediate: false }));
    
    expect(mockApiCall).not.toHaveBeenCalled();
  });

  it('should call onSuccess callback', async () => {
    const mockResponse: ApiResponse<string> = {
      data: 'test data',
      success: true,
    };
    const onSuccess = jest.fn();
    mockApiCall.mockResolvedValue(mockResponse);
    
    renderHook(() => useApi(mockApiCall, { onSuccess }));
    
    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith('test data');
    });
  });

  it('should call onError callback', async () => {
    const mockError: ApiError = {
      message: 'API Error',
      code: '500',
    };
    const onError = jest.fn();
    mockApiCall.mockRejectedValue(mockError);
    
    renderHook(() => useApi(mockApiCall, { onError }));
    
    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(mockError);
    });
  });

  it('should reset state', () => {
    const { result } = renderHook(() => useApi(mockApiCall, { immediate: false }));
    
    act(() => {
      result.current.reset();
    });
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});

describe('useMutation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useMutation(mockMutationFn));
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should execute mutation', async () => {
    const mockResponse: ApiResponse<string> = {
      data: 'mutation result',
      success: true,
    };
    mockMutationFn.mockResolvedValue(mockResponse);
    
    const { result } = renderHook(() => useMutation(mockMutationFn));
    
    act(() => {
      result.current.mutate('test params');
    });
    
    expect(result.current.loading).toBe(true);
    expect(mockMutationFn).toHaveBeenCalledWith('test params');
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.data).toBe('mutation result');
    expect(result.current.error).toBeNull();
  });

  it('should handle mutation errors', async () => {
    const mockError: ApiError = {
      message: 'Mutation Error',
      code: '400',
    };
    mockMutationFn.mockRejectedValue(mockError);
    
    const { result } = renderHook(() => useMutation(mockMutationFn));
    
    act(() => {
      result.current.mutate('test params');
    });
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.data).toBeNull();
    expect(result.current.error).toEqual(mockError);
  });

  it('should reset state', () => {
    const { result } = renderHook(() => useMutation(mockMutationFn));
    
    act(() => {
      result.current.reset();
    });
    
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });
});
