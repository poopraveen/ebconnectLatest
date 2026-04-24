/**
 * EHD User Info Page — /ehd/userInfo
 * Bootstrap + styled-components port.
 * Uses useCategoryData() mutation on mount.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Footer from '../components/Footer'
import { useCategoryData } from '../api/ehdApi'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CaseDetail {
  policyNumber: string
  companyName: string
  employeeIc: string
  employeeFirstName: string | null
  employeeLastName: string
  employeeDob: string
  insuredIc: string
  insuredFirstName: string | null
  insuredLastName: string
  insuredDob: string
  relationship: string
  employeeEmail: string
  caseData: {
    case: Record<string, string>
    life: Record<string, string>
  }
}

interface AuthResponse {
  respCode: string
  caseDetail: CaseDetail
}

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

const PolicyInfoBar = styled.div`
  background: #e8eff8;
  padding: 24px;
`

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.21px;
  margin-bottom: 12px;
`

const RedAccent = styled.div`
  width: 40px;
  height: 2px;
  background: #e8192c;
  border-radius: 2px;
  margin-bottom: 16px;
`

const PolicyLabel = styled.span`
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
`

const PolicyValue = styled.span`
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
  display: block;
`

const WhiteSection = styled.div`
  background: white;
  padding: 40px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`

const ThankYouTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.3px;
  margin-bottom: 12px;
`

const BodyText = styled.p`
  font-size: 14px;
  color: #1a1a1a;
  line-height: 1.7;
`

const InsuredTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 0.24px;
  margin-bottom: 8px;
`

const PersonCardBlue = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  background: #1a61bd;
  color: white;
  border-radius: 12px;
  padding: 20px 24px;
  min-width: 260px;
  flex: 1;
`

const PersonCardWhite = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px 24px;
  min-width: 260px;
  flex: 1;
`

const PersonAvatar = styled.div<{ $active?: boolean }>`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${p => p.$active ? 'rgba(255,255,255,0.2)' : '#f4f6f9'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const PersonRole = styled.span<{ $active?: boolean }>`
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: ${p => p.$active ? 0.8 : 1};
  color: ${p => p.$active ? 'inherit' : '#6b7280'};
  display: block;
`

const PersonName = styled.span`
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.5px;
  display: block;
  margin-top: 2px;
`

const CheckboxRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 14px;
  color: #1a1a1a;
`

const CustomCheckbox = styled.div<{ $checked?: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 2px solid ${p => p.$checked ? '#e8192c' : '#9ca3af'};
  background: ${p => p.$checked ? '#e8192c' : 'white'};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
`

const ImportantBanner = styled.div`
  background: #1a1a2e;
  padding: 32px 24px;
`

const ProceedSection = styled.div`
  background: white;
  padding: 32px 24px;
  display: flex;
  justify-content: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`

const ProceedBtn = styled.button<{ $loading?: boolean }>`
  height: 48px;
  padding: 0 64px;
  border-radius: 50px;
  border: none;
  background: ${p => p.$loading ? '#f5a0a5' : '#e8192c'};
  color: white;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.22px;
  cursor: ${p => p.$loading ? 'not-allowed' : 'pointer'};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background 0.15s;
  &:hover {
    background: ${p => p.$loading ? '#f5a0a5' : '#c8001c'};
  }
`

// ─── Masthead (white) ─────────────────────────────────────────────────────────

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

// ─── Confirmation Modal ───────────────────────────────────────────────────────

function ConfirmModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
      }}
      role="dialog" aria-modal="true"
    >
      <div className="bg-white rounded-4 shadow p-4 mx-3" style={{ maxWidth: 480, width: '100%' }}>
        <div className="text-center">
          <div className="d-flex justify-content-center mb-3">
            <div style={{
              width: 56, height: 56, borderRadius: '50%',
              background: '#fff0f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="12" stroke="#FF0008" strokeWidth="1.5" />
                <path d="M14 8v7" stroke="#FF0008" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="14" cy="19" r="1.2" fill="#FF0008" />
              </svg>
            </div>
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a', letterSpacing: '0.24px' }}>
            Verification Required
          </h3>
          <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6 }}>
            To proceed further, you must verify your information.
            Please inform your Human Resource representative if your personal information is incorrect.
          </p>
          <div className="border-top pt-3 mt-3">
            <button
              type="button"
              onClick={onClose}
              style={{
                width: '100%', height: 44, borderRadius: 50, border: 'none',
                background: '#e8192c', color: 'white', fontSize: 14, fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EhdUserInfoPage() {
  const navigate = useNavigate()
  const [authData, setAuthData] = useState<AuthResponse | null>(null)
  const [verified, setVerified] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const categoryData = useCategoryData()

  const caseRef = sessionStorage.getItem('ehd_case_ref') ?? ''

  useEffect(() => {
    const raw = sessionStorage.getItem('ehd_auth_response')
    if (!raw) { navigate('/ehd'); return }
    setAuthData(JSON.parse(raw))

    // Fire categoryData on mount
    categoryData.mutate(undefined, {
      onSuccess: (data) => {
        console.log('[categoryData] received', data)
        sessionStorage.setItem('ehd_category_data', JSON.stringify(data))
      },
      onError: (err) => console.error('[categoryData] error', err),
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleProceed() {
    if (!verified) { setShowModal(true); return }
    navigate('/ehd/questions')
  }

  if (!authData) return null

  const detail = authData.caseDetail
  const isSelf = detail.relationship === 'SELF'

  function displayName(first: string | null, last: string) {
    return first ? `${first} ${last}` : last
  }

  const isLoading = categoryData.isPending

  return (
    <PageWrapper>
      <EhdMasthead />

      <HeroBanner>
        <svg style={{ position: 'absolute', right: 0, top: 0, opacity: 0.1 }} width="400" height="220" viewBox="0 0 400 220" fill="none" aria-hidden="true">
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

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>

        {/* Policy Info Bar */}
        <PolicyInfoBar>
          <div style={{ maxWidth: 900 }}>
            <SectionTitle>Policy info</SectionTitle>
            <RedAccent />
            <div className="d-flex flex-wrap gap-4">
              <div>
                <PolicyLabel>Policy Number</PolicyLabel>
                <PolicyValue>{detail.policyNumber}</PolicyValue>
              </div>
              <div>
                <PolicyLabel>Company Name</PolicyLabel>
                <PolicyValue>{detail.companyName}</PolicyValue>
              </div>
              {caseRef && (
                <div>
                  <PolicyLabel>Case Reference</PolicyLabel>
                  <PolicyValue style={{ letterSpacing: '2px' }}>{caseRef}</PolicyValue>
                </div>
              )}
            </div>
          </div>
        </PolicyInfoBar>

        {/* Main Content */}
        <WhiteSection>
          <div style={{ maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 32 }}>

            {/* Thank you heading */}
            <div>
              <ThankYouTitle>
                Thank you for choosing to make an Electronic Health Declaration
              </ThankYouTitle>
              <BodyText>
                This electronic health declaration form may take <strong>10 to 20 mins</strong> to complete.
                <br />
                <strong>Please be prepared to complete the form in <u>one sitting</u>.</strong>
              </BodyText>
            </div>

            {/* Insured Person section */}
            <div>
              <InsuredTitle>Insured Person</InsuredTitle>
              <RedAccent />
              <div className="d-flex flex-wrap gap-3">
                {/* Employee card — always active/blue */}
                <PersonCardBlue>
                  <PersonAvatar $active>
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <circle cx="14" cy="10" r="5" stroke="white" strokeWidth="1.5" />
                      <path d="M4 24c0-5.523 4.477-10 10-10s10 4.477 10 10" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </PersonAvatar>
                  <div style={{ flex: 1 }}>
                    <PersonRole $active>Employee</PersonRole>
                    <PersonName>{displayName(detail.employeeFirstName, detail.employeeLastName)}</PersonName>
                  </div>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <circle cx="14" cy="14" r="13" stroke="white" strokeWidth="1.5" />
                    <path d="M8 14l4.5 4.5L20 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </PersonCardBlue>

                {/* Dependent card — shown when not SELF */}
                {!isSelf && (
                  <PersonCardWhite>
                    <PersonAvatar>
                      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <circle cx="14" cy="10" r="5" stroke="#434343" strokeWidth="1.5" />
                        <path d="M4 24c0-5.523 4.477-10 10-10s10 4.477 10 10" stroke="#434343" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </PersonAvatar>
                    <div style={{ flex: 1 }}>
                      <PersonRole style={{ color: '#6b7280' }}>
                        {detail.relationship.charAt(0) + detail.relationship.slice(1).toLowerCase()}
                      </PersonRole>
                      <PersonName style={{ color: '#1a1a1a' }}>
                        {displayName(detail.insuredFirstName, detail.insuredLastName)}
                      </PersonName>
                    </div>
                  </PersonCardWhite>
                )}
              </div>
            </div>

            {/* Verification checkbox */}
            <CheckboxRow>
              <span>I/We verify that the above information is</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
                <CustomCheckbox $checked={verified} onClick={() => setVerified(v => !v)}>
                  {verified && (
                    <svg width="11" height="8" viewBox="0 0 11 8" fill="none">
                      <path d="M1 4l3 3 6-6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </CustomCheckbox>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>Correct</span>
              </label>
            </CheckboxRow>

          </div>
        </WhiteSection>

        {/* Important Note Banner */}
        <ImportantBanner>
          <div style={{ maxWidth: 900, display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div style={{
              flexShrink: 0, width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginTop: 2,
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L1 16h16L9 2z" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M9 7v4" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="9" cy="13" r="0.8" fill="white" />
              </svg>
            </div>
            <div>
              <h4 style={{ color: 'white', fontWeight: 600, fontSize: 15, textDecoration: 'underline', marginBottom: 4 }}>
                IMPORTANT NOTE:
              </h4>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                Pursuant to section 23(5) of the insurance act 1966, you are to disclose in this form,
                fully and faithfully, all the facts which you know or ought to know, otherwise, nothing
                may be payable under the Policy.
              </p>
            </div>
          </div>
        </ImportantBanner>

        {/* Proceed Button */}
        <ProceedSection>
          <ProceedBtn
            type="button"
            onClick={handleProceed}
            disabled={isLoading}
            $loading={isLoading}
          >
            {isLoading ? (
              <>
                <svg style={{ animation: 'spin 1s linear infinite', height: 16, width: 16 }} viewBox="0 0 24 24" fill="none">
                  <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
                  <circle opacity={0.25} cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                  <path opacity={0.75} fill="white" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Loading…
              </>
            ) : (
              'Proceed'
            )}
          </ProceedBtn>
        </ProceedSection>

      </main>

      <Footer />
      {showModal && <ConfirmModal onClose={() => setShowModal(false)} />}
    </PageWrapper>
  )
}
