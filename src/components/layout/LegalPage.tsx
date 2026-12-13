import type { ReactNode } from 'react'

type LegalPageProps = {
  title: string
  updatedAt: string
  children: ReactNode
}

function LegalPage({ title, updatedAt, children }: LegalPageProps) {
  return (
    <article className="mx-auto max-w-2xl leading-7 [&_a]:font-bold [&_a]:text-[var(--color-primary-deep)] [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-9 [&_h2]:text-xl [&_h2]:font-extrabold [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
      <p className="text-sm text-[var(--color-muted)]">
        Atualizado em {updatedAt}
      </p>
      {children}
    </article>
  )
}

export default LegalPage
