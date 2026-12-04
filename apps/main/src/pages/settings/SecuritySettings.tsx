import React from "react";

const SecuritySettings: React.FC = () => (
  <div className='w-full'>
    <div className='mb-6'>
      <h2 className='text-2xl font-semibold text-gray-900 mb-1'>Security</h2>
      <p className='text-sm text-gray-500'>Account security options</p>
    </div>

    <div className='space-y-5'>
      <section className='p-5 bg-white border border-gray-200 rounded-lg'>
        <h3 className='text-base font-semibold text-gray-900 mb-2'>Password</h3>
        <p className='text-sm text-gray-600'>
          Direct password changes are not available in freelancer settings.
          Password reset is supported from the sign-in flow.
        </p>
      </section>

      <section className='p-5 bg-white border border-gray-200 rounded-lg'>
        <h3 className='text-base font-semibold text-gray-900 mb-2'>
          Active sessions
        </h3>
        <p className='text-sm text-gray-600'>
          Session history and remote sign-out are not available for freelancer
          accounts. No sample devices or locations are shown.
        </p>
      </section>

      <section className='p-5 bg-white border border-gray-200 rounded-lg'>
        <h3 className='text-base font-semibold text-gray-900 mb-2'>
          Two-factor authentication
        </h3>
        <p className='text-sm text-gray-600'>
          Two-factor setup is not connected. No verification or enabled status
          can be displayed here.
        </p>
      </section>

      <section className='p-5 bg-white border border-gray-200 rounded-lg'>
        <h3 className='text-base font-semibold text-gray-900 mb-2'>
          Account closure
        </h3>
        <p className='text-sm text-gray-600'>
          Account closure is not available from this page.
        </p>
      </section>
    </div>
  </div>
);

export default SecuritySettings;
