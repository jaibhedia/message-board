import React from 'react'

function WalletConnect({ account, onConnect }) {
  return (
    <div className="wallet-section">
      {!account ? (
        <button className="connect-button" onClick={onConnect}>
          Connect Wallet
        </button>
      ) : (
        <div className="wallet-connected">
          <span className="status-indicator"></span>
          <span className="address">
            {account.slice(0, 6)}...{account.slice(-4)}
          </span>
        </div>
      )}
    </div>
  )
}

export default WalletConnect