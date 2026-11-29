import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-20">
      <div className="tile p-6 font-mono text-sm">
        <p>
          <span className="text-accent">omar@xdestyn</span>
          <span className="text-dim">:~$ </span>
          <span className="text-ink">cd this-page</span>
        </p>
        <p className="text-red-400">cd: this-page: No such file or directory (404)</p>
        <p className="mt-4 text-dim">
          Try{' '}
          <Link href="/" className="text-accent hover:underline">
            cd ~
          </Link>
          , press <span className="text-muted">⌘K</span>, or open the terminal with{' '}
          <span className="text-muted">`</span>.
        </p>
      </div>
    </div>
  )
}
