import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generate a unique API key for BlokAgent customers
 * Format: blok_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 */
export function generateApiKey(): string {
  // Use crypto.randomUUID() for better uniqueness
  const uuid = crypto.randomUUID().replace(/-/g, '')
  return `blok_${uuid.substring(0, 32)}`
}

/**
 * Validate if an API key has the correct format
 */
export function isValidApiKey(apiKey: string): boolean {
  return /^blok_[a-f0-9]{32}$/.test(apiKey)
}
