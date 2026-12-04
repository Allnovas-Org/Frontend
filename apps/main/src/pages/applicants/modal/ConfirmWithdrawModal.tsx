import React from "react";

export interface ConfirmWithdrawModalProps {
  onClose: () => void;
  onExplore: () => void;
}

const ConfirmWithdrawModal: React.FC<ConfirmWithdrawModalProps> = ({
  onClose,
  onExplore,
}) => (
  <div className='fixed inset-0 z-50 flex items-center justify-center bg-opacity-30 '>
    <div className='relative bg-white h-96 rounded-lg shadow-lg px-10 py-8 max-w-md w-full'>
      <button
        type='button'
        onClick={onClose}
        className='absolute top-3 right-3 text-gray-500'
        aria-label='Close confirmation'
      >
        ×
      </button>
      <img
        src='/images/applicants/Blob.png'
        alt='Decorative Blob'
        className='mx-auto mb-10'
      />
      <div>
        <h3 className='text-lg font-bold mb-3 text-center'>
          Your proposal has been withdrawn.
        </h3>
        <p className='text-gray-700 font-medium mb-4 text-center'>
          Your proposal for the job was withdrawn. Apply for more jobs to keep
          pushing!
        </p>
      </div>
      <div className='flex justify-center mb-5'>
        <button
          className='px-4 py-2 rounded bg-primary text-white hover:bg-primary-dark text-sm font-medium'
          onClick={onExplore}
          type='button'
        >
          Explore more opportunities
        </button>
      </div>
    </div>
  </div>
);

export default ConfirmWithdrawModal;
