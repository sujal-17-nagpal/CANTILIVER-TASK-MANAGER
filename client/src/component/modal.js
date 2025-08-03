import React from 'react';

const Modal = ({ show, message, type = 'info', onClose }) => {
  if (!show) return null;

  // Define color schemes based on modal type
  const styles = {
    error: {
      border: 'border-red-600',
      text: 'text-red-800',
      buttonBg: 'bg-red-700 hover:bg-red-800',
      title: 'Oops!',
    },
    info: {
      border: 'border-indigo-600',
      text: 'text-indigo-800',
      buttonBg: 'bg-indigo-600 hover:bg-indigo-700',
      title: 'Notice',
    },
  };

  const currentStyle = styles[type] || styles.info;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center px-6 py-4 z-50"
    >
      <div
        className={`bg-white rounded-3xl max-w-md w-full p-7 shadow-xl border-t-8 ${currentStyle.border} flex flex-col items-center`}
      >
        <h2
          id="modal-title"
          className={`text-2xl font-extrabold mb-5 ${currentStyle.text}`}
        >
          {currentStyle.title}
        </h2>
        <p className="text-gray-800 mb-6 text-center leading-relaxed">{message}</p>
        <button
          onClick={onClose}
          type="button"
          className={`w-full rounded-lg py-3 font-semibold text-white shadow-md transition ${currentStyle.buttonBg} focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-opacity-50 focus:ring-${type === 'error' ? 'red-600' : 'indigo-500'}`}
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export default Modal;
