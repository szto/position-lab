'use client'

import { useState, useEffect } from 'react'
import { loadSettings, saveSettings, type RiskMode } from '@/lib/settings'

export default function SettingsPage() {
  const [riskMode, setRiskMode] = useState<RiskMode>('percent')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setRiskMode(loadSettings().riskMode)
  }, [])

  function handleSave() {
    saveSettings({ riskMode })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h1 className="mb-3 fs-4">Settings</h1>

      <div className="card shadow-sm" style={{ maxWidth: 480 }}>
        <div className="card-body">
          <h6 className="card-title mb-3">Risk Input Mode</h6>

          <div className="d-flex flex-column gap-2 mb-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                id="riskModePercent"
                name="riskMode"
                value="percent"
                checked={riskMode === 'percent'}
                onChange={() => setRiskMode('percent')}
              />
              <label className="form-check-label" htmlFor="riskModePercent">
                <strong>% of seed capital</strong>
                <div className="text-secondary" style={{ fontSize: '0.85em' }}>
                  Enter risk as a percentage — e.g. 2% of 1,000,000 = 20,000
                </div>
              </label>
            </div>

            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                id="riskModeFixed"
                name="riskMode"
                value="fixed"
                checked={riskMode === 'fixed'}
                onChange={() => setRiskMode('fixed')}
              />
              <label className="form-check-label" htmlFor="riskModeFixed">
                <strong>Fixed amount</strong>
                <div className="text-secondary" style={{ fontSize: '0.85em' }}>
                  Enter risk as an absolute value — e.g. 20,000 USDT
                </div>
              </label>
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleSave}>
            Save
          </button>
          {saved && (
            <span className="ms-3 text-success">Saved</span>
          )}
        </div>
      </div>
    </div>
  )
}
