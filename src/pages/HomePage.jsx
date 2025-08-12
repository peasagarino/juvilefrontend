import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import AddEntryForm from '../components/AddEntryForm';
import TimelineEntry from '../components/TimelineEntry';
import MediaModal from '../components/MediaModal';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

function HomePage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isLoggedIn } = useAuth();
  
  // State to manage the media modal
  const [modalMedia, setModalMedia] = useState([]);
  const [modalIndex, setModalIndex] = useState(null);

  // Function to fetch entries from the API
  const fetchEntries = useCallback(async () => {
    // We don't set loading to true here on re-fetches to avoid a full page flicker
    try {
      const response = await axios.get(`${API_URL}/entries`);
      setEntries(response.data);
      setError(null); // Clear previous errors on successful fetch
    } catch (err) {
      setError('Could not connect to the server. Please make sure your Laravel API is running.');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);
  
  // Fetch entries when the component first loads
  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);
  
  // --- Modal Control Functions ---
  const openModal = (media, index) => {
    setModalMedia(media);
    setModalIndex(index);
  };

  const closeModal = () => {
    setModalIndex(null);
  };

  const goToNext = () => {
    if (modalIndex < modalMedia.length - 1) {
      setModalIndex(modalIndex + 1);
    }
  };

  const goToPrev = () => {
    if (modalIndex > 0) {
      setModalIndex(modalIndex - 1);
    }
  };

  return (
    <>
      <Header />
      <main className="max-w-2xl mx-auto p-4">
        {/* Conditionally render the "Add Entry" form only if the user is an admin */}
        {isLoggedIn && <AddEntryForm onNewEntry={fetchEntries} />}
        
        <div className="space-y-8">
          {loading && <p className="text-center text-violet-800 text-lg">Loading memories...</p>}
          {error && <p className="text-center text-red-500 font-semibold">{error}</p>}
          
          {!loading && !error && entries.map(entry => (
            // Pass the openModal function down as a prop to each TimelineEntry
            <TimelineEntry 
              key={entry.id} 
              entry={entry} 
              onUpdate={fetchEntries} 
              onMediaClick={openModal} 
            />
          ))}
        </div>
      </main>

      {/* The Modal is rendered here but is only visible when it has content */}
      <MediaModal 
        media={modalMedia}
        currentIndex={modalIndex}
        onClose={closeModal}
        onNext={goToNext}
        onPrev={goToPrev}
      />
    </>
  );
}

export default HomePage;