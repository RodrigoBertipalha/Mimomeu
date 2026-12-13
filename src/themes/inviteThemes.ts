import type { CSSProperties } from 'react'
import type { InviteThemeId, Wishlist } from '../types/wishlist'

export type InviteTheme = {
  id: InviteThemeId
  name: string
  description: string
  /** Arquivo do Google Fonts (família e pesos); vazio usa as fontes do app. */
  fontsQuery: string
  coverUrl: string
  ornamentUrl: string
  countdown: 'boxes' | 'line' | 'pill'
  align: 'center' | 'left'
  /** Amostras mostradas no editor. */
  swatches: [string, string, string]
  style: CSSProperties
}

type ThemeColors = {
  scheme?: 'light' | 'dark'
  bg: string
  surface: string
  surfaceMuted: string
  text: string
  heading: string
  muted: string
  line: string
  accent: string
  accentHover: string
  button: string
  buttonHover: string
  buttonContrast: string
  danger: string
  progress: string
  track: string
  photo: string
  countdown: [string, string, string]
  countdownText: string
  titleFont: string
  titleWeight: number
  bodyFont: string
  radius: string
  buttonRadius: string
  border: string
  shadow?: string
}

// Além das variáveis próprias do convite, troca as variáveis do app: assim os modais e
// botões dentro do convite seguem o tema, inclusive quando o app está no modo escuro.
function themeStyle(c: ThemeColors): CSSProperties {
  return {
    colorScheme: c.scheme ?? 'light',
    backgroundColor: c.bg,
    color: c.text,
    fontFamily: c.bodyFont,
    '--color-bg': c.bg,
    '--color-bg-soft': c.surfaceMuted,
    '--color-text': c.text,
    '--color-muted': c.muted,
    '--color-subtle': c.muted,
    '--color-line': c.line,
    '--color-card': c.surface,
    '--color-card-soft': c.surface,
    '--color-primary': c.progress,
    '--color-primary-deep': c.button,
    '--color-primary-hover': c.buttonHover,
    '--color-primary-contrast': c.buttonContrast,
    '--color-primary-soft': c.surfaceMuted,
    '--color-secondary-deep': c.heading,
    '--color-danger': c.danger,
    '--color-modal-backdrop': 'rgba(20, 20, 20, 0.5)',
    '--color-photo-border': c.line,
    '--invite-heading': c.heading,
    '--invite-accent': c.accent,
    '--invite-accent-hover': c.accentHover,
    '--invite-progress': c.progress,
    '--invite-track': c.track,
    '--invite-photo': c.photo,
    '--invite-countdown-1': c.countdown[0],
    '--invite-countdown-2': c.countdown[1],
    '--invite-countdown-3': c.countdown[2],
    '--invite-countdown-text': c.countdownText,
    '--invite-title-font': c.titleFont,
    '--invite-title-weight': c.titleWeight,
    '--invite-body-font': c.bodyFont,
    '--invite-radius': c.radius,
    '--invite-button-radius': c.buttonRadius,
    '--invite-border': c.border,
    '--invite-shadow': c.shadow ?? 'none',
  } as CSSProperties
}

const art = (id: InviteThemeId) => ({
  coverUrl: `/invites/${id}/capa.webp`,
  ornamentUrl: `/invites/${id}/ornamento.webp`,
})

