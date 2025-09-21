import React, { useEffect, useState } from 'react'
import ContactForm from './components/ContactForm'
import ContactList from './components/ContactList'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export default function App() {
  const [contacts, setContacts] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  async function fetchContacts(p = page) {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/contacts?page=${p}&limit=${limit}`);
      const data = await res.json();
      setContacts(data.contacts || []);
      setTotal(data.total || 0);
      setPage(data.page || p);
    } catch (err) {
      console.error('Failed to fetch contacts', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchContacts(1);
    // eslint-disable-next-line
  }, []);

  async function handleAdd() {
    // After adding, refresh first page so new contact is visible immediately
    await fetchContacts(1);
  }

  async function handleDelete(id) {
    try {
      await fetch(`${API_BASE}/contacts/${id}`, { method: 'DELETE' });
      // If deleting the last item on the page, go back a page when appropriate
      const remaining = contacts.length - 1;
      const maxPage = Math.max(1, Math.ceil((total - 1) / limit));
      const newPage = page > maxPage ? maxPage : page;
      await fetchContacts(newPage);
    } catch (err) {
      console.error(err);
    }
  }

  function goPrev() {
    if (page > 1) fetchContacts(page - 1);
  }
  function goNext() {
    const maxPage = Math.max(1, Math.ceil(total / limit));
    if (page < maxPage) fetchContacts(page + 1);
  }

  return (
    <div className="container">
      <h1>Contact Book</h1>
      <div className="card">
        <ContactForm onAdd={handleAdd} apiBase={API_BASE} />
      </div>
      <div className="card">
        <ContactList
          contacts={contacts}
          loading={loading}
          onDelete={handleDelete}
        />
        <div className="pagination">
          <button onClick={goPrev} disabled={page === 1}>Prev</button>
          <span>Page {page} / {Math.max(1, Math.ceil(total / limit))}</span>
          <button onClick={goNext} disabled={page >= Math.max(1, Math.ceil(total / limit))}>Next</button>
        </div>
      </div>
    </div>
  )
}
