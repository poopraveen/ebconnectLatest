/**
 * EHD OTP Page — /ehd/otp
 * Redesigned to match Figma design.
 * - "Verify your code" title above card
 * - Masked email display
 * - 6 OTP boxes with "Enter Code" label
 * - "Resend code (Xs)" red link
 * - "Submit" full-width red button
 * - Singlife watermark in background
 */

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Masthead from '../components/Masthead'
import Footer from '../components/Footer'

// ─── Styled Components ────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  min-height: 100vh;
  background: #f2f2f2;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
`

const WatermarkWrapper = styled.div`
  position: fixed;
  bottom: -40px;
  right: -40px;
  opacity: 0.07;
  pointer-events: none;
  z-index: 0;
`

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 90px 16px 60px;
  position: relative;
  z-index: 1;
`

const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
  margin: 0 0 20px 0;
`

const OtpCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 24px;
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-sizing: border-box;
`

const SentToText = styled.p`
  font-size: 13px;
  color: #4b5563;
  line-height: 1.6;
  margin: 0;
`

const EnterCodeLabel = styled.p`
  font-size: 13px;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 10px 0;
`

const OtpBox = styled.input<{ $hasError?: boolean }>`
  width: 42px;
  height: 48px;
  text-align: center;
  font-size: 18px;
  font-weight: 700;
  border-radius: 8px;
  border: 1.5px solid ${p => p.$hasError ? '#e8192c' : '#d1d5db'};
  background: white;
  color: #1a1a1a;
  outline: none;
  transition: border-color 0.15s;
  box-sizing: border-box;
  &:focus {
    border-color: #e8192c;
  }
  &:disabled {
    opacity: 0.5;
  }
`

const ResendLink = styled.button<{ $active?: boolean }>`
  background: none;
  border: none;
  padding: 0;
  color: #e8192c;
  font-size: 13px;
  font-weight: 500;
  cursor: ${p => p.$active ? 'pointer' : 'default'};
  opacity: ${p => p.$active ? 1 : 0.7};
  text-decoration: none;
  transition: color 0.15s;
  &:hover {
    color: ${p => p.$active ? '#c8001c' : '#e8192c'};
  }
`

const SubmitBtn = styled.button<{ $hasError?: boolean }>`
  width: 100%;
  height: 44px;
  border-radius: 50px;
  border: none;
  background: ${p => p.$hasError ? '#f5a0a5' : '#e8192c'};
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.15s;
  &:hover {
    background: ${p => p.$hasError ? '#f5a0a5' : '#c8001c'};
  }
  &:disabled {
    cursor: not-allowed;
  }
`

const ErrorText = styled.p`
  font-size: 12px;
  color: #e8192c;
  margin: 0;
`

const ErrorBanner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: #ffe4e6;
  border-radius: 8px;
  padding: 12px 14px;
  width: 100%;
  box-sizing: border-box;
`

const ErrorBannerText = styled.p`
  font-size: 13px;
  color: #b91c1c;
  line-height: 1.5;
  margin: 0;
`

// ─── Helpers ──────────────────────────────────────────────────────────────────

function maskEmail(email: string): string {
  if (!email) return '{***@***.com}'
  const [user, domain] = email.split('@')
  if (!domain) return `{${email}}`
  const visible = user.slice(-4)
  const stars = '*'.repeat(Math.max(6, user.length - 4))
  return `{${stars}${visible}@${domain}}`
}

// ─── OTP Boxes ────────────────────────────────────────────────────────────────

interface OtpBoxesProps {
  value: string[]
  onChange: (val: string[]) => void
  disabled?: boolean
  hasError?: boolean
}

function OtpBoxes({ value, onChange, disabled, hasError }: OtpBoxesProps) {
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
    <div style={{ display: 'flex', gap: 8 }} onPaste={handlePaste}>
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

// ─── Countdown Timer ──────────────────────────────────────────────────────────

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

// ─── Singlife Watermark ───────────────────────────────────────────────────────

function SinglifeWatermark() {
  return (
    <WatermarkWrapper>
      <svg width="320" height="320" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke="#e8192c" strokeWidth="1.5" fill="none" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180
          const x1 = 20 + 12 * Math.cos(angle)
          const y1 = 20 + 12 * Math.sin(angle)
          const x2 = 20 + 18 * Math.cos(angle)
          const y2 = 20 + 18 * Math.sin(angle)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e8192c" strokeWidth="1.5" strokeLinecap="round" />
        })}
        <circle cx="20" cy="20" r="7" fill="#e8192c" />
      </svg>
    </WatermarkWrapper>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EhdOtpPage() {
  const navigate = useNavigate()
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resending, setResending] = useState(false)
  const { seconds, canResend, reset } = useResendTimer(60)

  // Get masked email from auth response
  const authRaw = sessionStorage.getItem('ehd_auth_response')
  const authData = authRaw ? JSON.parse(authRaw) : null
  const email = authData?.caseDetail?.employeeEmail ?? ''
  const maskedEmail = maskEmail(email)

  const otpComplete = digits.join('').length === 6

  async function handleSubmit() {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await new Promise(r => setTimeout(r, 800))
      navigate('/ehd/userInfo')
    } catch {
      setError('Your One-Time Password (OTP) has expired. Please request for another code.')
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
    } finally {
      setResending(false)
    }
  }

  return (
    <PageWrapper>
      <Masthead />
      <SinglifeWatermark />

      <MainContent>
        <PageTitle>Verify your code</PageTitle>

        <OtpCard>
          {/* Error banner */}
          {error && (
            <ErrorBanner>
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="10" cy="10" r="9" fill="#e8192c" />
                <path d="M10 5.5v5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                <circle cx="10" cy="13.5" r="1" fill="white" />
              </svg>
              <ErrorBannerText>{error}</ErrorBannerText>
            </ErrorBanner>
          )}

          {/* Sent-to message */}
          <SentToText>
            Enter the code sent to{' '}
            <strong>{maskedEmail}</strong>
          </SentToText>

          {/* OTP inputs */}
          <div>
            <EnterCodeLabel>Enter Code</EnterCodeLabel>
            <OtpBoxes
              value={digits}
              onChange={v => { setDigits(v); setError('') }}
              disabled={loading}
              hasError={!!error}
            />
            {error && <ErrorText style={{ marginTop: 8 }}>{error}</ErrorText>}
          </div>

          {/* Resend link */}
          {canResend ? (
            <ResendLink type="button" $active onClick={handleResend} disabled={resending}>
              {resending ? 'Sending…' : 'Resend code'}
            </ResendLink>
          ) : (
            <ResendLink type="button" $active={false} disabled>
              Resend code ({seconds}s)
            </ResendLink>
          )}

          {/* Submit button */}
          <SubmitBtn
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            $hasError={!!error}
          >
            {loading ? <><SpinnerIcon /> Verifying…</> : 'Submit'}
          </SubmitBtn>
        </OtpCard>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