export const INVITE_THEMES: Record<InviteThemeId, InviteTheme> = {
  casamento: {
    id: 'casamento',
    name: 'Casamento',
    description: 'Aquarela de eucalipto e dourado',
    fontsQuery:
      'family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Lato:wght@400;700',
    ...art('casamento'),
    countdown: 'boxes',
    align: 'center',
    swatches: ['#F7F3EE', '#8A9A7B', '#B89B5E'],
    style: themeStyle({
      bg: '#F7F3EE',
      surface: '#FFFFFF',
      surfaceMuted: '#F1ECE3',
      text: '#3A3A34',
      heading: '#2F3329',
      muted: '#5C5C52',
      line: '#E3DCCF',
      accent: '#5E6E52',
      accentHover: '#36412F',
      button: '#5E6E52',
      buttonHover: '#4A5840',
      buttonContrast: '#FFFFFF',
      danger: '#A8322B',
      progress: '#B89B5E',
      track: '#EFE9E0',
      photo: '#E8EDE2',
      countdown: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
      countdownText: '#2F3329',
      titleFont: "'Cormorant Garamond', Georgia, serif",
      titleWeight: 600,
      bodyFont: "'Lato', ui-sans-serif, system-ui, sans-serif",
      radius: '18px',
      buttonRadius: '999px',
      border: '1px solid #E3DCCF',
    }),
  },
  'cha-de-bebe': {
    id: 'cha-de-bebe',
    name: 'Chá de bebê',
    description: 'Nuvens e balões em tons pastel',
    fontsQuery:
      'family=Quicksand:wght@500;600;700&family=Nunito:wght@400;600;700;800',
    ...art('cha-de-bebe'),
    countdown: 'boxes',
    align: 'center',
    swatches: ['#FFF8F0', '#BFD7EA', '#F6D1D1'],
    style: themeStyle({
      bg: '#FFF8F0',
      surface: '#FFFFFF',
      surfaceMuted: '#EAF3FA',
      text: '#3F4A57',
      heading: '#2F4B66',
      muted: '#5A6573',
      line: '#E3ECF3',
      accent: '#2F5677',
      accentHover: '#1F3E58',
      button: '#3D6A8F',
      buttonHover: '#2F5677',
      buttonContrast: '#FFFFFF',
      danger: '#A8322B',
      progress: '#8CB8DA',
      track: '#EAF3FA',
      photo: '#FBE6E6',
      countdown: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
      countdownText: '#2F4B66',
      titleFont: "'Quicksand', ui-sans-serif, system-ui, sans-serif",
      titleWeight: 700,
      bodyFont: "'Nunito', ui-sans-serif, system-ui, sans-serif",
      radius: '22px',
      buttonRadius: '999px',
      border: '1px solid #F1EBE2',
    }),
  },
  aniversario: {
    id: 'aniversario',
    name: 'Aniversário',
    description: 'Confetes, balões e cores vivas',
    fontsQuery:
      'family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800',
    ...art('aniversario'),
    countdown: 'boxes',
    align: 'center',
    swatches: ['#FF6B5B', '#FFC93C', '#2EC4B6'],
    style: themeStyle({
      bg: '#FFFBF5',
      surface: '#FFFFFF',
      surfaceMuted: '#FFF3DC',
      text: '#2B2A33',
      heading: '#2B2A33',
      muted: '#55535E',
      line: '#2B2A33',
      accent: '#B2342A',
      accentHover: '#8C2820',
      button: '#B2342A',
      buttonHover: '#8C2820',
      buttonContrast: '#FFFFFF',
      danger: '#B2342A',
      progress: '#2EC4B6',
      track: '#F1ECE3',
      photo: '#D5F3F0',
      countdown: ['#FF6B5B', '#FFC93C', '#2EC4B6'],
      countdownText: '#2B2A33',
      titleFont: "'Fredoka', ui-sans-serif, system-ui, sans-serif",
      titleWeight: 700,
      bodyFont: "'Nunito', ui-sans-serif, system-ui, sans-serif",
      radius: '20px',
      buttonRadius: '999px',
      border: '2px solid #2B2A33',
      shadow: '4px 4px 0 #2B2A33',
    }),
  },
  moderno: {
    id: 'moderno',
    name: 'Moderno',
    description: 'Formas em terracota, para casa nova e formatura',
    fontsQuery: 'family=DM+Serif+Display&family=Inter:wght@400;500;600;700',
    ...art('moderno'),
    countdown: 'line',
    align: 'left',
    swatches: ['#C8643B', '#E8DCCB', '#2B2B2B'],
    style: themeStyle({
      bg: '#FAFAF7',
      surface: '#FFFFFF',
      surfaceMuted: '#F6F3EE',
      text: '#2B2B2B',
      heading: '#2B2B2B',
      muted: '#5C5850',
      line: '#E5DED3',
      accent: '#A84F2B',
      accentHover: '#863C1F',
      button: '#2B2B2B',
      buttonHover: '#4D4A45',
      buttonContrast: '#FAFAF7',
      danger: '#A8322B',
      progress: '#C8643B',
      track: '#ECE6DC',
      photo: '#F3E2D8',
      countdown: ['transparent', 'transparent', 'transparent'],
      countdownText: '#A84F2B',
      titleFont: "'DM Serif Display', Georgia, serif",
      titleWeight: 400,
      bodyFont: "'Inter', ui-sans-serif, system-ui, sans-serif",
      radius: '6px',
      buttonRadius: '4px',
      border: '1px solid #E5DED3',
    }),
  },
  festas: {
    id: 'festas',
    name: 'Festa entre amigos',
    description: 'Bandeirinhas e luzes sobre papel kraft',
    fontsQuery:
      'family=Alfa+Slab+One&family=Nunito+Sans:wght@400;600;700;800',
    ...art('festas'),
    countdown: 'pill',
    align: 'center',
    swatches: ['#C0392B', '#E1A33B', '#3E7B4F'],
    style: themeStyle({
      bg: '#F2E6D0',
      surface: '#FBF5EA',
      surfaceMuted: '#EADBBF',
      text: '#2E2A24',
      heading: '#2E2A24',
      muted: '#5A5247',
      line: '#2E2A24',
      accent: '#A93226',
      accentHover: '#83261D',
      button: '#A93226',
      buttonHover: '#83261D',
      buttonContrast: '#FFFFFF',
      danger: '#A93226',
      progress: '#3E7B4F',
      track: '#E2D3B6',
      photo: '#F0DDB4',
      countdown: ['#2F3B2F', '#2F3B2F', '#2F3B2F'],
      countdownText: '#F7C873',
      titleFont: "'Alfa Slab One', Georgia, serif",
      titleWeight: 400,
      bodyFont: "'Nunito Sans', ui-sans-serif, system-ui, sans-serif",
      radius: '12px',
      buttonRadius: '10px',
      border: '2px solid #2E2A24',
    }),
  },
  'fim-de-ano': {
    id: 'fim-de-ano',
    name: 'Fim de ano',
    description: 'Pinheiro e dourado sobre verde-escuro',
    fontsQuery:
      'family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Inter:wght@400;500;600;700',
    ...art('fim-de-ano'),
    countdown: 'boxes',
    align: 'center',
    swatches: ['#1F3D2B', '#C9A227', '#F5EFE0'],
    style: themeStyle({
      scheme: 'dark',
      bg: '#1F3D2B',
      surface: '#27493A',
      surfaceMuted: '#1A3324',
      text: '#F5EFE0',
      heading: '#F5EFE0',
      muted: '#CFC7B2',
      line: '#4E7D5B',
      accent: '#E3C46A',
      accentHover: '#F2D98F',
      button: '#C9A227',
      buttonHover: '#E3C46A',
      buttonContrast: '#1F3D2B',
      danger: '#FFB4AB',
      progress: '#C9A227',
      track: '#1A3324',
      photo: '#2F4A2A',
      countdown: ['transparent', 'transparent', 'transparent'],
      countdownText: '#E3C46A',
      titleFont: "'Playfair Display', Georgia, serif",
      titleWeight: 700,
      bodyFont: "'Inter', ui-sans-serif, system-ui, sans-serif",
      radius: '16px',
      buttonRadius: '999px',
      border: '1px solid #3F6B4C',
    }),
  },
  // Sem arte própria: usa as cores do app, inclusive no modo escuro.
  mimo: {
    id: 'mimo',
    name: 'Mimo Meu',
    description: 'Simples, com as cores do app',
    fontsQuery: '',
    coverUrl: '',
    ornamentUrl: '',
    countdown: 'boxes',
    align: 'center',
    swatches: ['#E6EDDF', '#8DA382', '#4F624A'],
    style: {
      '--invite-heading': 'var(--color-text)',
      '--invite-accent': 'var(--color-primary-deep)',
      '--invite-accent-hover': 'var(--color-primary-hover)',
      '--invite-progress': 'var(--color-primary)',
      '--invite-track': 'var(--color-primary-soft)',
      '--invite-photo': 'var(--color-primary-soft)',
      '--invite-countdown-1': 'var(--color-card)',
      '--invite-countdown-2': 'var(--color-card)',
      '--invite-countdown-3': 'var(--color-card)',
      '--invite-countdown-text': 'var(--color-text)',
      '--invite-title-font':
        "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      '--invite-title-weight': 800,
      '--invite-body-font': 'inherit',
      '--invite-radius': '12px',
      '--invite-button-radius': '999px',
      '--invite-border': '1px solid var(--color-line)',
      '--invite-shadow': 'none',
    } as CSSProperties,
  },
}

// api/invite.ts tem uma cópia deste mapa para a imagem da prévia do link.
const THEME_BY_EVENT: Record<string, InviteThemeId> = {
  Casamento: 'casamento',
  'Chá de bebê': 'cha-de-bebe',
  Aniversário: 'aniversario',
  'Casa nova': 'moderno',
  Formatura: 'moderno',
  Churrasco: 'festas',
  'São João': 'festas',
  Confraternização: 'festas',
  Natal: 'fim-de-ano',
  'Ano novo': 'fim-de-ano',
}

export function getEventTheme(eventType: string) {
  return INVITE_THEMES[THEME_BY_EVENT[eventType] ?? 'mimo']
}

export function getInviteTheme(
  list: Pick<Wishlist, 'appearance' | 'eventType'>
) {
  return list.appearance.theme
    ? INVITE_THEMES[list.appearance.theme]
    : getEventTheme(list.eventType)
}
