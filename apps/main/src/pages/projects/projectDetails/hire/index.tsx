import React from "react";
import { Link } from "react-router-dom";

const OfferFlow = () => (
  <div className="py-20 md:py-20 lg:py-32">
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">Hire a freelancer</h1>
        <p className="text-gray-500">Send an offer from a proposal submitted to one of your jobs.</p>
      </div>
      <div className="border border-input rounded-lg p-6">
        <p className="text-sm text-gray-500 mb-4">Payments and escrow are not available on the platform.</p>
        <Link to="/clients/projects" className="inline-block rounded-lg bg-red-500 px-6 py-2 text-sm font-semibold text-white">
          View your jobs
        </Link>
      </div>
    </div>
  </div>
);

export default OfferFlow;
