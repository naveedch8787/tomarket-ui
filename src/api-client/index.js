import api from "../axios";

const request = async (method, endpoint, data = {}, params = {}, headers = {}, responseType) => {
  try {
    return await api({
      method,
      url: endpoint,
      data: method !== "get" ? data : undefined,
      params,
      headers: {
        ...api.defaults.headers.common,
        ...headers,
      },
      ...(responseType && { responseType }),
    });
  } catch (error) {
    console.error(`Error with ${method.toUpperCase()} ${endpoint}:`, error);
    throw error;
  }
};

const apiClient = {
  get: (endpoint, params = {}, headers = {}, responseType) =>
    request("get", endpoint, {}, params, headers, responseType),
  post: (endpoint, data = {}, params = {}, headers = {}) =>
    request("post", endpoint, data, params, headers),
  put: (endpoint, data = {}, params = {}, headers = {}) =>
    request("put", endpoint, data, params, headers),
  patch: (endpoint, data = {}, params = {}, headers = {}) =>
    request("patch", endpoint, data, params, headers),
  delete: (endpoint, data = {}, params = {}, headers = {}) =>
    request("delete", endpoint, data, params, headers),
};

export default apiClient;
