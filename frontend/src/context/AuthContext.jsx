import { useCallback, useEffect, useState } from 'react';
import api, {
  BACKEND_ORIGIN,
  clearCachedCsrfToken,
  ensureCsrfToken,
} from '../services/api';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [providers, setProviders] = useState([]);
  const [backendReachable, setBackendReachable] = useState(true);
  const [policies, setPolicies] = useState({ terms: null, privacy: null });
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
      return response.data;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  const fetchProviders = useCallback(async () => {
    try {
      const response = await api.get('/auth/providers');
      setProviders(Array.isArray(response.data) ? response.data : []);
      setBackendReachable(true);
    } catch {
      setProviders([]);
      setBackendReachable(false);
    }
  }, []);

  const fetchCurrentPolicies = useCallback(async () => {
    try {
      const response = await api.get('/policies/current');
      setPolicies({
        terms: response.data?.terms || null,
        privacy: response.data?.privacy || null,
      });
    } catch {
      setPolicies({ terms: null, privacy: null });
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await Promise.allSettled([
        ensureCsrfToken(),
        fetchProviders(),
        fetchCurrentPolicies(),
        refreshUser(),
      ]);
      if (active) {
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchProviders, fetchCurrentPolicies, refreshUser]);

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    setUser(response.data);
    return response.data;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await api.post('/auth/register', payload);
    setUser(response.data);
    return response.data;
  }, []);

  const loginAdmin = useCallback(async (credentials) => {
    const response = await api.post('/auth/admin/login', credentials);
    setUser(response.data);
    return response.data;
  }, []);

  const registerAdmin = useCallback(async (payload) => {
    const response = await api.post('/auth/admin/register', payload);
    setUser(response.data);
    return response.data;
  }, []);

  const prepareOAuthSignup = useCallback(async (payload) => {
    const response = await api.post('/auth/oauth/prepare-signup', payload);
    return response.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearCachedCsrfToken();
      setUser(null);
    }
  }, []);

  const initiateSocialLogin = useCallback((providerId) => {
    window.location.assign(`${BACKEND_ORIGIN}/oauth2/authorization/${providerId}`);
  }, []);

  const initiateProviderLink = useCallback(async (providerId) => {
    const response = await api.post(`/auth/link/${providerId}`);
    const authUrl = response.data?.authorizationUrl;
    if (authUrl) {
      window.location.assign(`${BACKEND_ORIGIN}${authUrl}`);
    }
  }, []);

  const disconnectProvider = useCallback(async (providerId) => {
    const response = await api.delete(`/auth/providers/${providerId}`);
    setUser(response.data);
    return response.data;
  }, []);

  const requestAuthorRole = useCallback(
    async (payload) => {
      const response = await api.post('/auth/request-author', payload);
      await refreshUser();
      return response.data;
    },
    [refreshUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        providers,
        backendReachable,
        policies,
        refreshUser,
        login,
        register,
        loginAdmin,
        registerAdmin,
        prepareOAuthSignup,
        logout,
        initiateSocialLogin,
        initiateProviderLink,
        disconnectProvider,
        requestAuthorRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
