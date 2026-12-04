import React from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import NotificationFeed from "../clients/Notifications/NotificationFeed";
import { useNotifications } from "../../hooks/useNotifications";

interface ActivitiesDrawerProps {
  open: boolean;
  onClose: () => void;
}

const ActivitiesDrawer: React.FC<ActivitiesDrawerProps> = ({
  open,
  onClose,
}) => {
  const drawerRef = React.useRef<HTMLElement>(null);
  const { query } = useNotifications("all", 1, "", open);
  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[role="menu"]')) return;
      if (drawerRef.current && target instanceof Node && !drawerRef.current.contains(target)) onClose();
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open, onClose]);
  return (
  <aside
    ref={drawerRef}
    className={`fixed top-0 right-0 w-[450px] max-w-full h-screen bg-white shadow-lg z-[100] transition-transform duration-300 ${
      open ? "translate-x-0" : "translate-x-full pointer-events-none"
    }`}
    aria-label='Notifications and activity'
    aria-hidden={!open}
  >
    <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200'>
      <div>
        <h2 className='text-lg font-bold'>All Activities {query.data && <span className='text-base font-semibold text-gray-500'>({query.data.count})</span>}</h2>
        <p className='text-sm text-gray-500 mt-1'>
          Latest updates
        </p>
      </div>
      <button
        onClick={onClose}
        aria-label='Close notifications'
        className='p-2 rounded-full hover:bg-gray-100 focus:outline-none'
        type='button'
      >
        <X className='w-5 h-5 text-gray-600' />
      </button>
    </div>
    <div className='overflow-y-auto h-[calc(100vh-80px)] px-6 py-4'>
      <NotificationFeed compact active={open} onNavigate={onClose} />
      <Link to='/applicants/notifications' onClick={onClose} className='block text-center text-red-500 mt-4'>See more</Link>
    </div>
  </aside>
  );
};

export default ActivitiesDrawer;
