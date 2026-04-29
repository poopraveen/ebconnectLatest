/**
 * EHD Declare / Questions Page — /ehd/questions
 * Redesigned to match Figma design.
 * - Custom masthead with subtitle + close
 * - Step progress bar with 5 segments
 * - Category label + page title
 * - 2-column grid for CASE_DATA, full-width for TRIGGER_YES
 * - Multi-select with delete for reflexive OPTION questions
 * - Per-field "This field is required." error messages
 * - Red card border on validation error
 */

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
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
  opacity: 0.06;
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
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 10px;
`
const LogoText = styled.span`
  color: white;
  font-weight: 700;
  font-size: 16px;
  margin-left: 6px;
`
const MastheadDivider = styled.span`
  color: rgba(255,255,255,0.6);
  font-size: 16px;
  font-weight: 300;
`
const MastheadTitle = styled.span`
  color: white;
  font-size: 13px;
  font-weight: 500;
  flex: 1;
`
const CloseBtn = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
  opacity: 0.85;
  &:hover { opacity: 1; }
`

// ─── Progress Bar ─────────────────────────────────────────────────────────────

const ProgressBar = styled.div`
  position: fixed;
  top: 48px;
  left: 0;
  right: 0;
  z-index: 999;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 10px 16px 9px;
`
const ProgressInner = styled.div`
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
`
const ProgressTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`
const ProgressLabel = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #1f2937;
  font-weight: 600;
`
const StepBadge = styled.span`
  color: #e8192c;
  font-weight: 600;
`
const EmployeeLabel = styled.span`
  font-size: 11px;
  color: #4b5563;
  background: #f3f4f6;
  border-radius: 999px;
  padding: 3px 10px;
`
const SegmentsRow = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`
const Segment = styled.div<{ $active?: boolean; $done?: boolean }>`
  height: ${p => p.$active ? '5px' : '3px'};
  flex: 1;
  border-radius: 3px;
  background: ${p => p.$active ? '#e8192c' : p.$done ? '#e8192c' : '#e5e7eb'};
  opacity: ${p => p.$done && !p.$active ? 0.55 : 1};
  transition: all 0.25s ease;
`

// ─── Content ──────────────────────────────────────────────────────────────────

const MainContent = styled.main`
  flex: 1;
  padding: 120px 20px 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
`
const ContentInner = styled.div`
  width: 100%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`
const CategoryLabel = styled.p`
  font-size: 12px;
  font-weight: 600;
  color: #059669;
  text-align: center;
  margin: 0 0 4px 0;
  text-transform: none;
`
const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  text-align: center;
  margin: 0 0 4px 0;
`
const PageSubtitle = styled.p`
  font-size: 13px;
  color: #6b7280;
  text-align: center;
  margin: 0 0 8px 0;
`

// ─── Question Card ────────────────────────────────────────────────────────────

const QCard = styled.div<{ $error?: boolean }>`
  background: white;
  border-radius: 10px;
  border: 1.5px solid ${p => p.$error ? '#e8192c' : '#e5e7eb'};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`
const QGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 20px;
`
const QFieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`
const QLabel = styled.label`
  font-size: 12px;
  color: #374151;
  font-weight: 400;
`
const QInput = styled.input<{ $error?: boolean }>`
  background: transparent;
  border: none;
  border-bottom: 1.5px solid ${p => p.$error ? '#e8192c' : '#d1d5db'};
  padding: 6px 0;
  font-size: 13px;
  color: #1a1a1a;
  outline: none;
  width: 100%;
  &::placeholder { color: #9ca3af; }
  &:focus { border-bottom-color: #e8192c; }
`
const QSelect = styled.select<{ $error?: boolean }>`
  appearance: none;
  background: transparent;
  border: none;
  border-bottom: 1.5px solid ${p => p.$error ? '#e8192c' : '#d1d5db'};
  padding: 6px 24px 6px 0;
  font-size: 13px;
  color: ${p => p.value ? '#1a1a1a' : '#9ca3af'};
  outline: none;
  width: 100%;
  cursor: pointer;
  &:focus { border-bottom-color: #e8192c; }
`
const SelectWrapper = styled.div`
  position: relative;
  width: 100%;
`
const FieldError = styled.p`
  font-size: 11px;
  color: #e8192c;
  margin: 0;
`
const QNote = styled.p`
  font-size: 12px;
  color: #6b7280;
  margin: 0;
`

// ─── Searchable Select ────────────────────────────────────────────────────────

const SearchDropdown = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 200;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.13);
  border: 1px solid #e5e7eb;
  max-height: 220px;
  overflow-y: auto;
