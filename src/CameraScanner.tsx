import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { FACE_COLORS, FACES } from './cube'
import type { Face } from './cube'
import { useI18n } from './i18n'
import {
  centersOverlap,
  classifyScannedFaces,
  classifyScannedFaces2x2,
  classifyScannedFaces4x4,
  classifyScannedFaces5x5,
  parseFace,
  sampleFace,
} from './parser'
import type { RgbSample } from './parser'
import './CameraScanner.css'

interface CameraScannerProps {
  onComplete: (state: string) => void
  onCancel: () => void
  onPaint?: () => void
  gridSize?: 2 | 3 | 4 | 5
}

const classify = {
  2: classifyScannedFaces2x2,
  3: classifyScannedFaces,
  4: classifyScannedFaces4x4,
  5: classifyScannedFaces5x5,
}

// The first row of each face in the unfolded net borders this neighbor.
const above: Record<Face, Face> = { U: 'B', R: 'U', F: 'U', D: 'F', L: 'U', B: 'U' }
const guideRatio = 0.8
const guidance = {
  en: { front: 'Face camera', top: 'Keep on top', retry: 'Try again', help: 'Check camera access for this site and close other apps using your camera.' },
  zh: { front: '朝向镜头', top: '朝上', retry: '重试', help: '请允许此网站使用相机，并关闭占用相机的其他应用。' },
  'zh-Hant': { front: '朝向鏡頭', top: '保持朝上', retry: '再試一次', help: '請允許此網站存取相機，並關閉其他正在使用相機的應用程式。' },
  ja: { front: 'カメラ側', top: '上に向ける面', retry: '再試行', help: 'このサイトでカメラを許可し、カメラを使用中の他のアプリを閉じてください。' },
  ko: { front: '카메라 쪽', top: '위쪽', retry: '다시 시도', help: '이 사이트의 카메라 접근을 허용하고 카메라를 사용하는 다른 앱을 닫아 주세요.' },
  ru: { front: 'К камере', top: 'Сверху', retry: 'Повторить', help: 'Разрешите доступ к камере для этого сайта и закройте другие приложения с камерой.' },
  es: { front: 'Hacia la cámara', top: 'Arriba', retry: 'Reintentar', help: 'Permite el acceso a la cámara para este sitio y cierra otras apps que la estén usando.' },
  pt: { front: 'Para a câmera', top: 'Para cima', retry: 'Tentar de novo', help: 'Permita o acesso à câmera neste site e feche outros apps que estejam usando a câmera.' },
  de: { front: 'Zur Kamera', top: 'Nach oben', retry: 'Nochmal', help: 'Erlaube dieser Website den Kamerazugriff und schließe andere Apps, die die Kamera nutzen.' },
  fr: { front: 'Face à la caméra', top: 'Au-dessus', retry: 'Réessayer', help: 'Autorisez la caméra pour ce site et fermez les autres applications qui l’utilisent.' },
}

const repeated = {
  en: 'That center looks like one you already captured. Check the center color and retake this face.',
  zh: '这个中心颜色和拍过的面太接近。请对照上方提示，避开反光后重拍这一面。',
  'zh-Hant': '這個中心塊的顏色與已掃描的面太接近，請避開反光並確認中心色後重拍這一面。',
  ja: '撮影済みの面と中心の色が似ています。中心の色を確認して撮り直してください。',
  ko: '이미 촬영한 면과 중앙 색이 비슷해요. 중앙 색을 확인하고 이 면을 다시 찍어 주세요.',
  ru: 'Этот центр похож на уже отсканированную грань. Проверь цвет центра и пересними грань без бликов.',
  es: 'Ese centro se parece a una cara que ya escaneaste. Comprueba el color del centro y repite la foto sin reflejos.',
  pt: 'Esse centro está parecido com uma face já escaneada. Confira a cor do centro e fotografe esta face novamente.',
  de: 'Dieser Mittelstein ähnelt einer bereits gescannten Seite. Prüfe die Farbe und nimm diese Seite neu auf.',
  fr: 'Ce centre ressemble à un centre déjà photographié. Vérifie la couleur et reprends cette face.',
}

