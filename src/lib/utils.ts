import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMaskedCard(brand?: string | null, lastFour?: string | null) {
  if (!lastFour) return "Pending Issuance";
  const brandLabel = brand ? brand.toUpperCase() : "CARD";
  return `${brandLabel} •••• •••• •••• ${lastFour}`;
}

export function formatCurrencyCents(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatEnumLabel(value: string | null | undefined) {
  if (!value) return "—";
  return value.replaceAll("_", " ");
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "127.0.0.1";
  return headers.get("x-real-ip") ?? "127.0.0.1";
}

export function generateApplicationReference(sequence: number): string {
  const year = new Date().getFullYear();
  return `VC-APP-${year}-${String(sequence).padStart(3, "0")}`;
}

export function generateAccountNumber(): string {
  const rand = Math.floor(10000000 + Math.random() * 90000000);
  return `VC-${rand}`;
}
