import React, { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

function Comments({ entryId, factId, initialComments, onCommentAdded }) {
  const [author, setAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!author.trim() || !commentText.trim()) return;

    setIsSubmitting(true);
    const newCommentPayload = {
      author,
      comment_text: commentText,
      entry_id: entryId,
      fact_id: factId,
    };

    try {
      await axios.post(`${API_URL}/comments`, newCommentPayload);
      // Call the parent function to trigger a full refresh
      onCommentAdded();
      
      // Clear the form
      setAuthor('');
      setCommentText('');
    } catch (error) {
      alert('Failed to post comment.');
      console.error('Comment error:', error.response?.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-6 border-t border-violet-100 pt-4">
      <h4 className="font-semibold text-violet-800 mb-4">Comments ({initialComments.length})</h4>
      
      <div className="space-y-4 mb-6">
        {initialComments.length > 0 ? (
          initialComments.map((comment, index) => (
            <div key={index} className="text-sm">
              <strong className="font-semibold text-violet-700">{comment.author}</strong>
              <p className="text-violet-900 leading-snug">{comment.comment_text}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">Be the first to comment!</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <input 
          type="text" 
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name" 
          required 
          className="w-full text-sm p-2 border border-violet-200 rounded-md focus:ring-1 focus:ring-violet-500 outline-none"
        />
        <textarea 
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Add a comment..." 
          required 
          rows="2" 
          className="w-full text-sm p-2 border border-violet-200 rounded-md focus:ring-1 focus:ring-violet-500 outline-none"
        ></textarea>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="text-sm px-4 py-1.5 bg-violet-500 text-white font-semibold rounded-md hover:bg-violet-600 disabled:bg-violet-300 transition-colors"
        >
          {isSubmitting ? 'Posting...' : 'Post Comment'}
        </button>
      </form>
    </div>
  );
}

export default Comments;