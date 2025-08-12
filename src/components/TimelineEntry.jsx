import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Comments from './Comments'; // Import the Comments component

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const STORAGE_URL = 'http://127.0.0.1:8000/storage';

function TimelineEntry({ entry, onUpdate, onMediaClick }) {
  const { authToken } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  
  // State for the edit form
  const [editTitle, setEditTitle] = useState(entry.title);
  const [editDate, setEditDate] = useState(entry.entry_date);
  const [editStory, setEditStory] = useState(entry.story);
  const [mediaToDelete, setMediaToDelete] = useState([]);
  const [newMediaFiles, setNewMediaFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this memory?')) {
      try {
        await axios.delete(`${API_URL}/entries/${entry.id}`, {
          headers: { 'Authorization': `Bearer ${authToken}` }
        });
        onUpdate();
      } catch (error) {
        alert('Failed to delete memory.');
        console.error('Delete error:', error);
      }
    }
  };

  const handleSave = async () => {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('title', editTitle);
    formData.append('entry_date', editDate);
    formData.append('story', editStory);

    mediaToDelete.forEach(path => formData.append('media_to_delete[]', path));
    newMediaFiles.forEach(file => formData.append('new_media[]', file));

    try {
      await axios.post(`${API_URL}/entries/${entry.id}`, formData, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'multipart/form-data',
        }
      });
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      alert('Failed to save changes.');
      console.error('Update error:', error.response?.data);
    }
  };
  
  const handleRemoveExistingMedia = (path) => {
    setMediaToDelete(prev => [...prev, path]);
  };

  const handleRemovePreview = (fileNameToRemove) => {
    setNewMediaFiles(prevFiles => prevFiles.filter(file => file.name !== fileNameToRemove));
    setPreviews(prevPreviews => prevPreviews.filter(preview => preview.name !== fileNameToRemove));
  };
  
  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    if (newFiles.length === 0) return;

    const combinedFiles = [...newMediaFiles];
    const existingFileNames = new Set(newMediaFiles.map(file => file.name));

    newFiles.forEach(file => {
      if (!existingFileNames.has(file.name)) {
        combinedFiles.push(file);
        generatePreview(file);
      }
    });
    setNewMediaFiles(combinedFiles);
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
      video.currentTime = 1;
    };
    video.onseeked = () => {
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const thumbnailUrl = canvas.toDataURL('image/jpeg');
      callback(thumbnailUrl);
      URL.revokeObjectURL(videoUrl);
    };
    video.load();
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-2xl font-bold mb-4 text-violet-800">Editing Memory...</h3>
        <div className="flex flex-col gap-4">
          <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full p-3 border rounded-md"/>
          <input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} className="w-full p-3 border rounded-md"/>
          <textarea value={editStory} onChange={e => setEditStory(e.target.value)} className="w-full p-3 border rounded-md h-28"></textarea>
          
          <div>
            <h4 className="text-lg font-semibold mb-2">Manage Media</h4>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2 mb-4">
              {entry.media.map((mediaItem, index) => {
                if (mediaToDelete.includes(mediaItem.image_path)) return null;
                return (
                  <div key={index} className="relative">
                    {mediaItem.media_type === 'image' 
                      ? <img src={`${STORAGE_URL}/${mediaItem.image_path}`} className="rounded-md w-full h-24 object-cover" />
                      : <video src={`${STORAGE_URL}/${mediaItem.image_path}`} className="rounded-md w-full h-24 object-cover" />
                    }
                    <button onClick={() => handleRemoveExistingMedia(mediaItem.image_path)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold hover:bg-red-600 transition-colors">×</button>
                  </div>
                );
              })}
            </div>
            <label className="font-medium text-violet-800">Add More Photos/Videos:</label>
            <input type="file" onChange={handleFileChange} accept="image/*,video/*" multiple className="w-full text-sm"/>
            <div className="mt-2 grid grid-cols-3 sm:grid-cols-5 gap-2">
              {previews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img src={preview.url} className="w-full h-24 object-cover rounded-md" />
                  <button type="button" onClick={() => handleRemovePreview(preview.name)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity" title="Remove">×</button>
                  {preview.type === 'video' && <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-md pointer-events-none"><svg className="w-8 h-8 text-white opacity-75" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"></path></svg></div>}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 bg-violet-500 text-white rounded-md">Save Changes</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 relative">
      {authToken && (
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={() => setIsEditing(true)} className="p-1 text-gray-400 hover:text-violet-600" title="Edit">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.536L16.732 3.732z" /></svg>
          </button>
          <button onClick={handleDelete} className="p-1 text-gray-400 hover:text-violet-600" title="Delete">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      )}
      <h3 className="text-2xl font-bold text-violet-800">{entry.title}</h3>
      <small className="text-violet-800">{new Date(entry.entry_date).toLocaleDateString()}</small>
      <p className="mt-4 text-violet-900 whitespace-pre-wrap">{entry.story}</p>
      
      {entry.media && entry.media.length > 0 && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
          {entry.media.map((mediaItem, index) => (
            <div key={index} className="cursor-pointer" onClick={() => onMediaClick(entry.media, index)}>
              {mediaItem.media_type === 'image' ? (
                <img src={`${STORAGE_URL}/${mediaItem.image_path}`} alt={`Memory media ${index + 1}`} className="rounded-md w-full h-32 object-cover" />
              ) : (
                <div className="relative">
                  <video src={`${STORAGE_URL}/${mediaItem.image_path}`} className="rounded-md w-full h-32 object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-md pointer-events-none">
                    <svg className="w-8 h-8 text-white opacity-75" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"></path></svg>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      <Comments 
        entryId={entry.id} 
        initialComments={entry.comments} 
        onCommentAdded={onUpdate}
      />
    </div>
  );
}

export default TimelineEntry;