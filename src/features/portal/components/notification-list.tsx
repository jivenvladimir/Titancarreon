"use client";
import { useState } from "react";
import type { NotificationRecord } from "../domain/models";

export function NotificationList({ items }: { items: NotificationRecord[] }) {
  const [notifications, setNotifications] = useState(items);
  async function mark(id: string) { const response = await fetch(`/api/portal/notifications/${id}`, { method: "PUT" }); if (response.ok) setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item)); }
  return <div className="portal-notification-list">{notifications.length ? notifications.map((item) => <article className={item.read ? "read" : ""} key={item.id}><span className="portal-notification-dot"/><div><small>{item.type}</small><h3>{item.title}</h3><p>{item.message}</p></div>{item.read ? <span>Read</span> : <button type="button" onClick={() => void mark(item.id)}>Mark read</button>}</article>) : <div className="portal-empty"><h3>No updates</h3></div>}</div>;
}
