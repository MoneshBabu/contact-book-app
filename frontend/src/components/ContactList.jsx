import React from 'react'

export default function ContactList({ contacts, loading, onDelete }) {
  if (loading) return <div>Loading contacts...</div>
  if (!contacts || contacts.length === 0) return <div>No contacts found.</div>

  return (
    <div className="list">
      {contacts.map(c => (
        <div className="list-item" key={c.id}>
          <div className="info">
            <div className="name">{c.name}</div>
            <div className="meta">{c.email} • {c.phone}</div>
          </div>
          <div className="actions">
            <button className="delete" onClick={() => onDelete(c.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}
