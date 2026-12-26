import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { adminApi } from '../../services/api'
import './AdminCRUD.css'

export default function AdminClients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', status: 'active', notes: '' })

  const load = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getClients({ search })
      setClients(res.data.data || [])
    } catch (error) { toast.error('Failed to load clients') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [search])

  const submit = async (event) => {
    event.preventDefault()
    try {
      if (editing) await adminApi.updateClient(editing, form)
      else await adminApi.createClient(form)
      toast.success(editing ? 'Client updated' : 'Client created')
      setOpen(false)
      load()
    } catch (error) { toast.error(error.response?.data?.message || 'Unable to save client') }
  }

  const edit = (client) => {
    setEditing(client.id)
    setForm({ name: client.name || '', email: client.email || '', phone: client.phone || '', company: client.company || '', status: client.status || 'active', notes: client.notes || '' })
    setOpen(true)
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this client?')) return
    try { await adminApi.deleteClient(id); toast.success('Client deleted'); load() } catch (error) { toast.error('Unable to delete client') }
  }

  return (
    <div className="admin-crud">
      <div className="admin-crud__header">
        <h1>Clients</h1>
        <button className="btn btn--primary" onClick={() => { setEditing(null); setForm({ name: '', email: '', phone: '', company: '', status: 'active', notes: '' }); setOpen(true) }}><Plus size={18} /> Add Client</button>
      </div>
      <div className="admin-list__search"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search clients..." /></div>
      {loading ? <div className="admin-crud__loading"><div className="spinner" /></div> : (
        <div className="admin-crud__table"><table><thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {clients.map((client) => <tr key={client.id}><td>{client.name}</td><td>{client.company || '-'}</td><td>{client.email || '-'}</td><td>{client.status}</td><td><button className="action-btn action-btn--edit" onClick={() => edit(client)}><Pencil size={16} /></button><button className="action-btn action-btn--delete" onClick={() => remove(client.id)}><Trash2 size={16} /></button></td></tr>)}
        </tbody></table></div>
      )}
      {open && <div className="admin-modal"><div className="admin-modal__content"><div className="admin-modal__header"><h2>{editing ? 'Edit Client' : 'Add Client'}</h2><button className="admin-modal__close" onClick={() => setOpen(false)}><X size={20} /></button></div><form onSubmit={submit}>
        {['name','email','phone','company'].map((key) => <div className="form-group" key={key}><label>{key.charAt(0).toUpperCase() + key.slice(1)}</label><input type={key === 'email' ? 'email' : 'text'} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} required={key === 'name'} /></div>)}
        <div className="form-group"><label>Status</label><select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}><option value="active">Active</option><option value="lead">Lead</option><option value="inactive">Inactive</option></select></div>
        <div className="form-group"><label>Internal notes</label><textarea value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} /></div>
        <div className="admin-modal__actions"><button type="button" className="btn btn--secondary" onClick={() => setOpen(false)}>Cancel</button><button type="submit" className="btn btn--primary">{editing ? 'Update' : 'Create'}</button></div>
      </form></div></div>}
    </div>
  )
}
