import React from 'react'

function MessageCard({ message }) {
  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleString()
  }

  return (
    <div className="message-card">
      <div className="message-header">
        <span className="message-sender">
          {message.sender.slice(0, 6)}...{message.sender.slice(-4)}
        </span>
        <span className="message-time">
          {formatDate(message.timestamp)}
        </span>
      </div>
      <div className="message-text">
        {message.text}
      </div>
    </div>
  )
}

export default MessageCard