export default function CameraScanner({ onComplete, onCancel, onPaint, gridSize = 3 }: CameraScannerProps) {
  const { t, language } = useI18n()
  const copy = guidance[language]
  const dialogRef = useRef<HTMLDialogElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shots, setShots] = useState<{ colors: Face[]; samples: RgbSample[] }[]>([])
  const [videoReady, setVideoReady] = useState(false)
  const targetFace = FACES[shots.length]

  useEffect(() => {
    const dialog = dialogRef.current!
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => dialog.close?.()
  }, [])

  useEffect(() => {
    if (unavailable) return
    let cancelled = false
    let stream: MediaStream | undefined
    const lostCamera = () => { if (!cancelled) setUnavailable(true) }
    const stop = () => stream?.getTracks().forEach(track => {
      track.removeEventListener?.('ended', lostCamera)
      track.stop()
    })
    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 720 }, height: { ideal: 720 } },
        })
        if (cancelled || !videoRef.current) return stop()
        stream.getTracks().forEach(track => track.addEventListener?.('ended', lostCamera))
        videoRef.current.srcObject = stream
      } catch {
        lostCamera()
      }
    }
    startCamera()
    return () => {
      cancelled = true
      stop()
    }
  }, [unavailable])

  function handleCapture() {
    const video = videoRef.current
    if (!video) return
    // object-fit: cover displays the centered square. Sample only the marked
    // region inside it so the outer sticker rows don't sample the background.
    const size = Math.round(Math.min(video.videoWidth, video.videoHeight) * guideRatio)
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!videoReady || video.readyState < 2 || size <= 0 || !ctx) {
      setError(t('camera.frameNotReady'))
      return
    }
    const startX = (video.videoWidth - size) / 2
    const startY = (video.videoHeight - size) / 2
    let img: ImageData
    try {
      ctx.drawImage(video, startX, startY, size, size, 0, 0, size, size)
      img = ctx.getImageData(0, 0, size, size)
    } catch {
      setError(t('camera.frameNotReady'))
      return
    }
    const samples = sampleFace(img, { gridSize })
    if (gridSize === 3 && centersOverlap([...shots.map(shot => shot.samples[4]), samples[4]])) {
      setError(repeated[language])
      return
    }
    setError(null)
    if (shots.length < FACES.length - 1) {
      setShots([...shots, { samples, colors: parseFace(img, { gridSize }) }])
      return
    }

    const allSamples = Object.fromEntries(FACES.map((face, i) => [face, shots[i]?.samples ?? samples]))
    const result = classify[gridSize](allSamples)
    if (result.ok) onComplete(result.state)
    else setError(result.reason)
  }

  function thumbnail(colors: (Face | null)[]) {
    return (
      <span className="face-thumb-grid" aria-hidden="true" style={{ '--grid-size': gridSize } as CSSProperties}>
        {colors.map((color, i) => (
          <span key={i} style={{ backgroundColor: color ? FACE_COLORS[color] : '#9faeae' }} />
        ))}
      </span>
    )
  }

  function faceCue(face: Face) {
    // Even cubes have no fixed center to identify a face by color.
    if (gridSize % 2 === 0) return <strong>{face} · {t(`face.name.${face}`)}</strong>
    const center = Math.floor(gridSize ** 2 / 2)
    return (
      <strong>
        {thumbnail(Array.from({ length: gridSize ** 2 }, (_, i) => i === center ? face : null))}
        {t(`face.color.${face}`)} · {face}
      </strong>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      className="camera-scanner"
      aria-label={t('camera.title')}
      onCancel={onCancel}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className="camera-header">
        <div>
          <strong>{t('camera.title')}</strong>
          <p>{t('camera.progress', { current: shots.length, total: FACES.length })}</p>
        </div>
        <button className="close-btn" aria-label={t('camera.close')} onClick={onCancel}>✕</button>
      </div>
      {unavailable ? (
        <div className="camera-controls">
          <strong role="alert">{t('camera.errorTitle')}</strong>
          <p className="camera-tip">{copy.help}</p>
          <div className="camera-actions">
            {onPaint && <button onClick={onPaint}>{t('mode.paint')}</button>}
            <button className="primary" onClick={() => {
              setUnavailable(false)
              setVideoReady(false)
              setError(null)
            }}>{copy.retry}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="face-thumbnails" aria-label={t('camera.faces')}>
            {FACES.map((face, idx) => (
              <div
                key={face}
                className={`face-thumb ${idx === shots.length ? 'active' : ''} ${shots[idx] ? 'done' : ''}`}
                title={`${face} ${t(`face.name.${face}`)}`}
                aria-current={idx === shots.length ? 'step' : undefined}
              >
                {shots[idx] && thumbnail(shots[idx].colors)}
                <span className="face-thumb-label">
                  <strong>{face}</strong>
                  {!shots[idx] && <small>{t(`face.name.${face}`)}</small>}
                </span>
              </div>
            ))}
          </div>
          <div className="camera-orientation" aria-live="polite">
            <span>{copy.front}{faceCue(targetFace)}</span>
            <span>{copy.top}{faceCue(above[targetFace])}</span>
          </div>
          <div className="camera-viewport">
            <video ref={videoRef} autoPlay playsInline muted onCanPlay={() => setVideoReady(true)}
              onError={() => setUnavailable(true)} />
            <div className="ar-overlay" aria-hidden="true">
              <div className="ar-grid" style={{ '--grid-size': gridSize, width: `${guideRatio * 100}%` } as CSSProperties}>
                {Array.from({ length: gridSize * gridSize }, (_, i) => <div key={i} className="ar-cell" />)}
              </div>
            </div>
          </div>
          <div className="camera-controls">
            {error ? <p role="alert">{error}</p> : <p className="camera-tip">{t('camera.tip')}</p>}
            <div className="camera-actions">
              <button disabled={!shots.length} onClick={() => {
                setShots(shots.slice(0, -1))
                setError(null)
              }}>{t('camera.undo')}</button>
              <button className="primary" disabled={!videoReady} onClick={handleCapture}>
                {videoReady ? t('camera.capture', { face: targetFace }) : t('camera.loading')}
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
