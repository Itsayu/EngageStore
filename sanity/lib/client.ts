import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

// Safely resolve project environment values to prevent build-time crashes
const safeProjectId = projectId || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dummy-project-id";
const safeDataset = dataset || process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const safeApiVersion = apiVersion || process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01";

// Read-only client for fetching data (uses CDN for better performance)
export const client = createClient({
  projectId: safeProjectId,
  dataset: safeDataset,
  apiVersion: safeApiVersion,
  useCdn: true, // Set to false if statically generating pages, using ISR or tag-based revalidation
  stega: {
    studioUrl:
      process.env.NODE_ENV === "production"
        ? `https://${process.env.VERCEL_URL}/studio`
        : `${process.env.NEXT_PUBLIC_BASE_URL}/studio`,
  },
});

// Write client for mutations (authenticated) - Use this for create, update, delete operations
export const writeClient = createClient({
  projectId: safeProjectId,
  dataset: safeDataset,
  apiVersion: safeApiVersion,
  useCdn: false, // Don't use CDN for write operations
  token: process.env.SANITY_API_TOKEN, // Server-side token with write permissions
});