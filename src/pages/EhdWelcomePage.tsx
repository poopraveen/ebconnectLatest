/**
 * EHD Welcome Page — Electronic Health Declaration
 * Bootstrap + styled-components port from Tailwind original.
 * Uses useAuthenticate() mutation hook from ehdApi.ts.
 * Uses formik for form state.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import styled from 'styled-components'
import Footer from '../components/Footer'
import { useAuthenticate } from '../api/ehdApi'

// ─── Styled Components ────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  min-height: 100vh;
  background: #f4f6f9;
  display: flex;
  flex-direction: column;
`

const MastheadBar = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  height: 70px;
  display: flex;
  align-items: center;
  padding: 0 24px;
`

const LogoText = styled.span`
  color: #e8192c;
  font-weight: 700;
  font-size: 20px;
  margin-left: 10px;
  letter-spacing: 0.5px;
`

const HeroBanner = styled.div`
  position: relative;
  width: 100%;
  height: 180px;
  overflow: hidden;
  margin-top: 70px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%);
  display: flex;
  align-items: center;
  padding: 0 24px;
`

const HeroTitle = styled.h1`
  color: white;
  font-weight: 600;
  font-size: 28px;
  letter-spacing: 0.4px;
  position: relative;
  z-index: 10;
  margin: 0;
`

const MainContent = styled.main`
  flex: 1;
  padding-bottom: 60px;
`

const WelcomeSection = styled.div`
  background: #f4f6f9;
  padding: 32px 24px;
`

const WelcomeTitle = styled.h2`
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.33px;
  margin-bottom: 8px;
`

const RedUnderline = styled.div`
  width: 48px;
  height: 3px;
  background: #e8192c;
  border-radius: 3px;
  margin-top: 8px;
`

const WhiteCard = styled.div`
  background: white;
  padding: 40px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`

const CardTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.3px;
  margin-bottom: 8px;
`

const CardDesc = styled.p`
  font-size: 14px;
  color: #1a1a1a;
  line-height: 1.6;
  margin-bottom: 32px;
`

const FieldLabel = styled.label`
  font-size: 14px;
  color: #1a1a1a;
  display: block;
  margin-bottom: 8px;
`

const UnderlineInput = styled.input<{ $hasError?: boolean }>`
  width: 100%;
  background: transparent;
  border: none;
  border-bottom: 2px solid ${p => p.$hasError ? '#e8192c' : '#d0d5dd'};
  padding: 6px 0;
  font-size: 14px;
  color: #1a1a1a;
  outline: none;
  transition: border-color 0.15s;
  &:focus {
    border-bottom-color: #e8192c;
  }
  &::placeholder {
    color: #9ca3af;
  }
`

const ErrorMsg = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 20px;
  color: #e8192c;
  font-size: 13px;
  line-height: 1.4;
`

const ProceedBtn = styled.button<{ $active?: boolean }>`
  height: 44px;
  padding: 0 40px;
  border-radius: 50px;
  border: none;
  background: ${p => p.$active ? '#e8192c' : '#f5a0a5'};
  color: white;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.21px;
  cursor: ${p => p.$active ? 'pointer' : 'not-allowed'};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background 0.15s;
  &:hover {
    background: ${p => p.$active ? '#c8001c' : '#f5a0a5'};
  }
`

const HelpToggle = styled.button`
  background: none;
  border: none;
  padding: 0;
  color: #e8192c;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: color 0.15s;
  &:hover {
    color: #b8001c;
  }
`

const HelpPanel = styled.div`
  margin-top: 12px;
  background: #f4f6f9;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const HelpText = styled.p`
  font-size: 13px;
  color: #1a1a1a;
  line-height: 1.6;
  margin: 0;
`

const SampleCard = styled.div`
  background: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  padding: 16px;
`

// ─── Masthead (white variant) ─────────────────────────────────────────────────

function EhdMasthead() {
  return (
    <MastheadBar>
      <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke="#FF0008" strokeWidth="1.5" fill="none" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180
          const x1 = 20 + 12 * Math.cos(angle)
          const y1 = 20 + 12 * Math.sin(angle)
          const x2 = 20 + 18 * Math.cos(angle)
          const y2 = 20 + 18 * Math.sin(angle)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FF0008" strokeWidth="1.5" strokeLinecap="round" />
        })}
        <circle cx="20" cy="20" r="7" fill="#FF0008" />
      </svg>
      <LogoText>Singlife</LogoText>
    </MastheadBar>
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

// ─── "Can't find Case Number?" help panel ─────────────────────────────────────

function CaseNumberHelp() {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <HelpToggle type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        {open ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 9.5l5-5 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 4.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {open ? 'Close' : "Can't find Case Number?"}
      </HelpToggle>

      {open && (
        <HelpPanel>
          <HelpText>
            Your <strong>Case Number</strong> can be found in the email invitation sent to you by your
            insurance agent or Singlife. It typically follows the format:
          </HelpText>
          <SampleCard>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
              Sample email excerpt
            </div>
            <div style={{ borderLeft: '2px solid #e8192c', paddingLeft: 12 }}>
              <div style={{ fontSize: 12, color: '#6b7280' }}>Dear Insured Person,</div>
              <div style={{ fontSize: 12, color: '#1a1a1a', lineHeight: 1.6 }}>
                Please complete your health declaration using the details below:
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>
                Case Number: <span style={{ color: '#e8192c', letterSpacing: '2px' }}>EHD-2025-00123</span>
              </div>
            </div>
          </SampleCard>
          <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
            If you cannot locate your case number, please contact your insurance agent or call
            Singlife at <strong>+65 6827 9988</strong>.
          </div>
        </HelpPanel>
      )}
    </div>
  )
}

// ─── DOB Field ────────────────────────────────────────────────────────────────

interface DobFieldProps {
  value: string
  onChange: (iso: string) => void
  error?: boolean
}

function DobField({ value, onChange, error }: DobFieldProps) {
  const [display, setDisplay] = useState(() => {
    if (!value) return ''
    const [y, m, d] = value.split('-')
    return `${d}/${m}/${y}`
  })

  function handleChange(raw: string) {
    const digits = raw.replace(/\D/g, '')
    let formatted = digits
    if (digits.length > 2) formatted = digits.slice(0, 2) + '/' + digits.slice(2)
    if (digits.length > 4) formatted = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8)
    setDisplay(formatted)

    const parts = formatted.split('/')
    if (parts.length === 3 && parts[0].length === 2 && parts[1].length === 2 && parts[2].length === 4) {
      onChange(`${parts[2]}-${parts[1]}-${parts[0]}`)
    } else {
      onChange('')
    }
  }

  return (
    <UnderlineInput
      type="text"
      id="dob"
      name="dob"
      inputMode="numeric"
      placeholder="dd/mm/yyyy"
      maxLength={10}
      value={display}
      onChange={e => handleChange(e.target.value)}
      $hasError={error}
      autoComplete="off"
      aria-label="Insured Person Date of Birth"
    />
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EhdWelcomePage() {
  const navigate = useNavigate()
  const authenticate = useAuthenticate()

  const formik = useFormik({
    initialValues: { caseId: '', dob: '' },
    onSubmit: async (values) => {
      try {
        const data = await authenticate.mutateAsync({
          tokenId: '',
          caseId: values.caseId.trim().toUpperCase(),
          dob: values.dob,
        })

        if (data.respCode === '00') {
          sessionStorage.setItem('ehd_case_ref', values.caseId.trim().toUpperCase())
          sessionStorage.setItem('ehd_auth_response', JSON.stringify(data))
          navigate('/ehd/userInfo')
        } else {
          formik.setStatus(
            data.errorDetails?.[0]?.message
              ?? data.respDesc
              ?? 'The case number or date of birth you entered does not match our records. Please try again.'
          )
        }
      } catch {
        formik.setStatus('Unable to connect. Please try again later.')
      }
    },
  })

  const isValid = formik.values.caseId.trim().length >= 3 && formik.values.dob.length === 10

  return (
    <PageWrapper>
      <EhdMasthead />

      <HeroBanner>
        <svg
          style={{ position: 'absolute', right: 0, top: 0, opacity: 0.1 }}
          width="400" height="220" viewBox="0 0 400 220" fill="none"
          aria-hidden="true"
        >
          <circle cx="340" cy="110" r="160" stroke="white" strokeWidth="1" fill="none" />
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i * 20 * Math.PI) / 180
            return (
              <line key={i}
                x1={340 + 105 * Math.cos(a)} y1={110 + 105 * Math.sin(a)}
                x2={340 + 160 * Math.cos(a)} y2={110 + 160 * Math.sin(a)}
                stroke="white" strokeWidth="1.2" strokeLinecap="round"
              />
            )
          })}
          <circle cx="340" cy="110" r="55" fill="white" fillOpacity="0.06" />
        </svg>
        <HeroTitle>Electronic Health Declaration</HeroTitle>
      </HeroBanner>

      <MainContent>
        <WelcomeSection>
          <WelcomeTitle>Welcome</WelcomeTitle>
          <RedUnderline />
        </WelcomeSection>

        <WhiteCard>
          <div style={{ maxWidth: 700 }}>
            <CardTitle>Electronic Health Declaration</CardTitle>
            <CardDesc>
              To continue, please enter your case number and date of birth for verification.
            </CardDesc>

            <form onSubmit={formik.handleSubmit} noValidate>
              <div className="row g-4 mb-4">
                {/* Case Number */}
                <div className="col-12 col-sm-6" style={{ maxWidth: 280 }}>
                  <FieldLabel htmlFor="caseId">
                    <strong>Case Number:</strong>
                  </FieldLabel>
                  <UnderlineInput
                    id="caseId"
                    type="text"
                    name="caseId"
                    placeholder="Enter your Case Number"
                    value={formik.values.caseId}
                    onChange={e => {
                      formik.handleChange(e)
                      formik.setStatus(undefined)
                    }}
                    $hasError={!!formik.status}
                    autoComplete="off"
                    autoCapitalize="characters"
                    aria-required="true"
                  />
                </div>

                {/* Date of Birth */}
                <div className="col-12 col-sm-6" style={{ maxWidth: 280 }}>
                  <FieldLabel htmlFor="dob">
                    <strong>Insured Person Date of Birth:</strong>
                  </FieldLabel>
                  <DobField
                    value={formik.values.dob}
                    onChange={v => {
                      formik.setFieldValue('dob', v)
                      formik.setStatus(undefined)
                    }}
                    error={!!formik.status}
                  />
                </div>
              </div>

              {/* Error */}
              {formik.status && (
                <ErrorMsg>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                    <circle cx="8" cy="8" r="7" stroke="#e8192c" strokeWidth="1.4" />
                    <path d="M8 4.5v4" stroke="#e8192c" strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="8" cy="11" r="0.8" fill="#e8192c" />
                  </svg>
                  {formik.status}
                </ErrorMsg>
              )}

              <div className="d-flex align-items-center gap-4 flex-wrap mb-4">
                <ProceedBtn
                  type="submit"
                  disabled={!isValid || authenticate.isPending}
                  $active={isValid && !authenticate.isPending}
                >
                  {authenticate.isPending ? (
                    <>
                      <SpinnerIcon />
                      Please wait…
                    </>
                  ) : (
                    'Proceed'
                  )}
                </ProceedBtn>

                <CaseNumberHelp />
              </div>
            </form>
          </div>
        </WhiteCard>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
