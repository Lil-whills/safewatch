import { useRef, useState, type ChangeEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clipboard, FileImage, MapPin, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, PageHeading, PrototypeNotice } from '../../components/common'
import { INCIDENT_CATEGORIES, REGIONS, SEVERITIES } from '../../constants'
import { addReport, getAppData } from '../../services/storage'
import type { CrimeReport, EvidenceAttachment, ReportDraft } from '../../types'

const initialDraft: ReportDraft = {
  title: '', description: '', category: '', severity: '', location: { region: '', district: '', community: '', landmark: '' },
  incidentDate: '', incidentTime: '', attachments: [],
}

export function ReportPage() {
  const [step, setStep] = useState(1)
  const [draft, setDraft] = useState<ReportDraft>(initialDraft)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState<CrimeReport | null>(null)
  const [copied, setCopied] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const update = (key: keyof ReportDraft, value: ReportDraft[keyof ReportDraft]) => setDraft((current) => ({ ...current, [key]: value }))
  const updateLocation = (key: keyof ReportDraft['location'], value: string) => setDraft((current) => ({ ...current, location: { ...current.location, [key]: value } }))

  function validateStep() {
    if (step === 1 && !draft.category) return 'Please select the category that best describes the incident.'
    if (step === 2) {
      if (!draft.title.trim() || !draft.description.trim() || !draft.incidentDate || !draft.incidentTime || !draft.severity || !draft.location.region || !draft.location.district.trim() || !draft.location.community.trim()) {
        return 'Complete all required fields before continuing.'
      }
      if (new Date(`${draft.incidentDate}T${draft.incidentTime}`) > new Date()) return 'Incident date and time cannot be in the future.'
    }
    return ''
  }
  function goNext() {
    const message = validateStep()
    if (message) { setError(message); return }
    setError('')
    setStep((current) => Math.min(current + 1, 4))
  }
  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    let acceptedAttachments = draft.attachments.length
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) { setError('Use a JPG, PNG, GIF, or WebP image.'); continue }
      if (file.size > 1_000_000) { setError('Each image must be smaller than 1 MB in this browser prototype.'); continue }
      if (acceptedAttachments >= 3) { setError('You can attach up to three images.'); break }
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read this image.'))
          reader.onerror = () => reject(new Error('Could not read this image.'))
          reader.readAsDataURL(file)
        })
        const attachment: EvidenceAttachment = { id: crypto.randomUUID(), name: file.name, dataUrl }
        setDraft((current) => ({ ...current, attachments: [...current.attachments, attachment] }))
        acceptedAttachments += 1
      } catch {
        setError(`Could not read ${file.name}.`)
      }
    }
    event.target.value = ''
  }
  function submitReport() {
    if (!draft.title.trim() || !draft.description.trim() || !draft.category || !draft.severity || !draft.location.region || !draft.location.district || !draft.location.community || !draft.incidentDate || !draft.incidentTime) {
      setError('Please complete each required field before submitting.')
      return
    }
    const year = new Date().getFullYear()
    let referenceNumber = ''
    do { referenceNumber = `SW-${year}-${crypto.randomUUID().replaceAll('-', '').slice(0, 6).toUpperCase()}` }
    while (getAppData().reports.some((report) => report.referenceNumber === referenceNumber))
    const timestamp = new Date().toISOString()
    const report: CrimeReport = {
      id: crypto.randomUUID(), referenceNumber, title: draft.title.trim(), description: draft.description.trim(),
      category: draft.category as CrimeReport['category'], severity: draft.severity as CrimeReport['severity'],
      status: 'Submitted', location: draft.location, incidentDate: draft.incidentDate, incidentTime: draft.incidentTime,
      attachments: draft.attachments, submittedAt: timestamp, updatedAt: timestamp, assignedOfficerId: null,
      internalNotes: [], followUpActions: [],
      statusHistory: [{ id: crypto.randomUUID(), previousStatus: null, newStatus: 'Submitted', changedBy: 'System', timestamp }],
    }
    addReport(report)
    setSubmitted(report)
  }
  async function copyReference() {
    if (!submitted) return
    try { await navigator.clipboard.writeText(submitted.referenceNumber); setCopied(true) }
    catch (copyError) { console.error('Unable to copy the report reference.', copyError); setError('Copy was unavailable. Please write down your reference number.') }
  }

  if (submitted) return <section className="form-page container"><div className="success-panel"><span className="success-mark"><CheckCircle2 size={38} /></span><span className="eyebrow">REPORT RECEIVED</span><h1>Thank you for sharing this information.</h1><p>Your report has been saved in this browser prototype. Keep your reference code somewhere safe to track updates.</p><div className="reference-box"><span>YOUR REFERENCE CODE</span><strong>{submitted.referenceNumber}</strong><Button variant="secondary" onClick={copyReference}><Clipboard size={16} />{copied ? 'Copied' : 'Copy code'}</Button></div><PrototypeNotice /><Link to={`/track-report?reference=${submitted.referenceNumber}`} className="button button-primary">Track this report <ArrowRight size={16} /></Link><p className="small-note">This frontend demo does not securely transmit reports or connect to emergency services.</p></div></section>
  return <section className="form-page container">
    <div className="form-intro"><PageHeading eyebrow="ANONYMOUS REPORTING" title="Share a safety concern" description="Provide what you know. You do not need an account and we never ask for your name or contact details." /><PrototypeNotice /></div>
    <div className="report-wizard">
      <div className="wizard-progress">{['Category', 'Details', 'Evidence', 'Review'].map((label, index) => <div key={label} className={`wizard-step ${step >= index + 1 ? 'current' : ''} ${step > index + 1 ? 'done' : ''}`}><span>{step > index + 1 ? <Check size={15} /> : index + 1}</span><small>{label}</small></div>)}</div>
      <div className="wizard-content">
        {step === 1 && <div><h2>What would you like to report?</h2><p className="muted">Choose the closest match. You can provide more details next.</p>        <div className="category-select-grid">{INCIDENT_CATEGORIES.map((category) => <button key={category} type="button" aria-pressed={draft.category === category} className={`selection-card ${draft.category === category ? 'selected' : ''}`} onClick={() => update('category', category)}><span className="selection-check">{draft.category === category && <Check size={14} />}</span>{category}</button>)}</div></div>}
        {step === 2 && <div><h2>Tell us what happened</h2><p className="muted">Share clear details. Avoid including personal information about yourself.</p>
          <div className="field-grid"><label className="field full">Incident title<input value={draft.title} maxLength={100} onChange={(e) => update('title', e.target.value)} placeholder="A short summary" /></label>
            <label className="field full">Description<textarea value={draft.description} rows={5} maxLength={2000} onChange={(e) => update('description', e.target.value)} placeholder="What happened? Include relevant observations and context." /><small>{draft.description.length}/2000 characters</small></label>
            <label className="field">Date<input type="date" max={new Date().toISOString().slice(0, 10)} value={draft.incidentDate} onChange={(e) => update('incidentDate', e.target.value)} /></label>
            <label className="field">Approximate time<input type="time" value={draft.incidentTime} onChange={(e) => update('incidentTime', e.target.value)} /></label>
            <label className="field">Region<select value={draft.location.region} onChange={(e) => updateLocation('region', e.target.value)}><option value="">Select a region</option>{REGIONS.map((region) => <option key={region}>{region}</option>)}</select></label>
            <label className="field">District / municipality<input value={draft.location.district} onChange={(e) => updateLocation('district', e.target.value)} placeholder="e.g. Accra" /></label>
            <label className="field">Community / neighborhood<input value={draft.location.community} onChange={(e) => updateLocation('community', e.target.value)} placeholder="e.g. Osu" /></label>
            <label className="field">Nearby landmark <span className="optional">Optional</span><input value={draft.location.landmark} onChange={(e) => updateLocation('landmark', e.target.value)} placeholder="A nearby public place" /></label>
            <fieldset className="field full severity-field"><legend>How serious is the situation?</legend><div className="severity-options">{SEVERITIES.map((severity) => <label key={severity} className={`severity-option ${draft.severity === severity ? 'selected' : ''}`}><input type="radio" name="severity" checked={draft.severity === severity} onChange={() => update('severity', severity)} /><span className={`severity-dot severity-${severity.toLowerCase()}`} /><span><strong>{severity}</strong><small>{severity === 'Critical' ? 'Immediate risk or serious harm' : severity === 'High' ? 'Significant safety concern' : severity === 'Medium' ? 'Needs attention' : 'Informational or low urgency'}</small></span></label>)}</div></fieldset>
          </div></div>}
        {step === 3 && <div><h2>Add supporting images</h2><p className="muted">Evidence is optional. Do not upload sensitive images or anything that could identify you.</p><div className="upload-zone"><FileImage size={28} /><strong>Choose image files</strong><span>JPG, PNG, GIF or WebP · 1 MB per image · up to 3</span><Button variant="secondary" onClick={() => fileInput.current?.click()}><Upload size={16} />Browse files</Button><input ref={fileInput} hidden type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple onChange={handleFiles} /></div><div className="attachment-list">{draft.attachments.map((file) => <div className="attachment-row" key={file.id}><img src={file.dataUrl} alt={`Preview of ${file.name}`} /><span>{file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => update('attachments', draft.attachments.filter((item) => item.id !== file.id))}><Trash2 size={17} /></button></div>)}</div><div className="inline-notice"><MapPin size={17} />This prototype keeps image previews in this browser's localStorage. It is not secure evidence storage.</div></div>}
        {step === 4 && <div><h2>Review your report</h2><p className="muted">Check the details below before submitting. You can go back to make changes.</p><div className="review-summary"><div className="review-item"><span>Category</span><strong>{draft.category}</strong></div><div className="review-item"><span>Severity</span><strong>{draft.severity}</strong></div><div className="review-item"><span>Incident</span><strong>{draft.title}</strong></div><div className="review-item"><span>Date & time</span><strong>{draft.incidentDate} · {draft.incidentTime}</strong></div><div className="review-item"><span>Location</span><strong>{draft.location.community}, {draft.location.district}, {draft.location.region}</strong></div><div className="review-item review-description"><span>Description</span><p>{draft.description}</p></div><div className="review-item"><span>Attachments</span><strong>{draft.attachments.length ? `${draft.attachments.length} image(s)` : 'None'}</strong></div></div><label className="acknowledgement"><input type="checkbox" checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} /><span>I confirm this report is based on information I believe to be accurate.</span></label><div className="inline-notice"><ShieldCheck size={17} />No account is needed. Your report is not published publicly. Don’t use this service for emergencies.</div></div>}
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="wizard-actions">{step > 1 ? <Button variant="ghost" onClick={() => { setError(''); setStep((current) => current - 1) }}><ArrowLeft size={16} />Back</Button> : <span />}
          {step < 4 ? <Button onClick={goNext}>Continue <ArrowRight size={16} /></Button> : <Button onClick={() => { if (!acknowledged) { setError('Please confirm the acknowledgement before submitting.'); return } submitReport() }}>Submit report <ArrowRight size={16} /></Button>}
        </div>
      </div>
    </div>
  </section>
}
