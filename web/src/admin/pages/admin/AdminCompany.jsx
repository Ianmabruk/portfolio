import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { adminApi } from '../../services/api'
import './AdminCRUD.css'

export default function AdminCompany() {
  const [data, setData] = useState({ company: {}, overview: {}, recent_activity: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.getCompany()
      .then((res) => setData(res.data.data))
      .catch(() => toast.error('Failed to load Company Center'))
      .finally(() => setLoading(false))
  }, [])

  const update = (key, value) => setData((current) => ({ ...current, company: { ...current.company, [key]: value } }))

  if (loading) return <div className="admin-crud__loading"><div className="spinner" /></div>
  const fields = [
    ['company_name','Company name'], ['company_description','Description'], ['company_mission','Mission'],
    ['company_vision','Vision'], ['company_location','Location'], ['company_phone','Phone'],
    ['company_email','Email'], ['company_website','Website'], ['company_logo','Logo URL'],
  ]
  return (
    <div className="admin-crud">
      <div className="admin-crud__header"><h1>Company Center</h1></div>
      <div className="dashboard__stats">
        {Object.entries(data.overview || {}).map(([label, value]) => <div className="stat-card" key={label}><div className="stat-card__content"><span className="stat-card__value">{value}</span><span className="stat-card__label">{label.replaceAll('_',' ')}</span></div></div>)}
      </div>
      <form onSubmit={async (event) => { event.preventDefault(); try { await adminApi.updateCompany(data.company); toast.success('Company saved'); } catch (error) { toast.error('Unable to save company') } }}>
        {fields.map(([key, label]) => <div className="form-group" key={key}><label>{label}</label>{key.includes('description') || key.includes('mission') || key.includes('vision') ? <textarea value={data.company[key] || ''} onChange={(event) => update(key,event.target.value)} /> : <input value={data.company[key] || ''} onChange={(event) => update(key,event.target.value)} />}</div>)}
        <div className="admin-modal__actions"><button type="submit" className="btn btn--primary">Save company</button></div>
      </form>
    </div>
  )
}
