import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useState } from "react";
import { Apps, Search } from "@mui/icons-material";
import { InputAdornment, TextField } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../../hooks/useNotifications";
import type { Notification, NotificationFilter } from "../../../services/notifications.service";
import { getApiErrorMessage } from "../../../utils/apiError";
import NotificationItem from "./modals/NotificationItem";
import { groupNotifications } from "./notificationGroups";

const NotificationFeed = ({ compact = false, active = true, onNavigate }: { compact?: boolean; active?: boolean; onNavigate?: () => void }) => {
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const { query, mutation } = useNotifications(filter, page, debounced, active);
  const navigate = useNavigate();
  const renderItem = (item: Notification) => <NotificationItem key={item.id} id={item.id} type='job_alert' title={item.title} message={item.message} timestamp={new Date(item.created_at).toLocaleString()} isNew={!item.read_at} isRead={Boolean(item.read_at)} compact={compact}
    onOpen={() => void open(item)} onMarkAsRead={(id) => mutation.mutate({ id, action: "read" })} onArchive={(id) => mutation.mutate({ id, action: "archive" })} onDelete={(id) => mutation.mutate({ id, action: "delete" })} />;
  useEffect(() => {
    const timer = window.setTimeout(() => { setDebounced(search.trim()); setPage(1); }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const open = async (item: Notification) => {
    try {
      if (!item.read_at) await mutation.mutateAsync({ id: item.id, action: "read" });
      if (item.resource_path.startsWith("/") && !item.resource_path.startsWith("//")) {
        onNavigate?.();
        navigate(item.resource_path);
      }
    } catch {
      // Mutation error is rendered below.
    }
  };
  return <div>
    {!compact && <div className='flex flex-wrap items-center justify-between mb-6 gap-3'>
      <TextField placeholder='Search notifications...' value={search} onChange={(event) => setSearch(event.target.value)} inputProps={{ maxLength: 200 }} variant='outlined' fullWidth
        sx={{ maxWidth: 540, backgroundColor: "white", borderRadius: 2, "& .MuiOutlinedInput-root": { "& fieldset": { borderColor: "#e5e7eb" }, "&:hover fieldset": { borderColor: "#d1d5db" }, "&.Mui-focused fieldset": { borderColor: "#9ca3af" } } }}
        InputProps={{ startAdornment: <InputAdornment position='start'><Search sx={{ color: "#9ca3af" }} /></InputAdornment> }} />
      <div className='flex gap-2'>{(["all", "unread", "archived"] as const).map((value) => <button key={value} type='button' onClick={() => { setFilter(value); setPage(1); }} className={`px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 ${filter === value ? value === "all" ? "bg-red-500 text-white" : "bg-gray-900 text-white" : "bg-white text-gray-700 border-2 border-gray-200 hover:border-gray-300"}`}>{value === "all" && <Apps sx={{ fontSize: 20 }} />}{value[0].toUpperCase() + value.slice(1)}</button>)}</div>
    </div>}
    <div className='flex justify-end mb-3'><button type='button' className='text-sm text-red-500 hover:underline disabled:opacity-50' disabled={mutation.isPending} onClick={() => mutation.mutate({ action: "read-all" })}>Mark all as read</button></div>
    {query.isPending && <ContentSkeleton variant="list" label="Loading notifications..."/>}
    {query.isError && <p role='alert' className='text-red-600'>Could not load notifications. <button className='underline' onClick={() => void query.refetch()}>Retry</button></p>}
    {mutation.isError && <p role='alert' className='text-red-600'>{getApiErrorMessage(mutation.error, "Could not update notification.")}</p>}
    {query.data?.results.length === 0 && <p className='text-center py-12 text-gray-500'>No notifications found.</p>}
    {compact ? groupNotifications(query.data?.results ?? []).map((group) => <div key={group.label} className='mb-6'>
      <h3 className='text-sm font-medium text-gray-400 mb-4'>{group.label} ({group.items.length})</h3>
      <div className='space-y-4'>{group.items.map(renderItem)}</div>
    </div>) : query.data?.results.map(renderItem)}
    {!compact && query.data && <div className='flex justify-end gap-3 mt-4'>
      <button type='button' className='border rounded-lg px-4 py-2 disabled:opacity-50' disabled={!query.data.previous} onClick={() => setPage((value) => value - 1)}>Previous</button>
      <button type='button' className='border rounded-lg px-4 py-2 disabled:opacity-50' disabled={!query.data.next} onClick={() => setPage((value) => value + 1)}>Next</button>
    </div>}
  </div>;
};

export default NotificationFeed;
