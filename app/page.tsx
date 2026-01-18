'use client'

import { useState } from 'react'

export default function Home() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    recipients: '',
    subject: '',
    body: '',
    delay: '5'
  })
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [progress, setProgress] = useState({ sent: 0, total: 0 })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setStatus('Starting email campaign...')
    setProgress({ sent: 0, total: 0 })

    const recipients = formData.recipients.split('\n').filter(r => r.trim())

    try {
      const response = await fetch('/api/send-emails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          recipients
        })
      })

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split('\n\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6))
              if (data.status) setStatus(data.status)
              if (data.progress) setProgress(data.progress)
            }
          }
        }
      }

      setStatus('Campaign completed!')
    } catch (error) {
      setStatus('Error: ' + (error as Error).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-indigo-900">
          Free Cold Email Agent
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Send cold emails using your Gmail account - No costs, No API keys required
        </p>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">Setup Instructions:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
              <li>Enable 2-Factor Authentication on your Gmail account</li>
              <li>Go to Google Account → Security → 2-Step Verification → App passwords</li>
              <li>Create an app password for "Mail"</li>
              <li>Use your Gmail and the 16-character app password below</li>
            </ol>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Gmail Address
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="your.email@gmail.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gmail App Password
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  placeholder="16-character app password"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipients (one email per line)
              </label>
              <textarea
                required
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
                value={formData.recipients}
                onChange={e => setFormData({...formData, recipients: e.target.value})}
                placeholder="recipient1@example.com&#10;recipient2@example.com&#10;recipient3@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Subject
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
                placeholder="Your compelling subject line"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Body
              </label>
              <textarea
                required
                rows={10}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={formData.body}
                onChange={e => setFormData({...formData, body: e.target.value})}
                placeholder="Hi there,&#10;&#10;Your personalized message here...&#10;&#10;Best regards"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delay Between Emails (seconds)
              </label>
              <input
                type="number"
                required
                min="1"
                max="60"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={formData.delay}
                onChange={e => setFormData({...formData, delay: e.target.value})}
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended: 5-10 seconds to avoid rate limits
              </p>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {sending ? 'Sending...' : 'Start Email Campaign'}
            </button>
          </form>
        </div>

        {(status || progress.total > 0) && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="font-semibold text-lg mb-4">Campaign Status</h3>

            {progress.total > 0 && (
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progress</span>
                  <span>{progress.sent} / {progress.total}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-indigo-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${(progress.sent / progress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded p-4 font-mono text-sm">
              {status}
            </div>
          </div>
        )}

        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-2">Important Notes:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-yellow-800">
            <li>Gmail free tier allows ~500 emails per day</li>
            <li>Use delays to avoid triggering spam filters</li>
            <li>Personalize emails for better engagement</li>
            <li>Your credentials are never stored - they're only used during the session</li>
            <li>Comply with CAN-SPAM Act and GDPR regulations</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
