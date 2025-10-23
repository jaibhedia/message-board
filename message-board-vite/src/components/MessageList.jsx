import React from 'react'
import MessageCard from './MessageCard'

function MessageList({ messages, isLoading, onRefresh }) {
  return (
    <div className="message-list">
      <div className="list-header">
        <h2>Messages ({messages.length})</h2>
        <button onClick={onRefresh} className="refresh-button">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="loading">
          <div className="spinner"></div>
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="empty-state">
          <p>No messages yet. Be the first to post.</p>
        </div>
      ) : (
        <div className="messages">
          {messages.map((message) => (
            <MessageCard key={message.id} message={message} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MessageList
