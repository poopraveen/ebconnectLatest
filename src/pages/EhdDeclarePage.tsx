/**
 * EHD Questions / Declare Page — /ehd/questions
 * Bootstrap + styled-components port.
 * Uses useBaseQuestions() query hook and useReflexiveQuestions() mutation hook.
 *
 * 5 steps:
 *   Steps 1-3 — API-driven question pages (baseQuestions)
 *   Step 4     — Summary of all answers
 *   Step 5     — Terms & Conditions + Declaration checkbox → OTP
 */

import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Masthead from '../components/Masthead'
import Footer from '../components/Footer'
import { useBaseQuestions, useReflexiveQuestions } from '../api/ehdApi'

// ─── Types ────────────────────────────────────────────────────────────────────

interface SelectionOption { code: string; description: string }

interface CaseDataConfig {
  dataType: 'SCALAR' | 'SELECTION'
  dataSubType?: 'TEXT' | 'NUMBER'
  unit?: string
  minimum?: number
  maximum?: number
  list?: SelectionOption[]
}

interface RuleRef { ruleId: string }

interface BaseQuestion {
  id: string
  prompt: string
  answerType: 'CASE_DATA' | 'TRIGGER_YES'
  caseData?: CaseDataConfig
  ruleList?: RuleRef[]
  conditionalParent?: string
  conditionalValue?: string
}

interface Heading { text: string; order: number; baseQuestionList: BaseQuestion[] }
interface Section { page: number; text: string; order: number; headingList: Heading[] }

interface ReflexiveQuestion {
  type: 'BOOLEAN' | 'OPTION' | 'FREE_TEXT'
  prompt: string
  valueList: Array<{ index: number; text: string }>
  choiceList: ReflexiveQuestion[]
}

interface ReflexiveAnswer {
  value: number | string | null
  childAnswer: ReflexiveAnswer | null
}

// ─── Styled Components ────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f6f8fb;
`

const HeroSection = styled.section`
  background: #0d2c5c;
`

const HeroInner = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 24px;
`

const HeroTitle = styled.h1`
  font-size: 22px;
  font-weight: 600;
  color: white;
  letter-spacing: 0.3px;
  margin: 0;
`

const StickyProgress = styled.div`
  position: sticky;
  top: 0;
  z-index: 20;
  background: white;
  border-bottom: 1px solid #eaecf0;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
`

const ProgressInner = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 12px 24px 10px;
`

const PersonChip = styled.div`
  background: #1a61bd;
  padding: 10px 24px;
`

const PersonChipInner = styled.div`
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
`

const MainInner = styled.div`
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
  padding: 32px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const QuestionCard = styled.div`
  background: white;
  border-radius: 16px;
  border: 1px solid #eaecf0;
  overflow: hidden;
`

const CardHeading = styled.div`
  padding: 16px 24px;
  background: #f9fafb;
  border-bottom: 1px solid #eaecf0;
`

const CardHeadingText = styled.p`
  font-size: 14px;
  font-weight: 600;
  color: #1d2939;
  line-height: 1.5;
  margin: 0;
`

const QuestionRow = styled.div`
  padding: 16px 24px;
  border-bottom: 1px solid #f2f4f7;
  &:last-child {
    border-bottom: none;
  }
`

const QuestionLabel = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #344054;
  margin-bottom: 10px;
`

const UnderlineSelect = styled.select`
  appearance: none;
  background: transparent;
  border: none;
  border-bottom: 1px solid #d0d5dd;
  padding: 4px 24px 6px 0;
  font-size: 13px;
  color: #101828;
  outline: none;
  width: 100%;
  max-width: 288px;
  cursor: pointer;
  transition: border-color 0.15s;
  &:focus {
    border-bottom-color: #e8192c;
  }
`

const UnderlineInput = styled.input`
  background: transparent;
  border: none;
  border-bottom: 1px solid #d0d5dd;
  padding: 4px 0 6px;
  font-size: 13px;
  color: #101828;
  outline: none;
  width: 100%;
  max-width: 256px;
  transition: border-color 0.15s;
  &:focus {
    border-bottom-color: #e8192c;
  }
  &::placeholder {
    color: #98a2b3;
  }
