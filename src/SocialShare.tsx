import { lazy, Suspense, useState } from 'react'
import { Share2 } from 'lucide-react'
import { useI18n } from './i18n'
import type { ShareContent } from './social'
import './SocialShare.css'

const SharePanel = lazy(() => import('./SharePanel'))

export function SocialDialog(props: ShareContent & { close: () => void }) {
  const { t } = useI18n()
  return <Suspense fallback={<span role="status">{t('practice.status.loading')}…</span>}>
    <SharePanel {...props} />
  </Suspense>
}

const labels = {
  zh: '分享到社交平台',
  'zh-Hant': '分享到社群平台',
  en: 'Share on social',
  ko: 'SNS에 공유',
  ja: 'SNSでシェア',
  ru: 'Поделиться в соцсетях',
  es: 'Compartir en redes',
  pt: 'Compartilhar nas redes',
  de: 'In sozialen Medien teilen',
  fr: 'Partager sur les réseaux',
}

export function SocialButton(props: ShareContent) {
  const { language } = useI18n()
  const [open, setOpen] = useState(false)
  return <>
    <button className="social-launch" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Share2 size={18} />{labels[language]}
    </button>
    {open && <SocialDialog {...props} close={() => setOpen(false)} />}
  </>
}
