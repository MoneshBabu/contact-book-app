import React, { useState } from 'react'

export default function ContactForm({ onAdd, apiBase }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  function validate() {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('All fields are required')
      return false
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(email)) {
      setError('Invalid email format')
      return false
    }
    const phoneRe = /^\d{10}$/
    if (!phoneRe.test(phone)) {
      setError('Phone must be exactly 10 digits')
      return false
    }
    setError('')
    return true
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    try {
      const res = await fetch(`${apiBase}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone })
      })
      if (!res.ok) {
        const err = await res.json()
        setError(err.error || 'Failed to add contact')
        return
      }
      setName(''); setEmail(''); setPhone('')
      if (onAdd) onAdd()
    } catch (err) {
      setError('Network error')
      console.error(err)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="row">
        <label>Name</label>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
      </div>
      <div className="row">
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" />
      </div>
      <div className="row">
        <label>Phone</label>
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit phone" />
      </div>
      {error && <div className="error">{error}</div>}
      <div className="actions">
        <button type="submit">Add Contact</button>
      </div>
    </form>
  )
}
