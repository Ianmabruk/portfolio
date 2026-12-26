import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { adminApi, assetUrl } from '../../services/api'
import './AdminCRUD.css'

const fields = [
  ['about_name', 'Name'],
  ['about_title', 'Professional title'],
  ['about_bio', 'Short biography'],
  ['profile_long_bio', 'Long biography'],
  ['about_skills', 'Professional capabilities'],
  ['profile_location', 'Location'],
  ['profile_github', 'GitHub'],
  ['profile_linkedin', 'LinkedIn'],
  ['contact_email', 'Contact email'],
  ['contact_phone', 'Contact phone'],
]

export default function AdminProfile() {
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi.getSettings()
      .then((res) => setSettings(res.data.data || {}))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      await Promise.all(fields.map(([key]) => adminApi.updateSettings({ key, value: settings[key] || '', type: 'text' })))
      toast.success('Profile saved')
    } catch (error) {
      toast.error('Unable to save profile')
    } finally {
      setSaving(false)
    }
  }

  const uploadProfile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const response = await adminApi.uploadMedia(file, 'Profile photograph', 'profile')
      const url = response.data?.data?.url
      if (url) {
        setSettings((current) => ({ ...current, about_image: url }))
        await adminApi.updateSettings({ key: 'about_image', value: url, type: 'text' })
        toast.success('Profile photograph updated')
      }
    } catch (error) {
      toast.error('Unable to upload profile photograph')
    }
  }

  const removeProfile = async () => {
    setSettings((current) => ({ ...current, about_image: '' }))
    await adminApi.updateSettings({ key: 'about_image', value: '', type: 'text' })
    toast.success('Profile photograph removed')
  }

  if (loading) return <div className="admin-crud__loading"><div className="spinner" /></div>

  return (
    <div className="admin-crud">
      <div className="admin-crud__header"><h1>Profile</h1></div>
      <form onSubmit={save}>
        <div className="form-group">
          <label>Profile photograph</label>
          {settings.about_image && <img src={assetUrl(settings.about_image)} alt="Profile preview" className="profile-admin-preview" />}
          <input type="file" accept="image/*" onChange={uploadProfile} />
          {settings.about_image && <button type="button" className="btn btn--secondary" onClick={removeProfile}>Remove photograph</button>}
        </div>
        {fields.map(([key, label]) => (
          <div className="form-group" key={key}>
            <label>{label}</label>
            {key.includes('bio') ? (
              <textarea value={settings[key] || ''} onChange={(event) => setSettings((current) => ({ ...current, [key]: event.target.value }))} />
            ) : (
              <input value={settings[key] || ''} onChange={(event) => setSettings((current) => ({ ...current, [key]: event.target.value }))} />
            )}
          </div>
        ))}
        <div className="admin-modal__actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
        </div>
      </form>
    </div>
  )
}
