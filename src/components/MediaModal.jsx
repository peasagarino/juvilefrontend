import React, { useEffect } from 'react';

const STORAGE_URL = 'http://127.0.0.1:8000/storage';

function MediaModal({ media, currentIndex, onClose, onNext, onPrev }) {
  // Add keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onPrev, onClose]);

  if (currentIndex === null || !media || media.length === 0) {
    return null;
  }

  const currentItem = media[currentIndex];
  const isFirstItem = currentIndex === 0;
  const isLastItem = currentIndex === media.length - 1;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      {/* Close Button */}
      <button onClick={onClose} className="absolute top-4 right-6 text-white text-5xl font-light z-20 hover:opacity-75 transition-opacity">&times;</button>
      
      {/* Previous Arrow */}
      {!isFirstItem && (
        <button onClick={(e) => { e.stopPropagation(); onPrev(); }} className="absolute top-1/2 left-4 -translate-y-1/2 text-white text-4xl bg-black bg-opacity-30 p-2 rounded-full hover:bg-opacity-50 transition-colors z-20">
          &#8249;
        </button>
      )}

      {/* Media Content */}
      <div className="relative w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {currentItem.media_type === 'image' ? (
          <img src={`${STORAGE_URL}/${currentItem.image_path}`} className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg block transition-transform duration-300 transform scale-95 animate-fade-in" />
        ) : (
          <video src={`${STORAGE_URL}/${currentItem.image_path}`} className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg block transition-transform duration-300 transform scale-95 animate-fade-in" controls autoPlay />
        )}
      </div>

      {/* Next Arrow */}
      {!isLastItem && (
        <button onClick={(e) => { e.stopPropagation(); onNext(); }} className="absolute top-1/2 right-4 -translate-y-1/2 text-white text-4xl bg-black bg-opacity-30 p-2 rounded-full hover:bg-opacity-50 transition-colors z-20">
          &#8250;
        </button>
      )}
    </div>
  );
}

// Add a simple fade-in animation in your CSS
// This can be added to your src/index.css file
/*
@keyframes fade-in {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
.animate-fade-in {
  animation: fade-in 0.3s ease-out forwards;
}
*/

export default MediaModal;