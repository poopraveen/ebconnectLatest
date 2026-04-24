/**
 * EHD OTP Page — /ehd/otp
 * Bootstrap + styled-components port.
 * 6 OTP input boxes, resend countdown timer.
 */

import { useEffect, useRef, useState } from 'react'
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

interface EhdSummary {
  caseRefNumber: string
  insuredPerson: InsuredPerson
  sections: unknown[]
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 70px;
  padding-bottom: 60px;
  padding-left: 16px;
  padding-right: 16px;
`

const OtpCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  padding: 32px;
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 28px;
`

const OtpBox = styled.input<{ $hasError?: boolean; $filled?: boolean }>`
  width: 44px;
  height: 56px;
  text-align: center;
  font-size: 20px;
  font-weight: 700;
  border-radius: 12px;
  border: 2px solid ${p => p.$hasError ? '#e8192c' : p.$filled ? '#e8192c' : '#9ca3af'};
  background: ${p => p.$hasError ? '#fff0f0' : 'white'};
  color: ${p => p.$hasError ? '#e8192c' : '#1a1a1a'};
  outline: none;
  transition: border-color 0.15s;
  &:focus {
    border-color: ${p => p.$hasError ? '#e8192c' : '#e8192c'};
  }
  &:disabled {
    opacity: 0.5;
  }
`

const VerifyBtn = styled.button<{ $active?: boolean }>`
  width: 100%;
  height: 44px;
  border-radius: 50px;
  border: none;
  background: ${p => p.$active ? '#e8192c' : '#f5a0a5'};
  color: white;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.21px;
  cursor: ${p => p.$active ? 'pointer' : 'not-allowed'};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.15s;
  &:hover {
    background: ${p => p.$active ? '#c8001c' : '#f5a0a5'};
  }
`

const ResendBtn = styled.button`
  background: none;
  border: none;
  padding: 0;
  color: #e8192c;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-left: 4px;
  transition: color 0.15s;
  &:hover {
    color: #b8001c;
  }
  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`

const SecurityNote = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  padding: 12px 16px;
`

// ─── OTP Input Boxes ──────────────────────────────────────────────────────────

interface OtpBoxesProps {
  value: string[]
  onChange: (val: string[]) => void
  disabled?: boolean
  hasError?: boolean
}

function OtpBoxes({ value, onChange, disabled, hasError }: OtpBoxesProps) {
  // We need separate refs — hooks rules mean we can't use array of useRef in a loop
  const ref0 = useRef<HTMLInputElement>(null)
  const ref1 = useRef<HTMLInputElement>(null)
  const ref2 = useRef<HTMLInputElement>(null)
  const ref3 = useRef<HTMLInputElement>(null)
  const ref4 = useRef<HTMLInputElement>(null)
  const ref5 = useRef<HTMLInputElement>(null)
  const refs = [ref0, ref1, ref2, ref3, ref4, ref5]

  function handleChange(index: number, char: string) {
    const digit = char.replace(/\D/g, '').slice(-1)
    const next = [...value]
    next[index] = digit
    onChange(next)
    if (digit && index < 5) refs[index + 1].current?.focus()
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      if (!value[index] && index > 0) {
        const next = [...value]
        next[index - 1] = ''
        onChange(next)
        refs[index - 1].current?.focus()
      } else {
        const next = [...value]
        next[index] = ''
        onChange(next)
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      refs[index - 1].current?.focus()
    } else if (e.key === 'ArrowRight' && index < 5) {
      refs[index + 1].current?.focus()
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = Array(6).fill('')
    text.split('').forEach((c, i) => { next[i] = c })
    onChange(next)
    const focusIdx = Math.min(text.length, 5)
    refs[focusIdx].current?.focus()
  }

  return (
    <div className="d-flex align-items-center gap-2" onPaste={handlePaste}>
      {Array.from({ length: 6 }).map((_, i) => (
        <OtpBox
          key={i}
          ref={refs[i]}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ''}
          disabled={disabled}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onFocus={e => e.currentTarget.select()}
          aria-label={`OTP digit ${i + 1}`}
          $hasError={hasError}
          $filled={!hasError && !!value[i]}
        />
      ))}
    </div>
  )
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

function SpinnerIcon() {
  return (
    <svg style={{ animation: 'spin 1s linear infinite', height: 16, width: 16 }} viewBox="0 0 24 24" fill="none">
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <circle opacity={0.25} cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
      <path opacity={0.75} fill="white" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}

// ─── Countdown Resend Timer ───────────────────────────────────────────────────

function useResendTimer(initialSeconds = 60) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (seconds <= 0) { setCanResend(true); return }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  function reset() { setSeconds(initialSeconds); setCanResend(false) }

  return { seconds, canResend, reset }
}

// ─── Success Icon ─────────────────────────────────────────────────────────────

function SuccessIcon() {
  return (
    <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#e0f7f4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        <path d="M20 4L6 10v10c0 7.18 5.95 13.9 14 16 8.05-2.1 14-8.82 14-16V10L20 4z" fill="#00AC95" fillOpacity="0.2" stroke="#00AC95" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M13 20l5 5 9-10" stroke="#00AC95" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EhdOtpPage() {
  const navigate = useNavigate()
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [resending, setResending] = useState(false)
  const { seconds, canResend, reset } = useResendTimer(60)

  const summaryRaw = sessionStorage.getItem('ehd_summary')
  const summary: EhdSummary | null = summaryRaw ? JSON.parse(summaryRaw) : null
  const caseRef = sessionStorage.getItem('ehd_case_ref') ?? ''
  const maskedMobile = summary?.insuredPerson.mobileNumber ?? '+65 **** XXXX'

  const otp = digits.join('')
  const otpComplete = otp.length === 6

  async function handleVerify() {
    if (!otpComplete || loading) return
    setLoading(true)
    setError('')

    try {
      // Stub: accept any 6-digit code
      await new Promise(r => setTimeout(r, 800))
      setSuccess(true)
      setTimeout(() => {
        sessionStorage.removeItem('ehd_case_ref')
        sessionStorage.removeItem('ehd_summary')
        sessionStorage.removeItem('ehd_section_id')
        sessionStorage.removeItem('ehd_answers')
      }, 500)
    } catch {
      setError('Unable to verify. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (!canResend || resending) return
    setResending(true)
    setError('')
    setDigits(Array(6).fill(''))
    try {
      await new Promise(r => setTimeout(r, 400))
      reset()
    } catch {
      setError('Unable to resend code. Please try again.')
    } finally {
      setResending(false)
    }
  }

  // Success state
  if (success) {
    return (
      <PageWrapper>
        <Masthead />
        <MainContent>
          <div className="bg-white rounded-4 shadow p-5 d-flex flex-column align-items-center gap-4 text-center" style={{ maxWidth: 480, width: '100%' }}>
            <SuccessIcon />
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1a1a1a', letterSpacing: '0.33px', marginBottom: 8 }}>
                Declaration Submitted
              </h1>
              <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
                Your Electronic Health Declaration has been successfully submitted to Singlife.
                We will review your responses and be in touch if any additional information is required.
              </p>
            </div>
            <div style={{ width: '100%', background: '#f4f6f9', borderRadius: 12, padding: 16 }}>
              <div className="d-flex justify-content-between mb-2">
                <span style={{ fontSize: 12, color: '#6b7280' }}>Case Reference</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#1a1a1a' }}>{caseRef}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span style={{ fontSize: 12, color: '#6b7280' }}>Insured Person</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#1a1a1a' }}>{summary?.insuredPerson.name}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span style={{ fontSize: 12, color: '#6b7280' }}>Submitted On</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#1a1a1a' }}>
                  {new Date().toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>
              A confirmation email will be sent to your registered email address.
            </p>
            <button
              type="button"
              onClick={() => navigate('/ehd')}
              style={{
                height: 44, padding: '0 32px', borderRadius: 50, border: 'none',
                background: '#e8192c', color: 'white', fontSize: 14, fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </MainContent>
        <Footer />
      </PageWrapper>
    )
  }

  // OTP entry
  return (
    <PageWrapper>
      <Masthead />

      <MainContent>
        <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 24 }}>

          <OtpCard>
            {/* Header */}
            <div className="d-flex flex-column align-items-center gap-3 text-center">
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#fff0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <rect x="3" y="8" width="22" height="16" rx="2.5" stroke="#FF0008" strokeWidth="1.5" />
                  <path d="M9 8V6a5 5 0 0110 0v2" stroke="#FF0008" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="14" cy="16" r="2.5" fill="#FF0008" />
                  <path d="M14 18.5v2" stroke="#FF0008" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <h1 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a1a', letterSpacing: '0.3px', marginBottom: 4 }}>
                  Verify Your Identity
                </h1>
                <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6, marginBottom: 4 }}>
                  We've sent a 6-digit verification code to your registered mobile number
                </p>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', margin: 0 }}>
                  {maskedMobile}
                </p>
              </div>
            </div>

            {/* OTP boxes */}
            <div className="d-flex flex-column align-items-center gap-3">
              <OtpBoxes
                value={digits}
                onChange={v => { setDigits(v); setError('') }}
                disabled={loading}
                hasError={!!error}
              />
              {error && (
                <div className="d-flex align-items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke="#e8192c" strokeWidth="1.3" />
                    <path d="M8 4.5v4" stroke="#e8192c" strokeWidth="1.3" strokeLinecap="round" />
                    <circle cx="8" cy="11" r="0.8" fill="#e8192c" />
                  </svg>
                  <p style={{ fontSize: 12, color: '#e8192c', margin: 0 }}>{error}</p>
                </div>
              )}
            </div>

            {/* Verify button */}
            <VerifyBtn
              type="button"
              onClick={handleVerify}
              disabled={!otpComplete || loading}
              $active={otpComplete && !loading}
            >
              {loading ? (
                <>
                  <SpinnerIcon />
                  Verifying…
                </>
              ) : (
                'Verify & Submit'
              )}
            </VerifyBtn>

            {/* Resend */}
            <div className="d-flex align-items-center justify-content-center gap-1" style={{ fontSize: 13, color: '#6b7280' }}>
              Didn't receive the code?
              {canResend ? (
                <ResendBtn type="button" onClick={handleResend} disabled={resending}>
                  {resending ? 'Sending…' : 'Resend OTP'}
                </ResendBtn>
              ) : (
                <span style={{ marginLeft: 4 }}>
                  Resend in <span style={{ fontWeight: 600, color: '#1a1a1a' }}>{seconds}s</span>
                </span>
              )}
            </div>
          </OtpCard>

          {/* Security note */}
          <SecurityNote>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
              <path d="M8 2L2 4.5v5C2 13 5 15.5 8 16.5 11 15.5 14 13 14 9.5v-5L8 2z" stroke="#8A8988" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M5.5 8l2 2 3-3.5" stroke="#8A8988" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.6, margin: 0 }}>
              This verification code is valid for <strong>10 minutes</strong>. Never share this code with anyone,
              including Singlife staff.
            </p>
          </SecurityNote>

          {/* Wrong number */}
          <p style={{ fontSize: 12, color: '#6b7280', textAlign: 'center', lineHeight: 1.6 }}>
            Registered mobile number incorrect?{' '}
            <button
              type="button"
              onClick={() => navigate('/ehd')}
              style={{ background: 'none', border: 'none', padding: 0, color: '#e8192c', textDecoration: 'underline', cursor: 'pointer', fontSize: 12 }}
            >
              Contact Singlife
            </button>{' '}
            to update your details.
          </p>

        </div>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
