import useSWR from "swr";
import * as SecureStore from "expo-secure-store";

const fetcherWithAuth = async (url) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  const token = await SecureStore.getItemAsync("authToken");

  if (!baseUrl || !token) {
    throw new Error("Missing authentication or server configuration");
  }

  const response = await fetch(`${baseUrl}${url}`, {
    method: "GET",
    headers: { Cookie: `auth=${token}` },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`API request failed: ${response.status} ${text}`);
  }

  return response.json();
};

const postWithAuth = async (url, data) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  const token = await SecureStore.getItemAsync("authToken");

  if (!baseUrl || !token) {
    throw new Error("Missing authentication or server configuration");
  }

  const response = await fetch(`${baseUrl}${url}`, {
    method: "POST",
    headers: {
      Cookie: `auth=${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`API request failed: ${response.status} ${text}`);
  }

  return response.json();
};

export const useDevices = () => {
  return useSWR("/access/getdevices", fetcherWithAuth, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useScanHistory = () => {
  return useSWR("/scan/history", fetcherWithAuth, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useScanDetails = (scanId) => {
  return useSWR(scanId ? `/scan/details/${scanId}` : null, fetcherWithAuth, {
    refreshInterval: 10000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useScanResult = (scanId) => {
  return useSWR(scanId ? `/scan/result/${scanId}` : null, fetcherWithAuth, {
    refreshInterval: 0,
    revalidateOnFocus: false,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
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
  return useSWR(cveId ? `/access/cve/${cveId}` : null, fetcherWithAuth, {
    refreshInterval: 0,
    revalidateOnFocus: false,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useRisks = () => {
  return useSWR("/access/devices/vulnerable", fetcherWithAuth, {
    refreshInterval: 60000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useActiveCVEs = () => {
  return useSWR("/access/cves?limit=20", fetcherWithAuth, {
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
  return postWithAuth(
    `/setup/createapiuser?nickname=${encodeURIComponent(nickname)}`
  );
};

export const login = async (username, password) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");

  if (!baseUrl) {
    throw new Error("Server URL not configured");
  }

  const body = new URLSearchParams();
  body.append("username", username.trim());
  body.append("password", password);

  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const data = await response.json();

  if (!response.ok || !data.success || !data.token) {
    throw new Error(data.error || "Login failed");
  }

  await SecureStore.setItemAsync("authToken", data.token);
  return data;
};

export const checkBackendHealth = async () => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  if (!baseUrl) {
    throw new Error("Server URL not configured");
  }

  const response = await fetch(`${baseUrl}/setup/doesexist`);
  await response.text();

  if (response.status >= 500) {
    throw new Error("Backend not available");
  }

  return { status: "ok" };
};

export const createDatabase = async (username, password) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  if (!baseUrl) {
    throw new Error("Server URL not configured");
  }

  const body = new URLSearchParams();
  body.append("username", username.trim());
  body.append("password", password);

  const response = await fetch(`${baseUrl}/setup/createdb`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || `HTTP ${response.status}`);
  }

  return { success: true, message: text };
};

export const useAgents = () => {
  return useSWR("/agent/list", fetcherWithAuth, {
    refreshInterval: 0, // Disable polling - use websockets instead
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const useScanJobs = () => {
  return useSWR("/agent/jobs", fetcherWithAuth, {
    refreshInterval: 0, // Disable polling - use websockets instead
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const usePendingJobs = () => {
  return useSWR("/agent/jobs/pending", fetcherWithAuth, {
    refreshInterval: 0, // Disable polling - use websockets instead
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const createScanJob = async (ipRange, scanType, agentId) => {
  const jobData = {
    agent_id: agentId,
    ip_range: ipRange,
    scan_type: scanType || "quick",
  };
  return postWithAuth("/agent/job", jobData);
};

export const registerAgent = async (
  agentName,
  hostname,
  ipAddress,
  capabilities
) => {
  const agentData = {
    agent_name: agentName,
    hostname: hostname,
    ip_address: ipAddress,
    capabilities: capabilities || {},
  };
  return postWithAuth("/agent/register", agentData);
};

export const useSchedules = () => {
  return useSWR("/agent/schedule/list", fetcherWithAuth, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
    errorRetryInterval: 5000,
  });
};

export const createSchedule = async (
  scheduleName,
  agentId,
  ipRange,
  scanType,
  cronExpression
) => {
  const scheduleData = {
    schedule_name: scheduleName,
    agent_id: agentId,
    ip_range: ipRange,
    scan_type: scanType || "-A",
    cron_expression: cronExpression,
  };
  return postWithAuth("/agent/schedule", scheduleData);
};

export const updateScheduleStatus = async (scheduleId, active) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  const token = await SecureStore.getItemAsync("authToken");

  if (!baseUrl || !token) {
    throw new Error("Missing authentication or server configuration");
  }

  const response = await fetch(
    `${baseUrl}/agent/schedule/${scheduleId}/active`,
    {
      method: "PUT",
      headers: {
        Cookie: `auth=${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ active }),
    }
  );

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`API request failed: ${response.status} ${text}`);
  }

  return response.text();
};

export const deleteSchedule = async (scheduleId) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  const token = await SecureStore.getItemAsync("authToken");

  if (!baseUrl || !token) {
    throw new Error("Missing authentication or server configuration");
  }

  const response = await fetch(`${baseUrl}/agent/schedule/${scheduleId}`, {
    method: "DELETE",
    headers: {
      Cookie: `auth=${token}`,
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`API request failed: ${response.status} ${text}`);
  }

  return response.text();
};

export { fetcherWithAuth, postWithAuth };
