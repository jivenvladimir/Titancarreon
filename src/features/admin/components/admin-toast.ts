"use client";

export type AdminToastDetail = { message: string; type?: "info" | "success" | "error" };

export function showAdminToast(message: string, type: AdminToastDetail["type"] = "info") {
  window.dispatchEvent(new CustomEvent<AdminToastDetail>("admin:toast", { detail: { message, type } }));
}

export function persistAdminToast(message: string, type: AdminToastDetail["type"] = "success") {
  sessionStorage.setItem("admin:toast", JSON.stringify({ message, type }));
}
