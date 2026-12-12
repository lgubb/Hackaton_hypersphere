import { useMemo } from 'react'
import QRCode from 'qrcode'
import { Icon } from './Cards'
export function FormLink() {
  const url = import.meta.env.VITE_FORM_URL?.trim()
  const qr = useMemo(
    () =>
      url ? QRCode.create(url, { errorCorrectionLevel: 'M' }).modules : null,
    [url],
  )
  return (
    <div className="form-link">
      {qr && (
        <svg
          viewBox={`-4 -4 ${qr.size + 8} ${qr.size + 8}`}
          aria-label="QR code du formulaire"
          shapeRendering="crispEdges"
        >
          <rect
            x="-4"
            y="-4"
            width={qr.size + 8}
            height={qr.size + 8}
            fill="white"
          />
          <path
            d={Array.from(qr.data, (bit, i) =>
              bit ? `M${i % qr.size} ${Math.floor(i / qr.size)}h1v1h-1z` : '',
            ).join('')}
          />
        </svg>
      )}
      <span>
        Lien du formulaire
        <br />
        {url ? <a href={url}>{url}</a> : <i />}
      </span>
    </div>
  )
}
export function PrintAction() {
  return (
    <button className="print-button screen-only" onClick={() => window.print()}>
      <Icon name="print" />
      Imprimer
    </button>
  )
}
