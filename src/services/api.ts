import axios from 'axios';

// Request deduplication cache
const pendingRequests = new Map<string, Promise<any>>();

// Create request key for deduplication
const createRequestKey = (config: any): string => {
  return `${config.method}_${config.url}_${JSON.stringify(config.params || {})}_${JSON.stringify(config.data || {})}`;
};

// Create axios instance with optimized configuration
export const api = axios.create({
  baseURL: (import.meta as any).env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 30000, // Increased from 10s to 30s
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
});

// Request interceptor with deduplication and debugging
api.interceptors.request.use(
  (config) => {
    const requestKey = createRequestKey(config);
    
    // Check if same request is already pending
    if (pendingRequests.has(requestKey)) {
      console.log('Deduplicating request:', requestKey);
      // Return the existing promise instead of making a new request
      return pendingRequests.get(requestKey)!.then(() => config);
    }

    console.log(' API Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      withCredentials: config.withCredentials,
      timeout: config.timeout
    });

    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor with retry logic and debugging
api.interceptors.response.use(
  (response) => {
    const requestKey = createRequestKey(response.config);
    
    // Remove from pending requests
    pendingRequests.delete(requestKey);
    
    console.log('API Response:', {
      status: response.status,
      url: response.config.url,
      data: response.data,
      duration: response.headers['x-response-time'] || 'unknown'
    });
    
    return response;
  },
  async (error) => {
    const requestKey = createRequestKey(error.config || {});
    
    // Remove from pending requests
    pendingRequests.delete(requestKey);
    
    console.error('API Response Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.response?.data?.message || error.message,
      code: error.code
    });
    
    // Retry logic for timeout and network errors
    if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
      const config = error.config;
      
      // Add retry count to config
      config.__retryCount = config.__retryCount || 0;
      
      if (config.__retryCount < 2) { // Max 2 retries
        config.__retryCount += 1;
        
        console.log(` Retrying request (${config.__retryCount}/2):`, config.url);
        
        // Exponential backoff: 1s, then 3s
        const delay = config.__retryCount * 2000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        return api(config);
      }
    }
    
    // Handle common errors
    if (error.response?.status === 401) {
      console.log('Unauthorized access detected');
      // Don't auto-redirect here, let the auth store handle it
    }
    
    return Promise.reject(error);
  }
);

// Helper function to make deduplicated requests
export const makeRequest = <T = any>(config: any): Promise<T> => {
  const requestKey = createRequestKey(config);
  
  // If request is already pending, return the existing promise
  if (pendingRequests.has(requestKey)) {
    console.log(' Using cached request:', requestKey);
    return pendingRequests.get(requestKey)!;
  }
  
  // Create new request and cache it
  const requestPromise = api(config)
    .then(response => response.data)
    .finally(() => {
      // Clean up after request completes
      pendingRequests.delete(requestKey);
    });
  
  pendingRequests.set(requestKey, requestPromise);
  return requestPromise;
};

// Helper to clear all pending requests (useful for logout)
export const clearPendingRequests = (): void => {
  pendingRequests.clear();
  console.log(' Cleared all pending requests');
};

export default api;