import React from "react";
import CatelogSection from "../../personalInfoSettings/Catelog/CatelogSection";
import { useAuthStore } from "../../../store/useAuthStore";

const ServiceCatalogue = () => {
  const userId = useAuthStore((state) => state.user?.id);
  if (!userId) return null;
  return <div className='max-w-7xl mx-auto px-4 py-8'>
    <CatelogSection userId={userId} clientView />
  </div>;
};

export default ServiceCatalogue;
