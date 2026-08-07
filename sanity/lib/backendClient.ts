import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

// Safely resolve project environment values to prevent build-time crashes
const safeProjectId = projectId || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dummy-project-id";
const safeDataset = dataset || process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const safeApiVersion = apiVersion || process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01";

// Backend client with proper authentication for admin operations
export const backendClient = createClient({
  projectId: safeProjectId,
  dataset: safeDataset,
  apiVersion: safeApiVersion,
  useCdn: false, // Never use CDN for admin operations
  token: process.env.SANITY_API_TOKEN, // Server-side token with admin permissions
  perspective: "published", // Use published perspective for admin operations
  ignoreBrowserTokenWarning: true, // Ignore token warning in server context
});