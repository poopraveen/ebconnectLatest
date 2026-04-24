import styled from 'styled-components'

const FooterBar = styled.footer`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: white;
  border-top: 1px solid #e5e7eb;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
`

const NavLink = styled.button`
  background: none;
  border: none;
  padding: 0;
  font-size: 12px;
  font-weight: 600;
  color: #1a1a1a;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s;
  &:hover {
    color: #e8192c;
  }
`

const Copyright = styled.span`
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
`

const NAV_LINKS = ['Terms of Use', 'Privacy Statement', 'Help', 'Security & You', 'Contact Us']

export default function Footer() {
  return (
    <FooterBar>
      <nav className="d-flex align-items-center gap-3">
        {NAV_LINKS.map((link) => (
          <NavLink key={link} type="button">
            {link}
          </NavLink>
        ))}
      </nav>
      <Copyright>
        © 2024 Singapore Life Ltd. | Company Reg. No: 196900499K | GST Reg No: MR-8500166-8
      </Copyright>
    </FooterBar>
  )
}
