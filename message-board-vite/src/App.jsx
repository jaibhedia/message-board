import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import WalletConnect from './components/WalletConnect'
import MessageForm from './components/MessageForm'
import MessageList from './components/MessageList'
import './App.css'

// Contract configuration
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS
const CONTRACT_ABI = [
  "function postMessage(string memory _text) public",
  "function getMessageCount() public view returns (uint256)",
  "function getMessage(uint256 _index) public view returns (address, string, uint256)"
]

function App() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [contract, setContract] = useState(null)
  const [account, setAccount] = useState(null)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  // Connect wallet handler
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask is not installed!')
      }

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      })

      // Create provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      const web3Signer = await web3Provider.getSigner()
      
      // Check network
      const network = await web3Provider.getNetwork()
      if (Number(network.chainId) !== 11155111) {
        throw new Error('Please switch to Sepolia testnet')
      }

      // Create contract instance
      const messageContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        web3Signer
      )

      setProvider(web3Provider)
      setSigner(web3Signer)
      setContract(messageContract)
      setAccount(accounts[0])
      
      // Load messages after connecting
      await loadMessages(messageContract)

    } catch (err) {
      setError(err.message)
      console.error(err)
    }
  }

  // Load messages from blockchain
  const loadMessages = async (contractInstance) => {
    setIsLoading(true)
    try {
      const contractToUse = contractInstance || contract
      if (!contractToUse) return

      const count = await contractToUse.getMessageCount()
      const messageCount = Number(count)

      if (messageCount === 0) {
        setMessages([])
        setIsLoading(false)
        return
      }

      const loadedMessages = []
      for (let i = messageCount - 1; i >= 0; i--) {
        const [sender, text, timestamp] = await contractToUse.getMessage(i)
        loadedMessages.push({
          id: i,
          sender,
          text,
          timestamp: Number(timestamp)
        })
      }

      setMessages(loadedMessages)
    } catch (err) {
      console.error('Error loading messages:', err)
      
      // Provide more specific error messages
      if (err.message.includes('could not decode result data')) {
        setError('Contract not found or not deployed at this address. Please verify the contract address in .env file.')
      } else if (err.message.includes('network')) {
        setError('Network error. Please check your connection to Sepolia testnet.')
      } else {
        setError('Error loading messages: ' + err.message)
      }
    }
    setIsLoading(false)
  }

  // Post message handler
  const postMessage = async (text) => {
    if (!contract) {
      setError('Please connect your wallet first')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const tx = await contract.postMessage(text)
      console.log('Transaction sent:', tx.hash)
      
      // Show transaction link immediately
      const explorerUrl = `https://sepolia.etherscan.io/tx/${tx.hash}`
      setError(null)
      
      // Create a success message with explorer link
      const successDiv = document.createElement('div')
      successDiv.className = 'success-message'
      successDiv.innerHTML = `
        Transaction sent 
        <a href="${explorerUrl}" target="_blank" rel="noopener noreferrer" class="explorer-link">
          View on Etherscan
        </a>
      `
      const errorDiv = document.querySelector('.error-message')
      if (errorDiv) {
        errorDiv.replaceWith(successDiv)
      } else {
        document.querySelector('.container').insertBefore(successDiv, document.querySelector('.message-form'))
      }
      
      await tx.wait()
      console.log('Transaction confirmed!')
      
      // Update success message after confirmation
      successDiv.innerHTML = `
        Transaction confirmed 
        <a href="${explorerUrl}" target="_blank" rel="noopener noreferrer" class="explorer-link">
          View on Etherscan
        </a>
      `
      
      // Remove success message after 10 seconds
      setTimeout(() => {
        successDiv.remove()
      }, 10000)
      
      // Reload messages after posting
      await loadMessages()
      
      return true
    } catch (err) {
      setError('Error posting message: ' + err.message)
      console.error(err)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          setAccount(null)
          setContract(null)
        } else {
          connectWallet()
        }
      })

      window.ethereum.on('chainChanged', () => {
        window.location.reload()
      })
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners()
      }
    }
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>Message Board</h1>
        <p className="subtitle">Decentralized Message Board on Sepolia</p>
      </header>

      <main className="container">
        <WalletConnect 
          account={account}
          onConnect={connectWallet}
        />

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {account && (
          <>
            <MessageForm 
              onSubmit={postMessage}
              isLoading={isLoading}
            />

            <MessageList 
              messages={messages}
              isLoading={isLoading}
              onRefresh={() => loadMessages()}
            />
          </>
        )}

        {!account && (
          <div className="connect-prompt">
            <p>Connect your wallet to get started</p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Built with Vite + React + Ethers.js</p>
      </footer>
    </div>
  )
}

export default App