`
const SearchDropdownItem = styled.div`
  padding: 12px 14px;
  font-size: 13px;
  color: #1a1a1a;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
  line-height: 1.4;
  &:last-child { border-bottom: none; }
  &:hover { background: #f9fafb; }
`
const MatchBold = styled.strong`
  font-weight: 700;
  color: #1a1a1a;
`

// ─── Yes / No Buttons ─────────────────────────────────────────────────────────

const YesNoRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`
const YesNoBtn = styled.button<{ $selected?: boolean }>`
  height: 40px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
  background: ${p => p.$selected ? '#1f2937' : '#f9fafb'};
  color: ${p => p.$selected ? 'white' : '#374151'};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  &:hover {
    background: ${p => p.$selected ? '#111827' : '#f3f4f6'};
  }
`

// ─── Multi-select ─────────────────────────────────────────────────────────────

const MultiSelectLabel = styled.p`
  font-size: 12px;
  color: #374151;
  margin: 0 0 6px 0;
`
const MultiSelectBox = styled.div<{ $open?: boolean }>`
  border: 1px solid ${p => p.$open ? '#e8192c' : '#d1d5db'};
  border-radius: 6px;
  padding: 6px 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 38px;
  cursor: text;
  background: white;
  position: relative;
`
const Chip = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  color: #1f2937;
`
const ChipDelete = styled.button`
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #6b7280;
  font-size: 14px;
  line-height: 1;
  display: flex;
  align-items: center;
  &:hover { color: #e8192c; }
`
const MultiSearchInput = styled.input`
  border: none;
  outline: none;
  font-size: 13px;
  color: #1a1a1a;
  background: transparent;
  min-width: 60px;
  flex: 1;
  padding: 2px 0;
  &::placeholder { color: #9ca3af; }
`
const DropdownList = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: white;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
`
const DropdownItem = styled.div<{ $selected?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  font-size: 13px;
  color: #1a1a1a;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
  background: ${p => p.$selected ? '#fff5f5' : 'white'};
  &:last-child { border-bottom: none; }
  &:hover { background: #f9fafb; }
`
const DropdownItemRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

// ─── Sub-question panel ───────────────────────────────────────────────────────

const SubPanel = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
`
const SubPanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
`
const SubPanelBody = styled.div`
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`
const SubFieldLabel = styled.p`
  font-size: 12px;
  color: #374151;
  margin: 0 0 6px 0;
`
const SubTextarea = styled.textarea`
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 13px;
  color: #1a1a1a;
  outline: none;
  resize: none;
  box-sizing: border-box;
  &:focus { border-color: #e8192c; }
  &::placeholder { color: #9ca3af; }
`
const SubSelect = styled.select`
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 13px;
  color: #9ca3af;
  outline: none;
  background: white;
  cursor: pointer;
  &:focus { border-color: #e8192c; }
`

// ─── Summary Styled Components ───────────────────────────────────────────────

const SummaryNoteCard = styled.div`
  background: white;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  padding: 14px 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
`
const SummaryNoteText = styled.p`
  font-size: 12px;
  color: #374151;
  line-height: 1.7;
  margin: 0;
`
const SectionCard = styled.div`
  background: white;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
`
const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
`
const SectionTitle = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
`
const SectionActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`
const EditBtn = styled.button`
  background: none;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #e8192c;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  &:hover { opacity: 0.8; }
`
const CollapseBtn = styled.button`
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  &:hover { color: #6b7280; }
`
const SummaryQARow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 10px 16px;
  border-top: 1px solid #f3f4f6;
  gap: 16px;
`
const SummaryQLabel = styled.span`
  font-size: 13px;
  color: #6b7280;
  flex: 1;
  line-height: 1.5;
`
const SummaryQValue = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
  flex-shrink: 0;
  text-align: right;
  max-width: 55%;
`
const ConditionBlock = styled.div`
  border-top: 1px solid #f3f4f6;
  padding: 10px 16px 10px 24px;
  background: #fafafa;
`
const ConditionName = styled.p`
  font-size: 13px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 6px 0;
`
const ConditionSubRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  font-size: 12px;
  color: #4b5563;
  padding: 3px 0;
`

// ─── Navigation ───────────────────────────────────────────────────────────────

const NavRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
`
const BackBtn = styled.button`
  height: 42px;
  padding: 0 28px;
  border-radius: 50px;
  border: 1.5px solid #e8192c;
  background: white;
  color: #e8192c;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s;
  &:hover { background: #fff5f5; }
`
const NextBtn = styled.button<{ $active?: boolean }>`
  height: 42px;
  padding: 0 32px;
  border-radius: 50px;
  border: none;
  background: ${p => p.$active ? '#e8192c' : '#f5a0a5'};
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: ${p => p.$active ? 'pointer' : 'default'};
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.15s;
  &:hover { background: ${p => p.$active ? '#c8001c' : '#f5a0a5'}; }
`

// ─── Searchable Select Component ─────────────────────────────────────────────

interface SearchableSelectProps {
  options: SelectionOption[]
  value: string
  onChange: (val: string) => void
  placeholder?: string
  hasError?: boolean
}

function SearchableSelect({ options, value, onChange, placeholder, hasError }: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [inputVal, setInputVal] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  // Sync display value when external value changes
  useEffect(() => {
    const match = options.find(o => o.code === value)
    setInputVal(match ? match.description : '')
  }, [value, options])

  const filtered = options.filter(o =>
    o.description.toLowerCase().includes(inputVal.toLowerCase())
  )

  function selectOption(opt: SelectionOption) {
    onChange(opt.code)
    setInputVal(opt.description)
    setOpen(false)
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInputVal(e.target.value)
    setOpen(true)
    if (!e.target.value) onChange('')
  }

  // Highlight the typed portion in each result
  function renderHighlighted(text: string) {
    if (!inputVal) return <span>{text}</span>
    const lc = text.toLowerCase()
    const query = inputVal.toLowerCase()
    const idx = lc.indexOf(query)
    if (idx === -1) return <span>{text}</span>
    return (
      <span>
        <MatchBold>{text.slice(idx, idx + inputVal.length)}</MatchBold>
        {text.slice(idx + inputVal.length)}
      </span>
    )
  }

  return (
    <SelectWrapper ref={containerRef}>
      <QInput
        type="text"
        placeholder={placeholder ?? 'Type here'}
        value={inputVal}
        $error={hasError}
        onChange={handleInputChange}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <SearchDropdown>
          {filtered.map(opt => (
            <SearchDropdownItem
              key={opt.code}
              onMouseDown={() => selectOption(opt)}
            >
              {renderHighlighted(opt.description)}
            </SearchDropdownItem>
          ))}
        </SearchDropdown>
      )}
      {open && filtered.length === 0 && inputVal.length > 0 && (
        <SearchDropdown>
          <SearchDropdownItem style={{ color: '#9ca3af', cursor: 'default' }}>
            No matches found
          </SearchDropdownItem>
        </SearchDropdown>
      )}
    </SelectWrapper>
  )
}

// ─── Multi-select component ───────────────────────────────────────────────────

interface MultiSelectProps {
  options: Array<{ index: number; text: string }>
  selected: number[]
  onChange: (indices: number[]) => void
  hasError?: boolean
}

function MultiSelectField({ options, selected, onChange, hasError }: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = options.filter(o =>
    o.text.toLowerCase().includes(search.toLowerCase())
  )

  function toggle(idx: number) {
    if (selected.includes(idx)) {
      onChange(selected.filter(i => i !== idx))
    } else {
      onChange([...selected, idx])
    }
  }

  function remove(idx: number) {
    onChange(selected.filter(i => i !== idx))
  }

  return (
    <div>
      <MultiSelectLabel>Select conditions<span style={{ color: '#e8192c' }}>*</span></MultiSelectLabel>
      <MultiSelectBox $open={open} onClick={() => setOpen(true)}>
        {selected.map(idx => {
          const opt = options.find(o => o.index === idx)
          return opt ? (
            <Chip key={idx}>
              {opt.text}
              <ChipDelete type="button" onClick={e => { e.stopPropagation(); remove(idx) }}>×</ChipDelete>
            </Chip>
          ) : null
        })}
        <MultiSearchInput
          placeholder={selected.length === 0 ? 'Type here' : ''}
          value={search}
          onChange={e => { setSearch(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
        <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }}>
          {open
            ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 9l4-4 4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
            : <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          }
        </span>
      </MultiSelectBox>

      {open && (
        <DropdownList>
          {filtered.length === 0
            ? <div style={{ padding: '10px 12px', fontSize: 13, color: '#9ca3af' }}>No options found</div>
            : filtered.map(opt => (
              <DropdownItem
                key={opt.index}
                $selected={selected.includes(opt.index)}
                onMouseDown={() => toggle(opt.index)}
              >
                <span>{opt.text}</span>
                <DropdownItemRight>
                  {selected.includes(opt.index) && (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7l4 4 6-7" stroke="#e8192c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {selected.includes(opt.index) && (
                    <ChipDelete
                      type="button"
                      onMouseDown={e => { e.stopPropagation(); remove(opt.index) }}
                      style={{ marginLeft: 4 }}
                    >
                      ×
                    </ChipDelete>
                  )}
                </DropdownItemRight>
              </DropdownItem>
            ))
          }
        </DropdownList>
      )}
      {hasError && <FieldError style={{ marginTop: 4 }}>This field is required.</FieldError>}
    </div>
  )
}

// ─── Reflexive sub-question renderer ─────────────────────────────────────────

function SubQuestionPanel({
  label, question, answer, onChange, onRemove,
}: {
  label: string
  question: ReflexiveQuestion
  answer: ReflexiveAnswer | null
  onChange: (a: ReflexiveAnswer) => void
  onRemove: () => void
}) {
  if (!question) return null

  return (
    <SubPanel>
      <SubPanelHeader>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>{label}</span>
        <ChipDelete type="button" onClick={onRemove} style={{ fontSize: 18 }}>×</ChipDelete>
      </SubPanelHeader>
      <SubPanelBody>
        <ReflexiveRenderer question={question} answer={answer} onChange={onChange} />
      </SubPanelBody>
    </SubPanel>
  )
}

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
      <div>
        <SubFieldLabel>{question.prompt}<span style={{ color: '#e8192c' }}>*</span></SubFieldLabel>
        <SubTextarea
          rows={3}
          placeholder="Type here..."
          value={typeof val === 'string' ? val : ''}
          onChange={e => onChange({ value: e.target.value, childAnswer: null })}
        />
      </div>
    )
  }

  if (question.type === 'BOOLEAN') {
    const selected = typeof val === 'number' ? val : null
    const child = selected !== null && question.choiceList?.[selected]
      ? question.choiceList[selected] : null
    return (
      <div>
        <SubFieldLabel>{question.prompt}<span style={{ color: '#e8192c' }}>*</span></SubFieldLabel>
        <SubSelect
          value={selected !== null ? String(selected) : ''}
          onChange={e => onChange({ value: e.target.value !== '' ? Number(e.target.value) : null, childAnswer: null })}
        >
          <option value="">Select</option>
          {question.valueList.map(opt => (
            <option key={opt.index} value={String(opt.index)}>{opt.text}</option>
          ))}
        </SubSelect>
        {child && (
          <div style={{ marginTop: 10, paddingLeft: 12, borderLeft: '2px solid #e5e7eb' }}>
            <ReflexiveRenderer
              question={child}
              answer={answer?.childAnswer ?? null}
              onChange={childAns => onChange({ value: selected!, childAnswer: childAns })}
              depth={depth + 1}
            />
          </div>
        )}
      </div>
    )
  }

  if (question.type === 'OPTION') {
    const selected = typeof val === 'number' ? val : null
    return (
      <div>
        <SubFieldLabel>{question.prompt}<span style={{ color: '#e8192c' }}>*</span></SubFieldLabel>
        <SubSelect
          value={selected !== null ? String(selected) : ''}
          onChange={e => onChange({ value: e.target.value !== '' ? Number(e.target.value) : null, childAnswer: null })}
        >
          <option value="">Select</option>
          {question.valueList.map(opt => (
            <option key={opt.index} value={String(opt.index)}>{opt.text}</option>
          ))}
        </SubSelect>
      </div>
    )
  }

  return null
}

// ─── Summary Step ─────────────────────────────────────────────────────────────

function SummaryStep({
  sections, caseAnswers, triggerAnswers,
  multiSelected, subAnswers, reflexiveData,
  onEdit,
}: {
  sections: Section[]
  caseAnswers: Record<string, string>
  triggerAnswers: Record<string, 'yes' | 'no' | null>
  multiSelected: Record<string, number[]>
  subAnswers: Record<string, Record<number, ReflexiveAnswer>>
  reflexiveData: Record<string, ReflexiveQuestion>
  onEdit: (i: number) => void
}) {
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({})

  function toggleCollapse(si: number) {
    setCollapsed(prev => ({ ...prev, [si]: !prev[si] }))
  }

  function displayCaseValue(q: BaseQuestion) {
    const raw = caseAnswers[q.id] ?? ''
    if (q.caseData?.dataType === 'SELECTION') {
      const match = q.caseData.list?.find(o => o.code === raw)
      return match ? match.description : raw || '—'
    }
    return raw ? (q.caseData?.unit ? `${raw} ${q.caseData.unit}` : raw) : '—'
  }

  function getReflexiveText(ans: ReflexiveAnswer | null, q: ReflexiveQuestion | null): string {
    if (!ans || !q || ans.value === null) return '—'
    if (q.type === 'FREE_TEXT') return String(ans.value)
    const idx = Number(ans.value)
    const match = q.valueList?.find(v => v.index === idx)
    return match ? match.text : '—'
  }

  function isVisible(q: BaseQuestion) {
    if (!q.conditionalParent) return true
    return caseAnswers[q.conditionalParent] === q.conditionalValue
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <CategoryLabel>Summary</CategoryLabel>
      <PageTitle>Review your health declaration</PageTitle>
      <PageSubtitle>Check that all information is correct before submitting your application.</PageSubtitle>

      {/* Important Note */}
      <SummaryNoteCard>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
          <circle cx="10" cy="10" r="9" stroke="#6b7280" strokeWidth="1.5" fill="none" />
          <path d="M10 9v5" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="6.5" r="0.8" fill="#6b7280" />
        </svg>
        <SummaryNoteText>
          <strong>Important Note:&nbsp;</strong>
          Pursuant to section 23(5) of the Insurance Act 1966, you are to disclose in this form, fully and
          faithfully, all the facts which you know or ought to know, otherwise, nothing may be payable
          under the Policy.
        </SummaryNoteText>
      </SummaryNoteCard>

      {/* Section cards */}
      {sections.map((section, si) => {
        const isOpen = !collapsed[si]
        return (
          <SectionCard key={si}>
            <SectionHeader>
              <SectionTitle>{section.text}</SectionTitle>
              <SectionActions>
                <EditBtn type="button" onClick={() => onEdit(si)}>
                  Edit
                </EditBtn>
                <CollapseBtn type="button" onClick={() => toggleCollapse(si)} aria-label={isOpen ? 'Collapse' : 'Expand'}>
                  {isOpen
                    ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 10l4-4 4 4" stroke="#9ca3af" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    : <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="#9ca3af" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  }
                </CollapseBtn>
              </SectionActions>
            </SectionHeader>

            {isOpen && (
              <div>
                {section.headingList.map((h) =>
                  h.baseQuestionList.map(q => {
                    if (!isVisible(q)) return null

                    if (q.answerType === 'CASE_DATA') {
                      return (
                        <SummaryQARow key={q.id}>
                          <SummaryQLabel>{q.prompt}</SummaryQLabel>
                          <SummaryQValue>{displayCaseValue(q)}</SummaryQValue>
                        </SummaryQARow>
                      )
                    }

                    // TRIGGER_YES
                    const tVal = triggerAnswers[q.id]
                    const refQ = reflexiveData[q.id]
                    const isMultiOpt = refQ?.type === 'OPTION'
                    const selectedOpts = multiSelected[q.id] ?? []

                    return (
                      <div key={q.id}>
                        <SummaryQARow>
                          <SummaryQLabel>{q.prompt}</SummaryQLabel>
                          <SummaryQValue>{tVal === 'yes' ? 'Yes' : tVal === 'no' ? 'No' : '—'}</SummaryQValue>
                        </SummaryQARow>

                        {/* Reflexive multi-select conditions */}
                        {tVal === 'yes' && isMultiOpt && selectedOpts.map(idx => {
                          const opt = refQ.valueList?.find(o => o.index === idx)
                          if (!opt) return null
                          const childQ = refQ.choiceList?.[idx] ?? null
                          const sa = subAnswers[q.id]?.[idx] ?? null

                          return (
                            <ConditionBlock key={idx}>
                              <ConditionName>{opt.text}</ConditionName>
                              {childQ && (
                                <ConditionSubRow>
                                  <span style={{ flex: 1 }}>{childQ.prompt}</span>
                                  <span style={{ fontWeight: 600, color: '#1a1a1a', flexShrink: 0 }}>
                                    {getReflexiveText(sa, childQ)}
                                  </span>
                                </ConditionSubRow>
                              )}
                            </ConditionBlock>
                          )
                        })}

                        {/* Reflexive non-OPTION single answer */}
                        {tVal === 'yes' && refQ && !isMultiOpt && (
                          <ConditionBlock>
                            <ConditionSubRow>
                              <span style={{ flex: 1 }}>{refQ.prompt}</span>
                              <span style={{ fontWeight: 600, color: '#1a1a1a', flexShrink: 0 }}>
                                {getReflexiveText(
                                  (subAnswers[q.id]?.[0] ?? null) || null,
                                  refQ
                                )}
                              </span>
                            </ConditionSubRow>
                          </ConditionBlock>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </SectionCard>
        )
      })}
    </div>
  )
}

// ─── T&C Step ─────────────────────────────────────────────────────────────────

function TncStep({ accepted, onToggle }: { accepted: boolean; onToggle: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a1a1a', textAlign: 'center' }}>Terms & Conditions</h2>
      <QCard>
        <div style={{ maxHeight: 360, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13, color: '#374151', lineHeight: 1.7 }}>
          <p style={{ fontWeight: 700, color: '#1a1a1a', margin: 0 }}>PERSONAL DATA CONSENT(S)</p>
          <p style={{ margin: 0 }}>I/We consent to Singapore Life Ltd. ("Singlife") collecting, using and/or disclosing my/our personal data for the processing of the above transaction and managing my/our relationship with Singlife.</p>
          <p style={{ margin: 0 }}>I/We have read and understood Singlife's Data Protection Notice which may be found at <span style={{ color: '#e8192c' }}>www.singlife.com/pdpa</span>.</p>
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 14 }}>
            <p style={{ fontWeight: 700, color: '#1a1a1a', margin: '0 0 8px 0' }}>DECLARATION</p>
            <p style={{ margin: 0 }}>I/We declare that all the information on this Application Form is true and complete to the best of my/our knowledge.</p>
          </div>
          <p style={{ margin: 0 }}>I agree to inform Singapore Life Ltd if there is any change in the state of my health between the date of this Health Declaration and the date full insurance coverage is provided.</p>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', borderTop: '1px solid #e5e7eb', paddingTop: 12 }}>
          <div onClick={onToggle} style={{ width: 18, height: 18, borderRadius: 4, border: `1.5px solid ${accepted ? '#e8192c' : '#9ca3af'}`, background: accepted ? '#e8192c' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer', transition: 'all 0.15s' }}>
            {accepted && <svg width="10" height="8" viewBox="0 0 11 8" fill="none"><path d="M1 4l3 3 6-6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
          <span style={{ fontSize: 13, color: '#374151' }} onClick={onToggle}>I accept the terms and conditions above.</span>
        </label>
      </QCard>
    </div>
  )
}

// ─── Watermark ────────────────────────────────────────────────────────────────

function SinglifeWatermark() {
  return (
    <WatermarkWrapper>
      <svg width="320" height="320" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="18" stroke="#e8192c" strokeWidth="1.5" fill="none" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180
          return <line key={i} x1={20 + 12 * Math.cos(angle)} y1={20 + 12 * Math.sin(angle)} x2={20 + 18 * Math.cos(angle)} y2={20 + 18 * Math.sin(angle)} stroke="#e8192c" strokeWidth="1.5" strokeLinecap="round" />
        })}
        <circle cx="20" cy="20" r="7" fill="#e8192c" />
      </svg>
    </WatermarkWrapper>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const STEP_SUMMARY = 'SUMMARY'
const STEP_TNC = 'TNC'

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
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({})
  const [cardErrors, setCardErrors] = useState<Record<string, boolean>>({})
  const [tncAccepted, setTncAccepted] = useState(false)

  const [caseAnswers, setCaseAnswers] = useState<Record<string, string>>({})
  const [triggerAnswers, setTriggerAnswers] = useState<Record<string, 'yes' | 'no' | null>>({})
  const [reflexiveData, setReflexiveData] = useState<Record<string, ReflexiveQuestion>>({})
  const [reflexiveLoading, setReflexiveLoading] = useState<Record<string, boolean>>({})
  const [reflexiveAnswers, setReflexiveAnswers] = useState<Record<string, ReflexiveAnswer>>({})
  // Multi-select: questionId → selected option indices
  const [multiSelected, setMultiSelected] = useState<Record<string, number[]>>({})
  // Sub-answers per selected option: questionId → optionIndex → ReflexiveAnswer
  const [subAnswers, setSubAnswers] = useState<Record<string, Record<number, ReflexiveAnswer>>>({})

  const authRaw = sessionStorage.getItem('ehd_auth_response')
  const auth = authRaw ? JSON.parse(authRaw) : null
  const employeeIc: string = auth?.caseDetail?.employeeIc ?? 'S8251694H'

  const SUMMARY_PAGE = sections.length
  const TNC_PAGE = sections.length + 1
  const TOTAL_STEPS = 5

  function stepNum() {
    return Math.min(currentPage + 1, TOTAL_STEPS)
  }
  function currentStepType(): 'QUESTION' | typeof STEP_SUMMARY | typeof STEP_TNC {
    if (currentPage >= TNC_PAGE) return STEP_TNC
    if (currentPage >= SUMMARY_PAGE) return STEP_SUMMARY
    return 'QUESTION'
  }
  function isVisible(q: BaseQuestion) {
    if (!q.conditionalParent) return true
    return caseAnswers[q.conditionalParent] === q.conditionalValue
  }
  function isStandaloneCaseDataQuestion(q: BaseQuestion) {
    if (q.answerType !== 'CASE_DATA') return false
    const prompt = q.prompt.toLowerCase()
    return prompt.includes('alcohol')
  }

  async function handleTrigger(q: BaseQuestion, value: 'yes' | 'no') {
    setTriggerAnswers(prev => ({ ...prev, [q.id]: value }))
    setValidationErrors(prev => ({ ...prev, [q.id]: false }))
    setCardErrors(prev => ({ ...prev, [q.id]: false }))

    if (value === 'yes' && q.ruleList?.length && !reflexiveData[q.id]) {
      setReflexiveLoading(prev => ({ ...prev, [q.id]: true }))
      try {
        const data = await reflexiveMutation.mutateAsync(q.ruleList[0].ruleId)
        if (data.respCode === '00')
          setReflexiveData(prev => ({ ...prev, [q.id]: data.reflexiveQuestion }))
      } catch (e) {
        console.error('Reflexive error', e)
      } finally {
        setReflexiveLoading(prev => ({ ...prev, [q.id]: false }))
      }
    }
    if (value === 'no') {
      setReflexiveAnswers(prev => { const n = { ...prev }; delete n[q.id]; return n })
      setMultiSelected(prev => { const n = { ...prev }; delete n[q.id]; return n })
      setSubAnswers(prev => { const n = { ...prev }; delete n[q.id]; return n })
    }
  }

  function validatePage(): boolean {
    const section = sections[currentPage]
    if (!section) return true
    const errors: Record<string, boolean> = {}
    const cards: Record<string, boolean> = {}
    let valid = true

    for (const heading of section.headingList) {
      for (const q of heading.baseQuestionList) {
        if (!isVisible(q)) continue
        if (q.answerType === 'CASE_DATA' && !(caseAnswers[q.id] ?? '').trim()) {
          errors[q.id] = true
          cards[heading.text || q.id] = true
          valid = false
        }
        if (q.answerType === 'TRIGGER_YES' && !triggerAnswers[q.id]) {
          errors[q.id] = true
          cards[q.id] = true
          valid = false
        }
      }
    }
    setValidationErrors(errors)
    setCardErrors(cards)
    if (!valid) window.scrollTo({ top: 0, behavior: 'smooth' })
    return valid
  }

  function handleNext() {
    const type = currentStepType()
    if (type === 'QUESTION') {
      if (!validatePage()) return
      setCurrentPage(p => p + 1)
      setValidationErrors({})
      setCardErrors({})
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (type === STEP_SUMMARY) { setCurrentPage(TNC_PAGE); window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    if (type === STEP_TNC) {
      if (!tncAccepted) return
      navigate('/ehd/otp')
    }
  }

  function handleBack() {
    if (currentPage > 0) { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    else navigate('/ehd/userInfo')
  }

  const section = sections[currentPage]
  const type = currentStepType()
  const visualStepIndex = Math.max(0, Math.min(stepNum() - 1, TOTAL_STEPS - 1))

  const categoryLabel = section?.headingList?.[0]?.text ?? ''
  const pageTitle = (() => {
    if (type === STEP_SUMMARY) return 'Summary'
    if (type === STEP_TNC) return 'Terms & Conditions'
    return section?.text ?? 'Health Declaration'
  })()

  const nextActive = (() => {
    if (type === STEP_TNC) return tncAccepted
    return true
  })()

  if (loading) {
    return (
      <PageWrapper>
        <MastheadBar>
          <svg width="24" height="24" viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="18" stroke="white" strokeWidth="1.5" fill="none" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * 30 * Math.PI) / 180
              return <line key={i} x1={20 + 12 * Math.cos(a)} y1={20 + 12 * Math.sin(a)} x2={20 + 18 * Math.cos(a)} y2={20 + 18 * Math.sin(a)} stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            })}
            <circle cx="20" cy="20" r="7" fill="white" />
          </svg>
          <LogoText>Singlife</LogoText>
          <MastheadDivider>|</MastheadDivider>
          <MastheadTitle>Electronic Health Declaration</MastheadTitle>
        </MastheadBar>
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 80 }}>
          <svg style={{ animation: 'spin 1s linear infinite', height: 32, width: 32 }} viewBox="0 0 24 24" fill="none">
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            <circle opacity={0.25} cx="12" cy="12" r="10" stroke="#e8192c" strokeWidth="4" />
            <path opacity={0.75} fill="#e8192c" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        </main>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper>
      <SinglifeWatermark />

      {/* Masthead */}
      <MastheadBar>
        <svg width="24" height="24" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="18" stroke="white" strokeWidth="1.5" fill="none" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 * Math.PI) / 180
            return <line key={i} x1={20 + 12 * Math.cos(a)} y1={20 + 12 * Math.sin(a)} x2={20 + 18 * Math.cos(a)} y2={20 + 18 * Math.sin(a)} stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          })}
          <circle cx="20" cy="20" r="7" fill="white" />
        </svg>
        <LogoText>Singlife</LogoText>
        <MastheadDivider>|</MastheadDivider>
        <MastheadTitle>Electronic Health Declaration</MastheadTitle>
        <CloseBtn type="button" onClick={() => navigate('/ehd/userInfo')}>×</CloseBtn>
      </MastheadBar>

      {/* Progress Bar */}
      <ProgressBar>
        <ProgressInner>
          <ProgressTop>
            <ProgressLabel>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#6b7280" />
              </svg>
              Health Declaration&nbsp;
              <StepBadge>Step {stepNum()} of {TOTAL_STEPS}</StepBadge>
            </ProgressLabel>
            <EmployeeLabel>Employee: {employeeIc}</EmployeeLabel>
          </ProgressTop>
          <SegmentsRow>
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <Segment key={i} $done={i < visualStepIndex} $active={i === visualStepIndex} />
            ))}
          </SegmentsRow>
        </ProgressInner>
      </ProgressBar>

      {/* Main */}
      <MainContent>
        <div ref={topRef} />
        <ContentInner>

          {/* Header */}
          {type === 'QUESTION' && section && (
            <>
              <CategoryLabel>{categoryLabel}</CategoryLabel>
              <PageTitle>{pageTitle}</PageTitle>
              {section.headingList[0]?.text?.toLowerCase().includes('health') && (
                <PageSubtitle>Have you ever had or been told to have or been treated for:</PageSubtitle>
              )}
            </>
          )}

          {/* Summary */}
          {type === STEP_SUMMARY && (
            <SummaryStep
              sections={sections}
              caseAnswers={caseAnswers}
              triggerAnswers={triggerAnswers}
              multiSelected={multiSelected}
              subAnswers={subAnswers}
              reflexiveData={reflexiveData}
              onEdit={i => { setCurrentPage(i); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            />
          )}

          {/* T&C */}
          {type === STEP_TNC && (
            <TncStep accepted={tncAccepted} onToggle={() => setTncAccepted(p => !p)} />
          )}

          {/* Questions */}
          {type === 'QUESTION' && section?.headingList.map((heading) => {
            const caseDataQs = heading.baseQuestionList.filter(q => q.answerType === 'CASE_DATA' && isVisible(q))
            const triggerQs = heading.baseQuestionList.filter(q => q.answerType === 'TRIGGER_YES' && isVisible(q))
            const groupedCaseDataQs = caseDataQs.filter(q => !isStandaloneCaseDataQuestion(q))
            const standaloneCaseDataQs = caseDataQs.filter(q => isStandaloneCaseDataQuestion(q))
            const headingHasError = caseDataQs.some(q => validationErrors[q.id])

            return (
              <div key={heading.text || String(heading.order)} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

                {/* CASE_DATA questions in a grid card */}
                {groupedCaseDataQs.length > 0 && (
                  <QCard $error={headingHasError}>
                    <QGrid>
                      {groupedCaseDataQs.map(q => {
                        const hasErr = !!validationErrors[q.id]
                        if (q.caseData?.dataType === 'SELECTION') {
                          return (
                            <QFieldGroup key={q.id}>
                              <QLabel htmlFor={q.id}>{q.prompt}<span style={{ color: '#e8192c' }}>*</span></QLabel>
                              <SearchableSelect
                                options={q.caseData!.list ?? []}
                                value={caseAnswers[q.id] ?? ''}
                                onChange={val => { setCaseAnswers(p => ({ ...p, [q.id]: val })); setValidationErrors(p => ({ ...p, [q.id]: false })) }}
                                placeholder="Select"
                                hasError={hasErr}
                              />
                              {hasErr && <FieldError>This field is required.</FieldError>}
                            </QFieldGroup>
                          )
                        }
                        // SCALAR
                        return (
                          <QFieldGroup key={q.id} style={groupedCaseDataQs.length === 1 ? { gridColumn: '1 / -1' } : {}}>
                            <QLabel htmlFor={q.id}>{q.prompt}<span style={{ color: '#e8192c' }}>*</span></QLabel>
                            {q.caseData?.dataType === 'SCALAR' && q.prompt.toLowerCase().includes('alcohol') && (
                              <QNote>Please enter "0" if you do not consume alcohol.</QNote>
                            )}
                            <QInput
                              id={q.id}
                              type={q.caseData?.dataSubType === 'NUMBER' ? 'number' : 'text'}
                              placeholder="Type here"
                              $error={hasErr}
                              value={caseAnswers[q.id] ?? ''}
                              onChange={e => { setCaseAnswers(p => ({ ...p, [q.id]: e.target.value })); setValidationErrors(p => ({ ...p, [q.id]: false })) }}
                            />
                            {hasErr && <FieldError>This field is required.</FieldError>}
                          </QFieldGroup>
                        )
                      })}
                    </QGrid>
                  </QCard>
                )}

                {/* CASE_DATA questions in standalone cards (e.g. long alcohol question) */}
                {standaloneCaseDataQs.map(q => {
                  const hasErr = !!validationErrors[q.id]
                  return (
                    <QCard key={q.id} $error={hasErr}>
                      <QFieldGroup>
                        <QLabel htmlFor={q.id}>{q.prompt}<span style={{ color: '#e8192c' }}>*</span></QLabel>
                        {q.caseData?.dataType === 'SCALAR' && q.prompt.toLowerCase().includes('alcohol') && (
                          <QNote>Please enter "0" if you do not consume alcohol.</QNote>
                        )}
                        {q.caseData?.dataType === 'SELECTION' ? (
                          <SearchableSelect
                            options={q.caseData.list ?? []}
                            value={caseAnswers[q.id] ?? ''}
                            onChange={val => { setCaseAnswers(p => ({ ...p, [q.id]: val })); setValidationErrors(p => ({ ...p, [q.id]: false })) }}
                            placeholder="Select"
                            hasError={hasErr}
                          />
                        ) : (
                          <QInput
                            id={q.id}
                            type={q.caseData?.dataSubType === 'NUMBER' ? 'number' : 'text'}
                            placeholder="Type here"
                            $error={hasErr}
                            value={caseAnswers[q.id] ?? ''}
                            onChange={e => { setCaseAnswers(p => ({ ...p, [q.id]: e.target.value })); setValidationErrors(p => ({ ...p, [q.id]: false })) }}
                          />
                        )}
                        {hasErr && <FieldError>This field is required.</FieldError>}
                      </QFieldGroup>
                    </QCard>
                  )
                })}

                {/* TRIGGER_YES questions — each in its own card */}
                {triggerQs.map(q => {
                  const tVal = triggerAnswers[q.id] ?? null
                  const refQ = reflexiveData[q.id]
                  const refLoad = reflexiveLoading[q.id]
                  const cardHasError = !!cardErrors[q.id]
                  const isMultiOpt = refQ?.type === 'OPTION'
                  const selectedOpts = multiSelected[q.id] ?? []

                  return (
                    <QCard key={q.id} $error={cardHasError}>
                      {/* Question text */}
                      <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.65, margin: 0 }}>
                        {q.prompt}<span style={{ color: '#e8192c' }}>*</span>
                      </p>

                      {/* Yes / No */}
                      <YesNoRow>
                        <YesNoBtn
                          type="button"
                          $selected={tVal === 'yes'}
                          onClick={() => handleTrigger(q, 'yes')}
                        >
                          Yes
                        </YesNoBtn>
                        <YesNoBtn
                          type="button"
                          $selected={tVal === 'no'}
                          onClick={() => handleTrigger(q, 'no')}
                        >
                          No
                        </YesNoBtn>
                      </YesNoRow>

                      {cardHasError && <FieldError>This field is required.</FieldError>}

                      {/* Reflexive — loading */}
                      {tVal === 'yes' && refLoad && (
                        <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>Loading follow-up questions…</p>
                      )}

                      {/* Reflexive — OPTION (multi-select) */}
                      {tVal === 'yes' && refQ && !refLoad && isMultiOpt && (
                        <>
                          <MultiSelectField
                            options={refQ.valueList}
                            selected={selectedOpts}
                            onChange={indices => {
                              setMultiSelected(prev => ({ ...prev, [q.id]: indices }))
                              // Remove sub-answers for deselected options
                              setSubAnswers(prev => {
                                const current = prev[q.id] ?? {}
                                const next: Record<number, ReflexiveAnswer> = {}
                                indices.forEach(i => { if (current[i]) next[i] = current[i] })
                                return { ...prev, [q.id]: next }
                              })
                            }}
                            hasError={false}
                          />

                          {/* Sub-questions for each selected condition */}
                          {selectedOpts.map(idx => {
                            const opt = refQ.valueList.find(o => o.index === idx)
                            const childQ = refQ.choiceList?.[idx]
                            if (!opt) return null
                            return (
                              <SubQuestionPanel
                                key={idx}
                                label={opt.text}
                                question={childQ}
                                answer={subAnswers[q.id]?.[idx] ?? null}
                                onChange={ans => setSubAnswers(prev => ({
                                  ...prev,
                                  [q.id]: { ...(prev[q.id] ?? {}), [idx]: ans }
                                }))}
                                onRemove={() => {
                                  setMultiSelected(prev => ({ ...prev, [q.id]: (prev[q.id] ?? []).filter(i => i !== idx) }))
                                  setSubAnswers(prev => {
                                    const current = { ...(prev[q.id] ?? {}) }
                                    delete current[idx]
                                    return { ...prev, [q.id]: current }
                                  })
                                }}
                              />
                            )
                          })}
                        </>
                      )}

                      {/* Reflexive — non-OPTION (recursive) */}
                      {tVal === 'yes' && refQ && !refLoad && !isMultiOpt && (
                        <ReflexiveRenderer
                          question={refQ}
                          answer={reflexiveAnswers[q.id] ?? null}
                          onChange={a => setReflexiveAnswers(prev => ({ ...prev, [q.id]: a }))}
                        />
                      )}
                    </QCard>
                  )
                })}
              </div>
            )
          })}

          {/* Navigation */}
          <NavRow>
            <BackBtn type="button" onClick={handleBack}>Back</BackBtn>
            <NextBtn type="button" onClick={handleNext} $active={nextActive}>
              {type === STEP_TNC ? 'Submit' : type === STEP_SUMMARY ? 'Proceed' : 'Next'}
            </NextBtn>
          </NavRow>

        </ContentInner>
      </MainContent>

      <Footer />
    </PageWrapper>
  )
}
