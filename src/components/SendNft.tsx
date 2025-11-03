import { useState } from 'react'
import { beginCell, Address, toNano } from '@ton/ton'
import { useTonConnectUI } from '@tonconnect/ui-react'

export default function SendNft() {
  const [tonConnectUI] = useTonConnectUI()
  const [nftItemAddress, setNftItemAddress] = useState('')
  const [newOwnerAddress, setNewOwnerAddress] = useState('')
  const [responseDestination, setResponseDestination] = useState('')
  const [queryId, setQueryId] = useState('0')
  const [forwardAmount, setForwardAmount] = useState('0.0001')
  const [bodyHex, setBodyHex] = useState<string>('')
  const [bodyBase64, setBodyBase64] = useState<string>('')
  const [error, setError] = useState<string>('')

  const craftBody = () => {
    try {
      setError('')
      
      if (!nftItemAddress || !newOwnerAddress || !responseDestination) {
        setError('Please fill in all required fields')
        return
      }

      // Validate addresses
      const newOwner = Address.parse(newOwnerAddress)
      const responseDest = Address.parse(responseDestination)

      // Parse query_id (default to 0 if empty)
      const queryIdValue = BigInt(queryId || '0')

      // Parse forward_amount (default to 0.0001 TON if empty)
      const forwardAmountValue = toNano(forwardAmount || '0.0001')

      const body = beginCell()
        .storeUint(0x5fcc3d14, 32)               // NFT transfer op code 0x5fcc3d14
        .storeUint(queryIdValue, 64)              // query_id:uint64
        .storeAddress(newOwner)                   // new_owner:MsgAddress
        .storeAddress(responseDest)               // response_destination:MsgAddress
        .storeUint(0, 1)                          // custom_payload:(Maybe ^Cell)
        .storeCoins(forwardAmountValue)           // forward_amount:(VarUInteger 16)
        .storeUint(0, 1)                          // forward_payload:(Either Cell ^Cell)
        .endCell()

      const hex = body.toBoc().toString('hex')
      const base64 = body.toBoc().toString('base64')

      setBodyHex(hex)
      setBodyBase64(base64)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid input. Please check your addresses.')
      setBodyHex('')
      setBodyBase64('')
    }
  }

  const sendTransaction = async () => {
    if (!bodyBase64 || !nftItemAddress) {
      setError('Please craft the body first')
      return
    }

    try {
      setError('')
      
      const transaction = {
        validUntil: Math.floor(Date.now() / 1000) + 360,
        messages: [
          {
            address: nftItemAddress,
            amount: toNano('0.05').toString(), // for commission fees, excess will be returned
            payload: bodyBase64
          }
        ]
      }

      await tonConnectUI.sendTransaction(transaction)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send transaction')
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div>
      <div className="tool-header">
        <h2 className="tool-header-title">Send NFT</h2>
        <p className="tool-header-description">
          Craft the body message to transfer an NFT to a new owner. This tool generates the proper message body
          according to the TON NFT transfer standard (op code 0x5fcc3d14).
        </p>
      </div>

      <div className="form-group">
        <label className="form-label">
          NFT Item Address <span style={{ color: 'var(--color-accent-red)' }}>*</span>
        </label>
        <input
          type="text"
          className="form-input"
          placeholder="EQC..."
          value={nftItemAddress}
          onChange={(e) => setNftItemAddress(e.target.value)}
        />
        <div className="info-text">
          The address of the NFT item smart contract to transfer
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          New Owner Address <span style={{ color: 'var(--color-accent-red)' }}>*</span>
        </label>
        <input
          type="text"
          className="form-input"
          placeholder="EQ..."
          value={newOwnerAddress}
          onChange={(e) => setNewOwnerAddress(e.target.value)}
        />
        <div className="info-text">
          The address of the wallet that will receive the NFT
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          Response Destination <span style={{ color: 'var(--color-accent-red)' }}>*</span>
        </label>
        <input
          type="text"
          className="form-input"
          placeholder="EQ..."
          value={responseDestination}
          onChange={(e) => setResponseDestination(e.target.value)}
        />
        <div className="info-text">
          The address of the current NFT owner to receive any excess fees
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Query ID</label>
        <input
          type="text"
          className="form-input"
          placeholder="0"
          value={queryId}
          onChange={(e) => setQueryId(e.target.value)}
        />
        <div className="info-text">
          Optional query identifier (default: 0)
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Forward Amount (TON)</label>
        <input
          type="text"
          className="form-input"
          placeholder="0.0001"
          value={forwardAmount}
          onChange={(e) => setForwardAmount(e.target.value)}
        />
        <div className="info-text">
          Amount to forward in TON (default: 0.0001)
        </div>
      </div>

      {error && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: 'rgba(255, 94, 87, 0.1)',
          border: '1px solid var(--color-accent-red)',
          borderRadius: '8px',
          color: 'var(--color-accent-red)',
          marginBottom: '24px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      <div className="button-group">
        <button className="button button-primary" onClick={craftBody}>
          Craft Body
        </button>
        {bodyBase64 && (
          <button className="button button-primary" onClick={sendTransaction}>
            Send Transaction
          </button>
        )}
      </div>

      {bodyHex && (
        <div className="result-section">
          <div className="result-label">Body (Hex)</div>
          <div className="result-code" style={{ position: 'relative' }}>
            {bodyHex}
            <button
              className="button button-secondary"
              onClick={() => copyToClipboard(bodyHex)}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                padding: '6px 12px',
                fontSize: '12px'
              }}
            >
              Copy
            </button>
          </div>
        </div>
      )}

      {bodyBase64 && (
        <div className="result-section">
          <div className="result-label">Body (Base64)</div>
          <div className="result-code" style={{ position: 'relative' }}>
            {bodyBase64}
            <button
              className="button button-secondary"
              onClick={() => copyToClipboard(bodyBase64)}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                padding: '6px 12px',
                fontSize: '12px'
              }}
            >
              Copy
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

