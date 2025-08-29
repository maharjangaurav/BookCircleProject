import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const baseURL =
  Platform.OS === "android"
    ? "http://10.0.2.2:8000" // Android emulator → points to host machine
    : "http://localhost:8000"; // iOS simulator / web

async function authHeader() {
  const token = await AsyncStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ✅ Automatically prepends /api to all requests
export async function apiGet(path, options = {}) {
  const url = `${baseURL}/api${path}?_=${Date.now()}`; // avoid caching GETs

  try {
    const res = await fetch(url, { headers: await authHeader(), ...options });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error("API GET error:", err);
    throw err;
  }
}

export async function apiPost(path, body, options = {}) {
  try {
    const res = await fetch(`${baseURL}/api${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
      body: JSON.stringify(body),
      ...options,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error("API POST error:", err);
    throw err;
  }
}

export async function apiPatch(path, body, options = {}) {
  try {
    const res = await fetch(`${baseURL}/api${path}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
      },
      body: JSON.stringify(body),
      ...options,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `${res.status} ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.error("API PATCH error:", err);
    throw err;
  }
}

export async function apiDelete(path, options = {}) {
  try {
    const res = await fetch(`${baseURL}/api${path}`, {
      method: "DELETE",
      headers: await authHeader(),
      ...options,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `${res.status} ${res.statusText}`);
    }

    // DELETE may return no content
    if (res.status === 204) {
      return null;
    }
    
    return await res.json();
  } catch (err) {
    console.error("API DELETE error:", err);
    throw err;
  }
}
