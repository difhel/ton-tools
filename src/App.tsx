import { useState } from 'react'
import { TonConnectButton } from '@tonconnect/ui-react'
import './App.css'
import SendNft from './components/SendNft'

type Tool = {
  id: string
  name: string
  description: string
  component: React.ComponentType
}

const tools: Tool[] = [
  {
    id: 'send-nft',
    name: 'Send NFT',
    description: 'Craft the body message to transfer an NFT to a new owner',
    component: SendNft
  }
]

function App() {
  const [selectedTool, setSelectedTool] = useState<string | null>(null)

  const handleToolSelect = (toolId: string) => {
    setSelectedTool(toolId)
  }

  const handleBack = () => {
    setSelectedTool(null)
  }

  const selectedToolData = tools.find(tool => tool.id === selectedTool)
  const ToolComponent = selectedToolData?.component

  return (
    <div className="app">
      <header className="header">
        <h1 className="header-title">TON Tools</h1>
        <TonConnectButton />
      </header>

      <div className="container">
        {!selectedTool ? (
          <>
            <h2 style={{ 
              fontSize: '32px', 
              fontWeight: 700, 
              marginBottom: '16px',
              color: 'var(--color-text-primary)'
            }}>
              Available Tools
            </h2>
            <p style={{
              fontSize: '16px',
              color: 'var(--color-text-secondary)',
              marginBottom: '32px',
              lineHeight: 1.7
            }}>
              Select a tool to get started
            </p>
            <div className="tools-grid">
              {tools.map((tool) => (
                <div
                  key={tool.id}
                  className="tool-card"
                  onClick={() => handleToolSelect(tool.id)}
                >
                  <div className="tool-card-title">{tool.name}</div>
                  <div className="tool-card-description">{tool.description}</div>
                </div>
              ))}
            </div>
          </>
        ) : ToolComponent ? (
          <div className="tool-content">
            <button className="button-back" onClick={handleBack}>
              ← Back to Tools
            </button>
            <ToolComponent />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default App
