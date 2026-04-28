/**
 * EHD User Info Page — /ehd/userInfo
 * Redesigned to match Figma design.
 * - Red masthead with title + close button
 * - Centered title + estimated time
 * - White card: company, policy number, insured employee, important note
 * - Checkbox verify + Proceed button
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

// ─── Masthead ─────────────────────────────────────────────────────────────────

const MastheadBar = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: #e8192c;
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 12px;
`

const LogoText = styled.span`
  color: white;
  font-weight: 700;
  font-size: 18px;
  margin-left: 8px;
`

const MastheadDivider = styled.span`
  color: rgba(255,255,255,0.6);
  font-size: 18px;
  font-weight: 300;
  margin: 0 4px;
`

const MastheadTitle = styled.span`
  color: white;
  font-size: 14px;
  font-weight: 500;
  flex: 1;
`

const CloseBtn = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  opacity: 0.85;
  &:hover { opacity: 1; }
`

// ─── Main Layout ──────────────────────────────────────────────────────────────

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 90px 16px 80px;
  position: relative;
  z-index: 1;
`

const PageTitle = styled.h1`
  font-size: 26px;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
  margin: 0 0 14px 0;
  max-width: 580px;
  line-height: 1.3;
`

const EstimatedRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #4b5563;
  margin-bottom: 28px;
`

const EstimatedTime = styled.span`
  color: #059669;
  font-weight: 600;
`

// ─── Card ─────────────────────────────────────────────────────────────────────

const InfoCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.08);
  width: 100%;
  max-width: 540px;
  overflow: hidden;
  margin-bottom: 20px;
`

const CardCompanyRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
`

const CompanyName = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
`

const CardRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid #f0f0f0;
`

const CardLabel = styled.span`
  font-size: 13px;
  color: #4b5563;
`

const CardValue = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
`

const ImportantNoteSection = styled.div`
  padding: 16px 20px;
  background: white;
`

const ImportantNoteTitle = styled.p`
  font-size: 13px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
`

const ImportantNoteList = styled.ul`
  margin: 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`

const ImportantNoteItem = styled.li`
  font-size: 12px;
  color: #4b5563;
  line-height: 1.6;
`

// ─── Checkbox & Button ────────────────────────────────────────────────────────

const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
  font-size: 13px;
  color: #1a1a1a;
  margin-bottom: 20px;
  max-width: 540px;
  width: 100%;
`

const CustomCheckbox = styled.div<{ $checked?: boolean }>`
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1.5px solid ${p => p.$checked ? '#e8192c' : '#9ca3af'};
  background: ${p => p.$checked ? '#e8192c' : 'white'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s;
`

const ProceedBtn = styled.button<{ $active?: boolean }>`
  height: 44px;
  padding: 0 48px;
  border-radius: 50px;
  border: none;
  background: ${p => p.$active ? '#e8192c' : '#f5a0a5'};
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: ${p => p.$active ? 'pointer' : 'default'};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background 0.15s;
  &:hover {
    background: ${p => p.$active ? '#c8001c' : '#f5a0a5'};
  }
`

// ─── Watermark ────────────────────────────────────────────────────────────────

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

export default function EhdUserInfoPage() {
  const navigate = useNavigate()
  const [authData, setAuthData] = useState<AuthResponse | null>(null)
  const [verified, setVerified] = useState(false)
  const categoryData = useCategoryData()

  useEffect(() => {
    const raw = sessionStorage.getItem('ehd_auth_response')
    if (!raw) { navigate('/ehd'); return }
    setAuthData(JSON.parse(raw))

    categoryData.mutate(undefined, {
      onSuccess: (data) => {
        sessionStorage.setItem('ehd_category_data', JSON.stringify(data))
      },
      onError: (err) => console.error('[categoryData] error', err),
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleProceed() {
    if (!verified) return
    navigate('/ehd/questions')
  }

  if (!authData) return null

  const detail = authData.caseDetail
  const isLoading = categoryData.isPending

  return (
    <PageWrapper>
      {/* Masthead */}
      <MastheadBar>
        {/* Logo */}
        <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="18" stroke="white" strokeWidth="1.5" fill="none" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180
            const x1 = 20 + 12 * Math.cos(angle)
            const y1 = 20 + 12 * Math.sin(angle)
            const x2 = 20 + 18 * Math.cos(angle)
            const y2 = 20 + 18 * Math.sin(angle)
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          })}
          <circle cx="20" cy="20" r="7" fill="white" />
        </svg>
        <LogoText>Singlife</LogoText>
        <MastheadDivider>|</MastheadDivider>
        <MastheadTitle>Electronic Health Declaration</MastheadTitle>
        <CloseBtn type="button" onClick={() => navigate('/ehd')} aria-label="Close">
          ×
        </CloseBtn>
      </MastheadBar>

      <SinglifeWatermark />

      <MainContent>
        {/* Title */}
        <PageTitle>
          Thank you for choosing to make an Electronic Health Declaration
        </PageTitle>

        {/* Estimated time */}
        <EstimatedRow>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#e8192c" strokeWidth="1.6" />
            <path d="M12 7v5l3 3" stroke="#e8192c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Estimated time to complete:</span>
          <EstimatedTime>Approx. 10-20 mins</EstimatedTime>
        </EstimatedRow>

        {/* Info card */}
        <InfoCard>
          {/* Company row */}
          <CardCompanyRow>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="7" width="20" height="15" rx="1.5" stroke="#e8192c" strokeWidth="1.5" />
              <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" stroke="#e8192c" strokeWidth="1.5" />
              <path d="M8 12h8M8 16h5" stroke="#e8192c" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <CompanyName>{`{${detail.companyName}}`}</CompanyName>
          </CardCompanyRow>

          {/* Policy Number */}
          <CardRow>
            <CardLabel>Policy Number</CardLabel>
            <CardValue>{`{${detail.policyNumber}}`}</CardValue>
          </CardRow>

          {/* Insured Employee */}
          <CardRow>
            <CardLabel>Insured Employee</CardLabel>
            <CardValue>{`{${detail.employeeIc}}`}</CardValue>
          </CardRow>

          {/* Important Note */}
          <ImportantNoteSection>
            <ImportantNoteTitle>Important Note:</ImportantNoteTitle>
            <ImportantNoteList>
              <ImportantNoteItem>
                Please be prepared to complete the form in one sitting.
              </ImportantNoteItem>
              <ImportantNoteItem>
                Pursuant to section 23(5) of the insurance act 1966, you are to disclose in this form,
                fully and faithfully, all the facts which you know or ought to know, otherwise, nothing
                may be payable under the Policy.
              </ImportantNoteItem>
            </ImportantNoteList>
          </ImportantNoteSection>
        </InfoCard>

        {/* Checkbox */}
        <CheckboxRow onClick={() => setVerified(v => !v)}>
          <CustomCheckbox $checked={verified}>
            {verified && (
              <svg width="10" height="8" viewBox="0 0 11 8" fill="none">
                <path d="M1 4l3 3 6-6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </CustomCheckbox>
          I/We verify that the above information is correct
        </CheckboxRow>

        {/* Proceed button */}
        <ProceedBtn
          type="button"
          onClick={handleProceed}
          disabled={isLoading}
          $active={verified && !isLoading}
        >
          {isLoading ? 'Loading…' : 'Proceed'}
        </ProceedBtn>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
