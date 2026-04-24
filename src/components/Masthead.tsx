import styled from 'styled-components'

const Nav = styled.nav`
  background: #e8192c;
  padding: 12px 24px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 70px;
  display: flex;
  align-items: center;
`

const Brand = styled.span`
  color: white;
  font-weight: 700;
  font-size: 18px;
  margin-left: 10px;
`

function SinglifeBurstIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="18" stroke="white" strokeWidth="1.5" fill="none" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180
        const x1 = 20 + 12 * Math.cos(angle)
        const y1 = 20 + 12 * Math.sin(angle)
        const x2 = 20 + 18 * Math.cos(angle)
        const y2 = 20 + 18 * Math.sin(angle)
        return (
          <line
            key={i}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="white" strokeWidth="1.5" strokeLinecap="round"
          />
        )
      })}
      <circle cx="20" cy="20" r="7" fill="white" />
    </svg>
  )
}

export default function Masthead() {
  return (
    <Nav className="d-flex align-items-center">
      <SinglifeBurstIcon />
      <Brand>Singlife</Brand>
    </Nav>
  )
}
