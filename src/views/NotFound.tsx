import { Flatline } from '../components/Decor'
import { href } from '../hooks/useHashRoute'

export function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div className="px-5 pt-16 md:px-10">
      <p className="label text-orange">Lost signal</p>
      <h1 className="display mt-5 text-[clamp(2.6rem,8vw,6rem)]">
        No such <span className="outline-text">{what}</span>
      </h1>
      <Flatline className="mt-8 w-full max-w-2xl" />
      <p className="mt-6 max-w-md text-lg text-sand">That address does not match anything in the demo catalogue.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={href('/')} className="btn-primary">
          Back to Discover
        </a>
        <a href={href('/playlists')} className="btn-ghost">
          Browse playlists
        </a>
      </div>
    </div>
  )
}
