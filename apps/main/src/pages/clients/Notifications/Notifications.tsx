import React from "react";
import NotificationFeed from "./NotificationFeed";

const Notifications: React.FC = () => (
  <div className='min-h-screen bg-gray-50'>
    <div className='max-w-6xl mx-auto px-4 py-8'>
      <NotificationFeed />
    </div>
  </div>
);

export default Notifications;
