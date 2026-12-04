import React from "react";
import { Close, ArrowForward } from "@mui/icons-material";
import { Dialog, IconButton } from "@mui/material";
import { Link } from "react-router-dom";
import NotificationFeed from "../NotificationFeed";
import { useNotifications } from "../../../../hooks/useNotifications";

interface NotificationModalProps {
  open: boolean;
  onClose: () => void;
}

const NotificationModal: React.FC<NotificationModalProps> = ({
  open,
  onClose,
}) => {
  const { query } = useNotifications("all", 1, "", open);
  return (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth='sm'
    fullWidth
    PaperProps={{ sx: { borderRadius: 3, maxHeight: "90vh" } }}
  >
    <div className='p-6'>
      <div className='flex items-center justify-between mb-2'>
        <div>
          <h2 className='text-xl font-semibold'>All Activities {query.data && `(${query.data.count})`}</h2>
          <p className='text-sm text-gray-500'>Latest updates</p>
        </div>
        <IconButton onClick={onClose} size='small' aria-label='Close notifications'>
          <Close />
        </IconButton>
      </div>
      <div className='mt-6 space-y-6 max-h-[60vh] overflow-y-auto'>
        <NotificationFeed compact active={open} onNavigate={onClose} />
      </div>
      <Link to='/clients/notifications' onClick={onClose} className='w-full mt-6 py-3 text-red-500 font-medium flex items-center justify-center gap-2 hover:bg-red-50 rounded-lg transition-colors'>
        See more <ArrowForward />
      </Link>
    </div>
  </Dialog>
  );
};

export default NotificationModal;
