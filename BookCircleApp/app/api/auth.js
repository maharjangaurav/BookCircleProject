// app/api/auth.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import { baseURL } from "./client";

// Login with username and password
export async function login(username, password) {
  const res = await fetch(`${baseURL}/api/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Invalid credentials");
  const data = await res.json(); // { access, refresh }
  await AsyncStorage.setItem("accessToken", data.access);
  await AsyncStorage.setItem("refreshToken", data.refresh);
  return data;
}

// Register a new user
export async function register(username, email, password) {
  const res = await fetch(`${baseURL}/api/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });
  
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.detail || "Registration failed");
  }
  
  return await res.json();
}

// Refresh the access token using refresh token
export async function refreshToken() {
  const refreshToken = await AsyncStorage.getItem("refreshToken");
  
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }
  
  const res = await fetch(`${baseURL}/api/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
  });
  
  if (!res.ok) {
    // If refresh fails, log the user out
    await logout();
    throw new Error("Session expired. Please login again.");
  }
  
  const data = await res.json();
  await AsyncStorage.setItem("accessToken", data.access);
  return data;
}

// Check if user is authenticated
export async function isAuthenticated() {
  const token = await AsyncStorage.getItem("accessToken");
  return !!token;
}

// Get current user profile
export async function getCurrentUser() {
  const res = await fetch(`${baseURL}/api/auth/me/`, {
    headers: {
      Authorization: `Bearer ${await AsyncStorage.getItem("accessToken")}`
    },
  });
  
  if (!res.ok) {
    if (res.status === 401) {
      try {
        // Try to refresh the token
        await refreshToken();
        // Retry the request
        return await getCurrentUser();
      } catch (error) {
        // If refresh fails, logout
        await logout();
        throw new Error("Session expired. Please login again.");
      }
    }
    throw new Error("Failed to get user profile");
  }
  
  return await res.json();
}

// Logout user
export async function logout() {
  await AsyncStorage.multiRemove(["accessToken", "refreshToken"]);
}
