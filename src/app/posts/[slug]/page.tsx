import { permanentRedirect } from 'next/navigation'

export default function LegacyPostDetailRedirect() {
  permanentRedirect('/posts')
}
