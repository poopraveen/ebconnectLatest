/**
 * EHD Welcome Page — Electronic Health Declaration
 * Redesigned to match Figma design (node 3423-23112).
 * - Red masthead with white Singlife logo
 * - Light gray centered page layout
 * - Centered white card with form fields
 * - DOB field with react-datepicker and calendar icon
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import styled from 'styled-components'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import Footer from '../components/Footer'
import { useAuthenticate } from '../api/ehdApi'
import { format } from 'date-fns'

// ─── Styled Components ────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  min-height: 100vh;
  background: #f4f4f4;
  display: flex;
  flex-direction: column;
`

const MastheadBar = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: #e8192c;
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 24px;
`

const LogoText = styled.span`
  color: white;
  font-weight: 700;
  font-size: 20px;
  margin-left: 10px;
  letter-spacing: 0.5px;
`

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 24px 80px;
`

const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
  margin: 0 0 10px 0;
`

const PageSubtitle = styled.p`
  font-size: 14px;
  color: #6b7280;
  text-align: center;
  margin: 0 0 28px 0;
  line-height: 1.5;
`

const FormCard = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  display: flex;
  width: 350px;
  min-height: 308px;
  padding: 24px;
  flex-direction: column;
  align-items: flex-start;
  gap: 40px;
  box-sizing: border-box;
`

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  align-self: stretch;
  width: 100%;
`

const FieldLabel = styled.label`
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  display: block;
`

const UnderlineInput = styled.input<{ $hasError?: boolean }>`
  width: 100%;
  align-self: stretch;
  background: transparent;
  border: none;
  border-bottom: 1.5px solid ${p => p.$hasError ? '#e8192c' : '#d1d5db'};
  padding: 8px 0;
  font-size: 14px;
  color: #1a1a1a;
  outline: none;
  transition: border-color 0.15s;
  box-sizing: border-box;
  &:focus {
    border-bottom-color: #e8192c;
  }
  &::placeholder {
    color: #9ca3af;
    font-size: 13px;
  }
`

const DobWrapper = styled.div<{ $hasError?: boolean }>`
  align-self: stretch;
  width: 100%;
  position: relative;
  border-bottom: 1.5px solid ${p => p.$hasError ? '#e8192c' : '#d1d5db'};
  transition: border-color 0.15s;
  &:focus-within {
    border-bottom-color: #e8192c;
  }

  .react-datepicker-wrapper {
    width: 100%;
  }
  .react-datepicker__input-container {
    width: 100%;
  }
  .react-datepicker__input-container input {
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    padding: 8px 32px 8px 0;
    font-size: 14px;
    color: #1a1a1a;
    box-sizing: border-box;
    cursor: pointer;
    &::placeholder {
      color: #9ca3af;
      font-size: 13px;
    }
  }
`

const CalendarIcon = styled.span`
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
  display: flex;
  align-items: center;
  pointer-events: none;
`

const ErrorMsg = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #e8192c;
  font-size: 13px;
  line-height: 1.4;
  width: 100%;
`

const ProceedBtn = styled.button`
  width: 100%;
  height: 46px;
  border-radius: 50px;
  border: none;
  background: #e8192c;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.15s;
  align-self: stretch;
  &:hover {
    background: #c8001c;
  }
  &:disabled {
    cursor: not-allowed;
    background: #e8192c;
  }
`

// ─── Masthead ─────────────────────────────────────────────────────────────────

function EhdMasthead() {
  return (
    <MastheadBar>
      <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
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

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EhdWelcomePage() {
  const navigate = useNavigate()
  const authenticate = useAuthenticate()
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const formik = useFormik({
    initialValues: { caseId: '', dob: '' },
    onSubmit: async (values) => {
      // Client-side validation
      if (!values.caseId.trim()) {
        formik.setStatus('Please enter your Case Number.')
        return
      }
      if (!values.dob) {
        formik.setStatus('Please select your Date of Birth.')
        return
      }

      try {
        const data = await authenticate.mutateAsync({
          tokenId: '',
          caseId: values.caseId.trim().toUpperCase(),
          dob: values.dob,
        })

        if (data.respCode === '00') {
          sessionStorage.setItem('ehd_case_ref', values.caseId.trim().toUpperCase())
          sessionStorage.setItem('ehd_auth_response', JSON.stringify(data))
          navigate('/ehd/otp')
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

  function handleDateChange(date: Date | null) {
    setSelectedDate(date)
    if (date) {
      // Format as yyyy-MM-dd for API
      formik.setFieldValue('dob', format(date, 'yyyy-MM-dd'))
    } else {
      formik.setFieldValue('dob', '')
    }
    formik.setStatus(undefined)
  }

  return (
    <PageWrapper>
      <EhdMasthead />

      <MainContent>
        <PageTitle>Electronic Health Declaration</PageTitle>
        <PageSubtitle>
          To continue, please enter your case number and date of birth for verification.
        </PageSubtitle>

        <FormCard>
          <form
            onSubmit={formik.handleSubmit}
            noValidate
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '40px',
              width: '100%',
              alignSelf: 'stretch',
            }}
          >

            {/* Case Number */}
            <FieldGroup>
              <FieldLabel htmlFor="caseId">Case Number</FieldLabel>
              <UnderlineInput
                id="caseId"
                type="text"
                name="caseId"
                placeholder="Enter your case number"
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
            </FieldGroup>

            {/* Date of Birth */}
            <FieldGroup>
              <FieldLabel htmlFor="dob-picker">Insured Person Date of Birth</FieldLabel>
              <DobWrapper $hasError={!!formik.status}>
                <DatePicker
                  id="dob-picker"
                  selected={selectedDate}
                  onChange={handleDateChange}
                  dateFormat="dd MMM yyyy"
                  placeholderText="DD MMM YYYY"
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  maxDate={new Date()}
                  autoComplete="off"
                />
                <CalendarIcon>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="4" width="18" height="17" rx="2" stroke="#9ca3af" strokeWidth="1.5" />
                    <path d="M16 2v4M8 2v4M3 9h18" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </CalendarIcon>
              </DobWrapper>
            </FieldGroup>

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

            <ProceedBtn
              type="submit"
              disabled={authenticate.isPending}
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

          </form>
        </FormCard>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
