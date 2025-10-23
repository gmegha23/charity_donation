// frontend/src/App.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:5000/donations'; // backend URL

function App() {
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState({ donorName: '', amount: '', date: '', donationType: '', notes: '' });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetchDonations();
    fetchSummary();
  }, []);

  const fetchDonations = async () => {
    try {
      const res = await axios.get(API);
      setDonations(res.data);
    } catch (err) {
      console.error(err);
      setMessage('Unable to fetch donations. Is backend running?');
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await axios.get(`${API}/summary`);
      setSummary(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm({ donorName: '', amount: '', date: '', donationType: '', notes: '' });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = {
        donorName: form.donorName,
        amount: Number(form.amount),
        date: form.date || new Date().toISOString(),
        donationType: form.donationType,
        notes: form.notes
      };

      if (editId) {
        await axios.put(`${API}/${editId}`, payload);
        setMessage('Donation updated.');
      } else {
        await axios.post(API, payload);
        setMessage('Donation added.');
      }
      resetForm();
      fetchDonations();
      fetchSummary();
    } catch (err) {
      console.error(err);
      setMessage('Failed to save donation. Check backend.');
    }
  };

  const handleEdit = (don) => {
    setForm({
      donorName: don.donorName || '',
      amount: don.amount != null ? don.amount : '',
      date: don.date ? don.date.slice(0,10) : '',
      donationType: don.donationType || '',
      notes: don.notes || ''
    });
    setEditId(don._id);
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this donation?')) return;
    try {
      await axios.delete(`${API}/${id}`);
      setMessage('Deleted.');
      fetchDonations();
      fetchSummary();
    } catch (err) {
      console.error(err);
      setMessage('Failed to delete. Check backend.');
    }
  };

  return (
    <div className="container">
      <h1>Charity Donation Manager</h1>

      {message && <div className="message">{message}</div>}

      <div className="section">
        <form onSubmit={handleSubmit}>
          <h2>{editId ? 'Edit Donation' : 'Add Donation'}</h2>
          <label>Donor Name</label>
          <input name="donorName" placeholder="Donor Name" value={form.donorName} onChange={handleChange} required />
          <label>Amount</label>
          <input name="amount" type="number" placeholder="Amount" value={form.amount} onChange={handleChange} required />
          <label>Date</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} />
          <label>Donation Type</label>
          <select name="donationType" value={form.donationType} onChange={handleChange} required>
            <option value="">Select Type</option>
            <option value="Money">Money</option>
            <option value="Clothes">Clothes</option>
            <option value="Food">Food</option>
            <option value="Other">Other</option>
          </select>
          <label>Notes</label>
          <input name="notes" placeholder="Notes" value={form.notes} onChange={handleChange} />
          <div>
            <button type="submit" className="add">{editId ? 'Update' : 'Add'}</button>
            <button type="button" onClick={resetForm} className="clear">Clear</button>
          </div>
        </form>

        <div className="summary">
          <h3>Summary</h3>
          {summary ? (
            <>
              <div>Total donations: {summary.total.count}</div>
              <div>Total amount: ₹{summary.total.totalAmount ?? 0}</div>
              <h4>By Type</h4>
              <ul>
                {summary.byType.map(t => (
                  <li key={t._id}>{t._id}: ₹{t.totalAmount} ({t.count})</li>
                ))}
              </ul>
            </>
          ): <div>Loading...</div>}

          <h3>Donation History</h3>
          <div>
            <table>
              <thead>
                <tr>
                  <th>Donor</th><th>Date</th><th>Type</th><th>Amount</th><th>Notes</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donations.map(d => (
                  <tr key={d._id}>
                    <td>{d.donorName}</td>
                    <td>{d.date ? new Date(d.date).toLocaleDateString() : ''}</td>
                    <td>{d.donationType}</td>
                    <td>₹{d.amount}</td>
                    <td>{d.notes}</td>
                    <td>
                      <button onClick={() => handleEdit(d)} className="edit">Edit</button>
                      <button onClick={() => handleDelete(d._id)} className="delete">Delete</button>
                    </td>
                  </tr>
                ))}
                {donations.length === 0 && <tr><td colSpan="6">No donations yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