`

const YesNoBtn = styled.button<{ $selected?: boolean; $isYes?: boolean }>`
  height: 36px;
  width: 52px;
  border-radius: 50px;
  border: 1px solid ${p => p.$selected ? (p.$isYes ? '#e8192c' : '#101828') : '#d0d5dd'};
  background: ${p => p.$selected ? (p.$isYes ? '#e8192c' : '#101828') : 'white'};
  color: ${p => p.$selected ? 'white' : '#344054'};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  &:hover {
    border-color: ${p => p.$selected ? 'inherit' : '#667085'};
  }
`

const ReflexivePanel = styled.div`
  margin-top: 12px;
  background: #f9f5ff;
  border: 1px solid #e9d7fe;
  border-radius: 12px;
  padding: 16px;
`

const PillBtn = styled.button<{ $selected?: boolean }>`
  height: 32px;
  padding: 0 16px;
  border-radius: 50px;
  border: 1px solid ${p => p.$selected ? '#7f56d9' : '#d0d5dd'};
  background: ${p => p.$selected ? '#7f56d9' : 'white'};
  color: ${p => p.$selected ? 'white' : '#344054'};
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  &:hover {
    border-color: ${p => p.$selected ? '#7f56d9' : '#667085'};
  }
`

const ErrorBanner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: #fff5f5;
  border: 1px solid #fda29b;
  border-radius: 12px;
  padding: 12px 16px;
`

const NavRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0 32px;
`

const BackBtn = styled.button`
  height: 44px;
  padding: 0 28px;
  border-radius: 50px;
  border: 1px solid #d0d5dd;
  background: white;
  color: #344054;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: border-color 0.15s;
  &:hover {
    border-color: #667085;
  }
`

const NextBtn = styled.button`
  height: 44px;
  padding: 0 32px;
  border-radius: 50px;
  border: none;
  background: #e8192c;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background 0.15s;
  &:hover {
    background: #c8001c;
  }
