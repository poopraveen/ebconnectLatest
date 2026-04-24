/**
 * EHD Screen Page — /ehd/screen
 * Bootstrap + styled-components port.
 * Shows insured person details and list of health declaration sections.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Masthead from '../components/Masthead'
import Footer from '../components/Footer'

// ─── Types ────────────────────────────────────────────────────────────────────

interface InsuredPerson {
  name: string
  nric: string
  policyNumber: string
  productName: string
  sumAssured: number
  mobileNumber: string
}

interface EhdSection {
  id: string
  title: string
  description: string
  questionCount: number
  status: 'not_started' | 'in_progress' | 'completed'
}

interface EhdSummary {
  caseRefNumber: string
  insuredPerson: InsuredPerson
  sections: EhdSection[]
  totalSections: number
  completedSections: number
}

// ─── Styled Components ────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  min-height: 100vh;
  background: #f4f6f9;
  display: flex;
  flex-direction: column;
`

const MainContent = styled.main`
  flex: 1;
  padding-top: 70px;
  padding-bottom: 60px;
  padding-left: 16px;
  padding-right: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
`

const ContentWrapper = styled.div`
  width: 100%;
  max-width: 720px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 32px;
`

const PageTitleH1 = styled.h1`
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.3px;
  margin-bottom: 4px;
`

const SubText = styled.p`
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
  margin: 0;
`

const Card = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  overflow: hidden;
`

const SectionRowDiv = styled.div<{ $completed?: boolean }>`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid ${p => p.$completed ? '#b2dfdb' : '#e5e7eb'};
  background: ${p => p.$completed ? '#e0f7f4' : 'white'};
  cursor: pointer;
  transition: border-color 0.15s;
  &:hover {
    border-color: ${p => p.$completed ? '#b2dfdb' : '#e8192c'};
  }
`

const StepCircle = styled.div<{ $completed?: boolean }>`
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${p => p.$completed ? '#00ac95' : '#f4f6f9'};
  color: ${p => p.$completed ? 'white' : '#1a1a1a'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
`

const ImportantNote = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: #fff8e1;
  border: 1px solid #ffe082;
  border-radius: 12px;
  padding: 16px;
`

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: EhdSection['status'] }) {
  if (status === 'completed') {
    return (
      <span className="badge rounded-pill" style={{ background: '#e0f7f4', color: '#00ac95', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px' }}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <circle cx="6" cy="6" r="5.5" stroke="#00AC95" strokeWidth="1" />
          <path d="M3.5 6l1.8 1.8L8.5 4" stroke="#00AC95" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Completed
      </span>
    )
  }
  if (status === 'in_progress') {
    return (
      <span className="badge rounded-pill" style={{ background: '#fff8e1', color: '#b07d00', fontSize: 12, fontWeight: 600, padding: '4px 12px' }}>
        In Progress
      </span>
    )
  }
  return (
    <span className="badge rounded-pill" style={{ background: '#f4f6f9', color: '#6b7280', fontSize: 12, fontWeight: 600, padding: '4px 12px' }}>
      Not Started
    </span>
  )
}

// ─── Progress Ring ────────────────────────────────────────────────────────────

function ProgressRing({ completed, total }: { completed: number; total: number }) {
  const pct = total > 0 ? completed / total : 0
  const r = 24
  const circ = 2 * Math.PI * r
  const dash = pct * circ
  return (
    <div style={{ position: 'relative', width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="32" cy="32" r={r} fill="none" stroke="#eaeaea" strokeWidth="5" />
        <circle
          cx="32" cy="32" r={r} fill="none"
          stroke={pct === 1 ? '#00AC95' : '#e8192c'}
          strokeWidth="5"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
        />
      </svg>
      <span style={{ position: 'absolute', fontSize: 13, fontWeight: 700, color: '#1a1a1a' }}>
        {completed}/{total}
      </span>
    </div>
  )
}

// ─── Person Card ──────────────────────────────────────────────────────────────

function PersonCard({ summary }: { summary: EhdSummary }) {
  const p = summary.insuredPerson
  return (
    <Card className="p-4">
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div style={{
            width: 44, height: 44, borderRadius: '50%', background: '#e8192c',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0,
          }}>
            {p.name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a', letterSpacing: '0.24px' }}>{p.name}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{p.nric}</div>
          </div>
        </div>
        <div className="text-end">
          <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Case Ref</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', letterSpacing: '0.5px' }}>{summary.caseRefNumber}</div>
        </div>
      </div>

      <hr style={{ borderColor: '#e5e7eb' }} />

      <div className="row g-3">
        {[
          { label: 'Policy Number', value: p.policyNumber },
          { label: 'Product', value: p.productName },
          { label: 'Sum Assured', value: `S$ ${p.sumAssured.toLocaleString()}` },
          { label: 'Mobile (registered)', value: p.mobileNumber },
        ].map(item => (
          <div key={item.label} className="col-6">
            <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</div>
            <div style={{ fontSize: 13, color: '#1a1a1a', fontWeight: 500 }}>{item.value}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}

// ─── Section Row ──────────────────────────────────────────────────────────────

function SectionRow({ section, index, onStart }: { section: EhdSection; index: number; onStart: (id: string) => void }) {
  return (
    <SectionRowDiv
      $completed={section.status === 'completed'}
      onClick={() => onStart(section.id)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onStart(section.id)}
    >
      <StepCircle $completed={section.status === 'completed'}>
        {section.status === 'completed'
          ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7l3 3 5-6" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          : index + 1}
      </StepCircle>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14, fontWeight: 600, letterSpacing: '0.21px',
          color: section.status === 'completed' ? '#00695c' : '#1a1a1a',
        }}>
          {section.title}
        </div>
        <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {section.description}
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>
          {section.questionCount} question{section.questionCount !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2" style={{ flexShrink: 0 }}>
        <StatusBadge status={section.status} />
        {section.status !== 'completed' && (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 3l5 5-5 5" stroke="#8A8988" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </SectionRowDiv>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EhdScreenPage() {
  const navigate = useNavigate()
  const [summary, setSummary] = useState<EhdSummary | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem('ehd_summary')
    if (!raw) {
      navigate('/ehd')
      return
    }
    setSummary(JSON.parse(raw))
  }, [navigate])

  function handleSectionStart(sectionId: string) {
    sessionStorage.setItem('ehd_section_id', sectionId)
    navigate('/ehd/questions')
  }

  function handleProceed() {
    const allDone = summary?.sections.every(s => s.status === 'completed')
    if (allDone) {
      navigate('/ehd/otp')
    }
  }

  if (!summary) return null

  const allDone = summary.sections.every(s => s.status === 'completed')

  return (
    <PageWrapper>
      <Masthead />

      <MainContent>
        <ContentWrapper>

          <div>
            <PageTitleH1>Health Declaration</PageTitleH1>
            <SubText>Please complete all sections below. Your answers are saved as you go.</SubText>
          </div>

          <PersonCard summary={summary} />

          {/* Progress summary */}
          <Card className="p-4 d-flex align-items-center gap-4">
            <ProgressRing completed={summary.completedSections} total={summary.totalSections} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
                {summary.completedSections === summary.totalSections
                  ? 'All sections completed!'
                  : `${summary.totalSections - summary.completedSections} section${summary.totalSections - summary.completedSections !== 1 ? 's' : ''} remaining`}
              </div>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
                {summary.completedSections} of {summary.totalSections} sections complete
              </div>
            </div>
            {allDone && (
              <button
                onClick={handleProceed}
                style={{
                  height: 40, padding: '0 24px', borderRadius: 50, border: 'none',
                  background: '#e8192c', color: 'white', fontSize: 13, fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Submit &amp; Verify
              </button>
            )}
          </Card>

          {/* Section list */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
              Declaration Sections
            </div>
            <div className="d-flex flex-column gap-3">
              {summary.sections.map((section, i) => (
                <SectionRow
                  key={section.id}
                  section={section}
                  index={i}
                  onStart={handleSectionStart}
                />
              ))}
            </div>
          </div>

          <ImportantNote>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
              <circle cx="9" cy="9" r="8" stroke="#B07D00" strokeWidth="1.3" />
              <path d="M9 5v5" stroke="#B07D00" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="9" cy="13" r="0.9" fill="#B07D00" />
            </svg>
            <p style={{ fontSize: 12, color: '#5d4000', lineHeight: 1.6, margin: 0 }}>
              <span style={{ fontWeight: 600 }}>Important:</span> Ensure all your answers are truthful and accurate.
              Withholding or misrepresenting information may affect the validity of your insurance policy.
            </p>
          </ImportantNote>

        </ContentWrapper>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
