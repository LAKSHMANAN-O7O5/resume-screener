import { useState } from 'react'

const API_URL = 'http://localhost:8000'

function ScoreBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 4 }}>
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div style={{ background: '#e5e7eb', borderRadius: 8, height: 10, overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, background: color, height: '100%' }} />
      </div>
    </div>
  )
}

function SkillTags({ title, skills, color }) {
  if (!skills.length) return null
  return (
    <div style={{ marginTop: 16 }}>
      <p style={{ fontWeight: 600, marginBottom: 6 }}>{title}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {skills.map((s) => (
          <span
            key={s}
            style={{
              background: color,
              padding: '4px 10px',
              borderRadius: 20,
              fontSize: 13,
            }}
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [resumeFile, setResumeFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)

    if (!resumeFile || !jobDescription.trim()) {
      setError('Please upload a resume PDF and paste a job description.')
      return
    }

    const formData = new FormData()
    formData.append('resume', resumeFile)
    formData.append('job_description', jobDescription)

    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/match`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Request failed')
      }
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: '40px auto', fontFamily: 'system-ui, sans-serif', padding: '0 16px' }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>Resume Screener</h1>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>
        Upload your resume and a job description to see how well they match.
      </p>

      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Resume (PDF)</label>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => setResumeFile(e.target.files[0])}
          style={{ marginBottom: 16 }}
        />

        <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Job Description</label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={8}
          placeholder="Paste the job description here..."
          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #d1d5db', marginBottom: 16 }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            background: '#111827',
            color: 'white',
            padding: '10px 20px',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {loading ? 'Analyzing...' : 'Match Resume'}
        </button>
      </form>

      {error && <p style={{ color: '#dc2626', marginTop: 16 }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 32, padding: 20, border: '1px solid #e5e7eb', borderRadius: 12 }}>
          <h2 style={{ fontSize: 22, marginBottom: 16 }}>Match Score: {result.final_score}%</h2>
          <ScoreBar label="Keyword Overlap" value={result.keyword_score} color="#3b82f6" />
          <ScoreBar label="Content Similarity" value={result.similarity_score} color="#10b981" />

          <SkillTags title="✅ Matched Skills" skills={result.matched_skills} color="#d1fae5" />
          <SkillTags title="❌ Missing Skills" skills={result.missing_skills} color="#fee2e2" />
          <SkillTags title="➕ Extra Skills in Resume" skills={result.extra_skills} color="#e5e7eb" />
        </div>
      )}
    </div>
  )
}
