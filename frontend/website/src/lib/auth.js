// Handle authentication errors and logout
export const handleAuthError = () => {
  // Clear the auth cookie
  document.cookie = "auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

  // Redirect to login
  window.location.href = "/#/";
};

// Create a fetcher with auth error handling
export const createAuthFetcher = () => {
  return (url) => fetch(url, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  }).then(async (res) => {
    if (res.status === 401 || res.status === 403) {
      handleAuthError();
      throw new Error(`Authentication expired`);
    }
    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
    }
    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await res.text();
      throw new Error(`Expected JSON but received: ${text.substring(0, 100)}`);
    }
    return res.json();
  });
};

// Create fetch wrapper for POST requests with auth error handling
export const createAuthPost = () => {
  return (url, data) => fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }).then(async (res) => {
    if (res.status === 401 || res.status === 403) {
      handleAuthError();
      throw new Error(`Authentication expired`);
    }
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `HTTP Error ${res.status}`);
    }
    return res.json();
  });
};

// Create fetch wrapper for PUT requests with auth error handling
export const createAuthPut = () => {
  return (url, data) => fetch(url, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }).then(async (res) => {
    if (res.status === 401 || res.status === 403) {
      handleAuthError();
      throw new Error(`Authentication expired`);
    }
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `HTTP Error ${res.status}`);
    }
    return res.text();
  });
};

// Create fetch wrapper for DELETE requests with auth error handling
export const createAuthDelete = () => {
  return (url) => fetch(url, {
    method: "DELETE",
    credentials: "include",
  }).then(async (res) => {
    if (res.status === 401 || res.status === 403) {
      handleAuthError();
      throw new Error(`Authentication expired`);
    }
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `HTTP Error ${res.status}`);
    }
    return res.text();
  });
};
