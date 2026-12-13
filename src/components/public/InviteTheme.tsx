import type { ReactNode } from 'react'
import type { InviteTheme as InviteThemeConfig } from '../../themes/inviteThemes'

type InviteThemeProps = {
  theme: InviteThemeConfig
  className?: string
  children: ReactNode
}

function InviteTheme({ theme, className = '', children }: InviteThemeProps) {
  return (
    <div className={className} style={theme.style}>
      {theme.fontsQuery ? (
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?${theme.fontsQuery}&display=swap`}
        />
      ) : null}
      {children}
    </div>
  )
}

export default InviteTheme
