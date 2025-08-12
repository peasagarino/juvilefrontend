import React, { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

function AddEntryForm({ onNewEntry }) {
  const [title, setTitle] = useState('');
  const [entryDate, setEntryDate] = useState('');
  const [story, setStory] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    if (newFiles.length === 0) return;

    // --- Additive file selection logic ---
    const combinedFiles = [...mediaFiles];
    // Create a Set of existing filenames to check for duplicates
    const existingFileNames = new Set(mediaFiles.map(file => file.name));

    newFiles.forEach(file => {
      // Only add the file if it's not already in the list
      if (!existingFileNames.has(file.name)) {
        combinedFiles.push(file);
        generatePreview(file);
      }
    });

    setMediaFiles(combinedFiles);
    // Clear the file input so the user can add the same file again if they remove it
    e.target.value = ""; 
  };
  
  const generatePreview = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (file.type.startsWith('image/')) {
        setPreviews(prev => [...prev, { url: reader.result, type: 'image', name: file.name }]);
      } else if (file.type.startsWith('video/')) {
        generateVideoThumbnail(file, (thumbnailUrl) => {
          setPreviews(prev => [...prev, { url: thumbnailUrl, type: 'video', name: file.name }]);
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const generateVideoThumbnail = (videoFile, callback) => {
    const videoUrl = URL.createObjectURL(videoFile);
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    video.src = videoUrl;
    video.muted = true;
    video.onloadedmetadata = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      video.currentTime = 1; // Seek to 1 second for a better frame
    };
    video.onseeked = () => {
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const thumbnailUrl = canvas.toDataURL('image/jpeg');
      callback(thumbnailUrl);
      URL.revokeObjectURL(videoUrl);
    };
    video.load();
  };
  
  const handleRemovePreview = (fileNameToRemove) => {
    // Remove from the files to be uploaded
    setMediaFiles(prevFiles => prevFiles.filter(file => file.name !== fileNameToRemove));
    // Remove from the preview list
    setPreviews(prevPreviews => prevPreviews.filter(preview => preview.name !== fileNameToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mediaFiles.length === 0 && !story && !title) {
        alert("Please add some content before posting.");
        return;
    }
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('entry_date', entryDate);
    formData.append('story', story);
    mediaFiles.forEach(file => formData.append('media[]', file));

    const token = localStorage.getItem('auth_token');

    try {
      await axios.post(`${API_URL}/entries`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      onNewEntry();
      setTitle('');
      setEntryDate('');
      setStory('');
      setMediaFiles([]);
      setPreviews([]);
    } catch (error) {
      alert('Failed to create memory. Please try again.');
      console.error('Error creating entry:', error.response?.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-2xl font-bold mb-4 text-violet-800">Add a New Memory</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Memory Title" required className="w-full p-3 border border-violet-200 rounded-md focus:ring-2 focus:ring-violet-500 outline-none" />
        <input type="date" value={entryDate} onChange={e => setEntryDate(e.target.value)} required className="w-full p-3 border border-violet-200 rounded-md focus:ring-2 focus:ring-violet-500 outline-none" />
        <textarea value={story} onChange={e => setStory(e.target.value)} placeholder="What happened?" required className="w-full p-3 border border-violet-200 rounded-md h-28 outline-none"></textarea>
        <div>
          <label className="font-medium text-violet-800">Add Media (Photos/Videos):</label>
          <input type="file" onChange={handleFileChange} accept="image/*,video/*" multiple className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-100 file:text-violet-600 hover:file:bg-violet-200 cursor-pointer"/>
          <div className="mt-2 grid grid-cols-3 sm:grid-cols-5 gap-2">
            {previews.map((preview, index) => (
              <div key={index} className="relative group">
                <img src={preview.url} className="w-full h-24 object-cover rounded-md" />
                <button 
                  type="button" 
                  onClick={() => handleRemovePreview(preview.name)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove"
                >×</button>
                {preview.type === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-md pointer-events-none">
                    <svg className="w-8 h-8 text-white opacity-75" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"></path></svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="w-full p-3 rounded-md bg-violet-500 text-white font-bold hover:bg-violet-600 disabled:bg-violet-300 transition-colors">
          {isSubmitting ? 'Posting...' : 'Add to Timeline'}
        </button>
      </form>
    </div>
  );
}

export default AddEntryForm;