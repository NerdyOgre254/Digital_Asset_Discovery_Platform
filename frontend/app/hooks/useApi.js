import useSWR from 'swr';
import * as SecureStore from 'expo-secure-store';

const fetcherWithAuth = async (url) => {
  const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
  const token = await SecureStore.getItemAsync('authToken');

  if (!baseUrl || !token) {
    throw new Error('Missing authentication or server configuration');
  }

  const response = await fetch(`${baseUrl}${url}`, {
    method: 'GET',
    headers: { Cookie: `auth=${token}` },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`API request failed: ${response.status} ${text}`);
  }

  return response.json();
};

const postWithAuth = async (url, data) => {
  const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
  const token = await SecureStore.getItemAsync('authToken');

  if (!baseUrl || !token) {
    throw new Error('Missing authentication or server configuration');
  }

  const response = await fetch(`${baseUrl}${url}`, {
    method: 'POST',
    headers: {
      Cookie: `auth=${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`API request failed: ${response.status} ${text}`);
  }

  return response.json();
};

export const useDevices = () => {
  return useSWR('/access/getdevices', fetcherWithAuth, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useScanHistory = () => {
  return useSWR('/scan/history', fetcherWithAuth, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useScanDetails = (scanId) => {
  return useSWR(
    scanId ? `/scan/details/${scanId}` : null,
    fetcherWithAuth,
    {
      refreshInterval: 10000,
      revalidateOnFocus: true,
      errorRetryCount: 3,
      errorRetryInterval: 5000,
    }
  );
};


export const useDeviceCVEs = (deviceId) => {
  return useSWR(
    deviceId ? `/access/devices/${deviceId}/cves` : null,
    fetcherWithAuth,
    {
      refreshInterval: 300000,
      revalidateOnFocus: true,
      errorRetryCount: 3,
      errorRetryInterval: 5000,
    }
  );
};

export const useCVEDetail = (cveId) => {
  return useSWR(
    cveId ? `/access/cve/${cveId}` : null,
    fetcherWithAuth,
    {
      refreshInterval: 0,
      revalidateOnFocus: false,
      errorRetryCount: 3,
      errorRetryInterval: 5000,
    }
  );
};

export const useRisks = () => {
  return useSWR('/access/devices/vulnerable', fetcherWithAuth, {
    refreshInterval: 60000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useActiveCVEs = () => {
  return useSWR('/access/cves?limit=20', fetcherWithAuth, {
    refreshInterval: 300000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useAffectedDevices = (cveId) => {
  return useSWR(
    cveId ? `/access/cves/${cveId}/devices` : null,
    fetcherWithAuth,
    {
      refreshInterval: 0,
      revalidateOnFocus: false,
      errorRetryCount: 3,
      errorRetryInterval: 5000,
    }
  );
};

export const createApiUser = async (nickname) => {
  return postWithAuth(`/setup/createapiuser?nickname=${encodeURIComponent(nickname)}`);
};

export { fetcherWithAuth, postWithAuth };