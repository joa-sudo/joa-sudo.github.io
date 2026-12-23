interface Props {
  children: React.ReactNode
  tone?: 'default' | 'gold' | 'muted'
  mono?: boolean
}

export function Tag({ children, tone = 'default', mono = true }: Props) {
  return <span className={`tag tag--${tone}${mono ? ' tag--mono' : ''}`}>{children}</span>
}
