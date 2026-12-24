import { SmartImage } from './SmartImage'
import logo from '../../assets/allnova-logo.png'

type Props = {
  id: string
  kind?: 'courses' | 'paths'
  className?: string
  priority?: boolean
}

export function CatalogueThumbnail({
  id,
  kind = 'courses',
  className = 'h-44 w-full',
  priority = false,
}: Props) {
  const configured = import.meta.env.VITE_API_URL
    || 'https://backend.allnovas.com'

  let src: string | undefined

  try {
    const origin = new URL(configured).origin

    if (
      origin.startsWith('https://')
      || origin.startsWith('http://localhost:')
    ) {
      src = `${origin}/api/v1/learning/catalogue/${kind}/${encodeURIComponent(id)}/thumbnail/`
    }
  } catch {
    src = undefined
  }

  return (
    <SmartImage
      src={src}
      alt=""
      className={className}
      priority={priority}
      placeholder={
        <div className="allnova-course-placeholder">
          <img src={logo} alt="" />
        </div>
      }
    />
  )
}
