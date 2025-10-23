import React, { useState } from 'react'

function MessageForm({ onSubmit, isLoading }) {
  const [text, setText] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!text.trim()) {
      alert('Please enter a message')
      return
    }

    const success = await onSubmit(text)
    if (success) {
      setText('') // Clear input on success
    }
  }

  return (
    <div className="message-form">
      <h2>Post a Message</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your message here..."
          rows="4"
          disabled={isLoading}
        />
        <button 
          type="submit" 
          className="post-button"
          disabled={isLoading}
        >
          {isLoading ? 'Posting...' : 'Post Message'}
        </button>
      </form>
    </div>
  )
}

export default MessageForm