`

// ─── Reflexive renderer (recursive) ──────────────────────────────────────────

function ReflexiveRenderer({
  question, answer, onChange, depth = 0,
}: {
  question: ReflexiveQuestion
  answer: ReflexiveAnswer | null
  onChange: (a: ReflexiveAnswer) => void
  depth?: number
}) {
  const val = answer?.value ?? null

  if (question.type === 'FREE_TEXT') {
    return (
      <div style={{ marginTop: depth > 0 ? 12 : 0 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#344054', marginBottom: 6 }}>{question.prompt}</p>
        <textarea
          value={typeof val === 'string' ? val : ''}
          onChange={e => onChange({ value: e.target.value, childAnswer: null })}
          placeholder="Please provide details..."
          rows={3}
          className="form-control"
          style={{ fontSize: 13, resize: 'none' }}
        />
      </div>
    )
  }

  const selectedIdx = typeof val === 'number' ? val : null
  const childQuestion = selectedIdx !== null && question.choiceList?.[selectedIdx]
    ? question.choiceList[selectedIdx] : null

  return (
    <div style={{ marginTop: depth > 0 ? 12 : 0, paddingLeft: depth > 0 ? 16 : 0, borderLeft: depth > 0 ? '2px solid #d6bbfb' : 'none' }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: '#344054', marginBottom: 8 }}>{question.prompt}</p>
      <div className="d-flex flex-wrap gap-2">
        {question.valueList.map(opt => (
          <PillBtn key={opt.index} type="button"
            $selected={selectedIdx === opt.index}
            onClick={() => onChange({ value: opt.index, childAnswer: null })}
          >
            {opt.text}
          </PillBtn>
        ))}
      </div>
      {childQuestion && (
        <ReflexiveRenderer
          question={childQuestion}
          answer={answer?.childAnswer ?? null}
          onChange={childAns => onChange({ value: selectedIdx!, childAnswer: childAns })}
          depth={depth + 1}
        />
      )}
    </div>
  )
}

// ─── Summary Step ─────────────────────────────────────────────────────────────

function SummaryStep({
  sections, caseAnswers, triggerAnswers, onEdit,
}: {
  sections: Section[]
  caseAnswers: Record<string, string>
  triggerAnswers: Record<string, 'yes' | 'no' | null>
  onEdit: (sectionIndex: number) => void
}) {
  function displayValue(q: BaseQuestion): string {
    if (q.answerType === 'CASE_DATA') {
      const raw = caseAnswers[q.id] ?? ''
      if (q.caseData?.dataType === 'SELECTION') {
        const match = q.caseData.list?.find(o => o.code === raw)
        return match ? match.description : raw || '—'
      }
      if (!raw) return '—'
      return q.caseData?.unit ? `${raw}${q.caseData.unit}` : raw
    }
    if (q.answerType === 'TRIGGER_YES') {
      const v = triggerAnswers[q.id]
      if (!v) return '—'
      return v === 'yes' ? 'Yes' : 'No'
    }
    return '—'
  }

  function isVisible(q: BaseQuestion): boolean {
    if (!q.conditionalParent) return true
    return caseAnswers[q.conditionalParent] === q.conditionalValue
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#101828' }}>Summary</h2>
        <p style={{ fontSize: 13, color: '#667085', marginTop: 2 }}>
          Review your answers before proceeding. Click <strong>Edit</strong> on any section to make changes.
        </p>
      </div>

      {sections.map((section, si) => (
        <QuestionCard key={si}>
          <div style={{ padding: '16px 24px', background: '#f9fafb', borderBottom: '1px solid #eaecf0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#101828', margin: 0 }}>{section.text}</h3>
            <button
              type="button"
              onClick={() => onEdit(si)}
              style={{ background: 'none', border: 'none', color: '#e8192c', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M9 1.5l2.5 2.5-7 7H2v-2.5l7-7z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Edit
            </button>
          </div>

          {section.headingList.map((heading, hi) => (
            <div key={hi}>
              {heading.text && (
                <div style={{ padding: '16px 24px 4px' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#667085', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>{heading.text}</p>
                </div>
              )}
              {heading.baseQuestionList.map(q => {
                if (!isVisible(q)) return null
                const answer = displayValue(q)
                const isYes = triggerAnswers[q.id] === 'yes'
                return (
                  <div key={q.id} style={{ padding: '12px 24px', borderBottom: '1px solid #f2f4f7', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    <p style={{ fontSize: 12, color: '#344054', lineHeight: 1.6, flex: 1, margin: 0 }}>{q.prompt}</p>
                    <span style={{ flexShrink: 0, fontSize: 12, fontWeight: 600, color: isYes ? '#e8192c' : '#101828' }}>{answer}</span>
                  </div>
                )
              })}
            </div>
          ))}
        </QuestionCard>
      ))}

      <div style={{ background: '#0d2c5c', borderRadius: 16, padding: '20px 24px' }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: 'white', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>IMPORTANT NOTE:</p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, margin: 0 }}>
          Pursuant to SECTION 23(5) OF THE INSURANCE ACT 1966, you are to disclose in this form,
          fully and faithfully, all the facts which you know or ought to know, otherwise, nothing
          may be payable under the Policy.
        </p>
      </div>
    </div>
  )
}

// ─── T&C Step ─────────────────────────────────────────────────────────────────

function TncStep({ accepted, onToggle }: { accepted: boolean; onToggle: () => void }) {
  return (
    <div className="d-flex flex-column gap-4">
      <h2 style={{ fontSize: 20, fontWeight: 600, color: '#101828' }}>Terms and Conditions</h2>

      <QuestionCard>
        <div style={{ padding: '20px 24px', maxHeight: 440, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#101828', marginBottom: 8 }}>PERSONAL DATA CONSENT(S)</p>
            <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
              I/We consent to Singapore Life Ltd. ("Singlife") (and Singlife related group of companies) collecting,
              using and/or disclosing my/our personal data for the processing of the above transaction and such other
              purposes ancillary or related to the administering of the policy(ies), account(s) and/or managing
              my/our relationship with Singlife.
            </p>
          </div>
          <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
            I/We also consent to Singlife (and Singlife related group of companies) transferring my/our personal data
            to Singlife (and Singlife related group of companies) and their respective third party service providers,
            reinsurers, suppliers or intermediaries, whether located in Singapore or elsewhere, for the above purposes.
          </p>
          <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
            I/We have read and understood Singlife's Data Protection Notice which may be found at{' '}
            <span style={{ color: '#e8192c' }}>www.singlife.com/pdpa</span>. Singlife's Data Protection Notice may be
            updated from time to time without notice.
          </p>

          <div style={{ borderTop: '1px solid #eaecf0', paddingTop: 16 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#101828', marginBottom: 8 }}>DECLARATION</p>
            <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
              I/We declare that all the information on this Application Form is true and complete to the best of
              my/our knowledge and understand that any misrepresentation or concealment of facts shall render the
              policy to be issued null and void.
            </p>
          </div>
          <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
            I agree to inform Singapore Life Ltd if there is any change in the state of my and/or my dependants'
            health/activities between the date of this Health Declaration and the date full insurance coverage is
            provided by Singapore Life Ltd.
          </p>
          <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
            I consent to Singapore Life Ltd seeking information from any doctor who has attended to me and/or my
            dependant(s) or from other insurance company/ies to which I and/or my dependant(s) have at any time made
            a proposal for insurance.
          </p>
          <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.7, margin: 0 }}>
            I/We am/are aware that the product I/we am/are applying for is authorised for sale in Singapore and I/we
            acknowledge that the laws and regulations applicable to my/our nationality and country of residence allows
            my/our purchase of this product.
          </p>
          <p style={{ fontSize: 13, color: '#667085', lineHeight: 1.7, fontStyle: 'italic', margin: 0 }}>
            Only applicable to Group Medical products for all voluntary and flexible benefits: I/We confirm that
            I/we have received a copy of Your Guide to Health Insurance and Product Summary.
          </p>
        </div>

        <div style={{ padding: '16px 24px', background: '#f9fafb', borderTop: '1px solid #eaecf0' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, cursor: 'pointer' }}>
            <div
              onClick={onToggle}
              style={{
                flexShrink: 0, marginTop: 2, width: 20, height: 20, borderRadius: 4,
                border: `2px solid ${accepted ? '#e8192c' : '#d0d5dd'}`,
                background: accepted ? '#e8192c' : 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s', cursor: 'pointer',
              }}
            >
              {accepted && (
                <svg width="11" height="8" viewBox="0 0 11 8" fill="none">
                  <path d="M1 4l3 3 6-6" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span style={{ fontSize: 13, color: '#344054', lineHeight: 1.6 }} onClick={onToggle}>
              I accept the terms and conditions above.
            </span>
          </label>
        </div>
      </QuestionCard>
    </div>
  )
}

// ─── Page Shell ───────────────────────────────────────────────────────────────

function PageShell({
  nric, caseRef, stepNum, totalSteps, children,
}: {
  nric: string; caseRef: string; stepNum: number; totalSteps: number; children: React.ReactNode
}) {
  return (
    <PageWrapper>
      <Masthead />

      <HeroSection style={{ marginTop: 70 }}>
        <HeroInner>
          <HeroTitle>Electronic Health Declaration</HeroTitle>
        </HeroInner>
      </HeroSection>

      <StickyProgress>
        <ProgressInner>
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span style={{ fontSize: 12, color: '#667085' }}>
              Health Declaration —{' '}
              <strong style={{ color: '#101828' }}>Step {stepNum} of {totalSteps}</strong>
            </span>
            <span style={{ fontSize: 11, color: '#667085' }}>
              {Math.round((stepNum / totalSteps) * 100)}% complete
            </span>
          </div>
          <div className="progress" style={{ height: 6, borderRadius: 4 }}>
            <div
              className="progress-bar"
              role="progressbar"
              style={{ width: `${(stepNum / totalSteps) * 100}%`, background: '#e8192c', borderRadius: 4 }}
              aria-valuenow={stepNum}
              aria-valuemin={0}
              aria-valuemax={totalSteps}
            />
          </div>
        </ProgressInner>

        <PersonChip>
          <PersonChipInner>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="5" r="3" stroke="white" strokeWidth="1.4" />
                <path d="M2 14c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Insured Person</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'white' }}>{nric}</div>
            </div>
            {caseRef && (
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Case Ref</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>{caseRef}</div>
              </div>
            )}
          </PersonChipInner>
        </PersonChip>
      </StickyProgress>

      {children}

      <Footer />
    </PageWrapper>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const STEP_SUMMARY = 'SUMMARY'
const STEP_TNC     = 'TNC'

export default function EhdQuestionsPage() {
  const navigate = useNavigate()
  const topRef = useRef<HTMLDivElement>(null)
  const reflexiveMutation = useReflexiveQuestions()

  const { data: baseQData, isLoading: loading } = useBaseQuestions()

  const sections: Section[] = (() => {
    if (!baseQData || baseQData.respCode !== '00') return []
    return [...(baseQData.baseQuestions.sectionList as Section[])].sort((a, b) => a.order - b.order)
  })()

  const [currentPage, setCurrentPage] = useState(0)
  const [error, setError]             = useState('')
  const [tncAccepted, setTncAccepted] = useState(false)

  const [caseAnswers, setCaseAnswers]       = useState<Record<string, string>>({})
  const [triggerAnswers, setTriggerAnswers] = useState<Record<string, 'yes' | 'no' | null>>({})
  const [reflexiveData, setReflexiveData]   = useState<Record<string, ReflexiveQuestion>>({})
  const [reflexiveLoading, setReflexiveLoading] = useState<Record<string, boolean>>({})
  const [reflexiveAnswers, setReflexiveAnswers] = useState<Record<string, ReflexiveAnswer>>({})

  const authRaw = sessionStorage.getItem('ehd_auth_response')
  const auth    = authRaw ? JSON.parse(authRaw) : null
  const nric: string = auth?.caseDetail?.insuredIc ?? 'S4635302A'
  const caseRef = sessionStorage.getItem('ehd_case_ref') ?? ''

  const SUMMARY_PAGE = sections.length
  const TNC_PAGE     = sections.length + 1
  const TOTAL_STEPS  = sections.length + 2

  function stepNum() { return currentPage + 1 }

  function currentStepType(): 'QUESTION' | typeof STEP_SUMMARY | typeof STEP_TNC {
    if (currentPage >= TNC_PAGE)     return STEP_TNC
    if (currentPage >= SUMMARY_PAGE) return STEP_SUMMARY
    return 'QUESTION'
  }

  function isVisible(q: BaseQuestion): boolean {
    if (!q.conditionalParent) return true
    return caseAnswers[q.conditionalParent] === q.conditionalValue
  }

  async function handleTrigger(q: BaseQuestion, value: 'yes' | 'no') {
    setTriggerAnswers(prev => ({ ...prev, [q.id]: value }))
    setError('')

    if (value === 'yes' && q.ruleList?.length && !reflexiveData[q.id]) {
      const ruleId = q.ruleList[0].ruleId
      setReflexiveLoading(prev => ({ ...prev, [q.id]: true }))
      try {
        const data = await reflexiveMutation.mutateAsync(ruleId)
        if (data.respCode === '00')
          setReflexiveData(prev => ({ ...prev, [q.id]: data.reflexiveQuestion }))
      } catch (e) {
        console.error('Reflexive API error', e)
      } finally {
        setReflexiveLoading(prev => ({ ...prev, [q.id]: false }))
      }
    }

    if (value === 'no') {
      setReflexiveAnswers(prev => { const n = { ...prev }; delete n[q.id]; return n })
    }
  }

  function validateQuestionPage(): boolean {
    const section = sections[currentPage]
    if (!section) return true

    for (const heading of section.headingList) {
      for (const q of heading.baseQuestionList) {
        if (!isVisible(q)) continue
        if (q.answerType === 'CASE_DATA' && !(caseAnswers[q.id] ?? '').trim()) {
          setError('Please answer all required questions before proceeding.')
          topRef.current?.scrollIntoView({ behavior: 'smooth' })
          return false
        }
        if (q.answerType === 'TRIGGER_YES' && !triggerAnswers[q.id]) {
          setError('Please answer all questions before proceeding.')
          topRef.current?.scrollIntoView({ behavior: 'smooth' })
          return false
        }
      }
    }
    return true
  }

  function scrollTop() { window.scrollTo({ top: 0, behavior: 'smooth' }) }

  function handleNext() {
    const type = currentStepType()

    if (type === 'QUESTION') {
      if (!validateQuestionPage()) return
      setCurrentPage(p => p + 1)
      setError('')
      scrollTop()
      return
    }

    if (type === STEP_SUMMARY) {
      setCurrentPage(TNC_PAGE)
      scrollTop()
      return
    }

    if (type === STEP_TNC) {
      if (!tncAccepted) {
        setError('Please accept the terms and conditions to proceed.')
        topRef.current?.scrollIntoView({ behavior: 'smooth' })
        return
      }
      navigate('/ehd/otp')
    }
  }

  function handleBack() {
    setError('')
    if (currentPage > 0) {
      setCurrentPage(p => p - 1)
      scrollTop()
    } else {
      navigate('/ehd/screen')
    }
  }

  function handleEditSection(sectionIndex: number) {
    setCurrentPage(sectionIndex)
    scrollTop()
  }

  function nextLabel() {
    const type = currentStepType()
    if (type === STEP_TNC) return 'Submit'
    if (type === STEP_SUMMARY) return 'Review & Accept'
    return 'Next'
  }

  // Loading state
  if (loading) {
    return (
      <PageWrapper>
        <Masthead />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 70 }}>
          <div className="d-flex flex-column align-items-center gap-3">
            <svg style={{ animation: 'spin 1s linear infinite', height: 32, width: 32, color: '#e8192c' }} viewBox="0 0 24 24" fill="none">
              <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
              <circle opacity={0.25} cx="12" cy="12" r="10" stroke="#e8192c" strokeWidth="4" />
              <path opacity={0.75} fill="#e8192c" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span style={{ fontSize: 13, color: '#667085' }}>Loading questions…</span>
          </div>
        </main>
        <Footer />
      </PageWrapper>
    )
  }

  const type = currentStepType()
  const section = sections[currentPage]

  return (
    <PageShell nric={nric} caseRef={caseRef} stepNum={stepNum()} totalSteps={TOTAL_STEPS}>
      <main style={{ flex: 1 }}>
        <MainInner>
          <div ref={topRef} />

          {/* Validation error */}
          {error && (
            <ErrorBanner>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
                <circle cx="8" cy="8" r="7" stroke="#f04438" strokeWidth="1.4" />
                <path d="M8 4.5v4" stroke="#f04438" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="8" cy="11" r="0.75" fill="#f04438" />
              </svg>
              <p style={{ fontSize: 12, color: '#b42318', margin: 0 }}>{error}</p>
            </ErrorBanner>
          )}

          {/* Step 4: Summary */}
          {type === STEP_SUMMARY && (
            <SummaryStep
              sections={sections}
              caseAnswers={caseAnswers}
              triggerAnswers={triggerAnswers}
              onEdit={handleEditSection}
            />
          )}

          {/* Step 5: T&C */}
          {type === STEP_TNC && (
            <TncStep accepted={tncAccepted} onToggle={() => { setTncAccepted(p => !p); setError('') }} />
          )}

          {/* Steps 1-3: Question pages */}
          {type === 'QUESTION' && (
            <>
              {section && (
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 600, color: '#101828' }}>{section.text}</h2>
                  <p style={{ fontSize: 13, color: '#667085', marginTop: 2 }}>
                    Please answer all questions truthfully and completely.
                  </p>
                </div>
              )}

              {section?.headingList.map((heading, hi) => (
                <QuestionCard key={hi}>
                  {heading.text && (
                    <CardHeading>
                      <CardHeadingText>{heading.text}</CardHeadingText>
                    </CardHeading>
                  )}

                  <div>
                    {heading.baseQuestionList.map(question => {
                      if (!isVisible(question)) return null

                      // SELECTION
                      if (question.answerType === 'CASE_DATA' && question.caseData?.dataType === 'SELECTION') {
                        const val = caseAnswers[question.id] ?? ''
                        return (
                          <QuestionRow key={question.id}>
                            <QuestionLabel>
                              {question.prompt} <span style={{ color: '#e8192c' }}>*</span>
                            </QuestionLabel>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <UnderlineSelect
                                value={val}
                                onChange={e => { setCaseAnswers(prev => ({ ...prev, [question.id]: e.target.value })); setError('') }}
                              >
                                <option value="">Please select…</option>
                                {question.caseData!.list?.map(opt => (
                                  <option key={opt.code} value={opt.code}>{opt.description}</option>
                                ))}
                              </UnderlineSelect>
                              <svg style={{ position: 'absolute', right: 4, bottom: 8, pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 14 14" fill="none">
                                <path d="M3 5l4 4 4-4" stroke="#667085" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </div>
                          </QuestionRow>
                        )
                      }

                      // SCALAR
                      if (question.answerType === 'CASE_DATA' && question.caseData?.dataType === 'SCALAR') {
                        const cd = question.caseData!
                        const val = caseAnswers[question.id] ?? ''
                        const isNum = cd.dataSubType === 'NUMBER'
                        return (
                          <QuestionRow key={question.id}>
                            <QuestionLabel>
                              {question.prompt} <span style={{ color: '#e8192c' }}>*</span>
                            </QuestionLabel>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <UnderlineInput
                                type={isNum ? 'number' : 'text'}
                                value={val}
                                onChange={e => { setCaseAnswers(prev => ({ ...prev, [question.id]: e.target.value })); setError('') }}
                                placeholder={isNum ? '0' : 'Please type here…'}
                                min={cd.minimum}
                                max={cd.maximum}
                                style={{ paddingRight: cd.unit ? 40 : 0 }}
                              />
                              {cd.unit && <span style={{ position: 'absolute', right: 0, bottom: 6, fontSize: 12, color: '#667085' }}>{cd.unit}</span>}
                            </div>
                          </QuestionRow>
                        )
                      }

                      // TRIGGER_YES
                      if (question.answerType === 'TRIGGER_YES') {
                        const tVal = triggerAnswers[question.id] ?? null
                        const refLoad = reflexiveLoading[question.id]
                        const refQ = reflexiveData[question.id]
                        const refAns = reflexiveAnswers[question.id] ?? null

                        return (
                          <QuestionRow key={question.id}>
                            <div className="d-flex align-items-start justify-content-between gap-4">
                              <p style={{ fontSize: 13, color: '#344054', lineHeight: 1.65, flex: 1, margin: 0 }}>{question.prompt}</p>
                              <div className="d-flex gap-2" style={{ flexShrink: 0 }}>
                                {(['yes', 'no'] as const).map(opt => (
                                  <YesNoBtn
                                    key={opt}
                                    type="button"
                                    $selected={tVal === opt}
                                    $isYes={opt === 'yes'}
                                    onClick={() => handleTrigger(question, opt)}
                                  >
                                    {opt === 'yes' ? 'Yes' : 'No'}
                                  </YesNoBtn>
                                ))}
                              </div>
                            </div>

                            {tVal === 'yes' && refLoad && (
                              <div className="d-flex align-items-center gap-2 mt-3" style={{ fontSize: 12, color: '#667085' }}>
                                <svg style={{ animation: 'spin 1s linear infinite', height: 14, width: 14 }} viewBox="0 0 24 24" fill="none">
                                  <circle opacity={0.25} cx="12" cy="12" r="10" stroke="#7f56d9" strokeWidth="4" />
                                  <path opacity={0.75} fill="#7f56d9" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                                Loading follow-up questions…
                              </div>
                            )}

                            {tVal === 'yes' && refQ && !refLoad && (
                              <ReflexivePanel>
                                <ReflexiveRenderer
                                  question={refQ}
                                  answer={refAns}
                                  onChange={a => setReflexiveAnswers(prev => ({ ...prev, [question.id]: a }))}
                                />
                              </ReflexivePanel>
                            )}
                          </QuestionRow>
                        )
                      }

                      return null
                    })}
                  </div>
                </QuestionCard>
              ))}
            </>
          )}

          {/* Navigation */}
          <NavRow>
            <BackBtn type="button" onClick={handleBack}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back
            </BackBtn>
            <NextBtn type="button" onClick={handleNext}>
              {nextLabel()}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 3l5 5-5 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </NextBtn>
          </NavRow>
        </MainInner>
      </main>
    </PageShell>
  )
}
