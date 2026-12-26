import React, { useState } from 'react'
import { downloadFile } from './files.js'

export default function PdfDownload({ path, filename, children, styleName, linkClass, title }) {
  const [status, show] = useState('')
  async function download(e) {
    // Some engines bypass the service worker for a native download link.
    // Fetch the response in-page when the offline library is active.
    if (!navigator.serviceWorker?.controller || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (status === 'Preparing PDF…') return
    show('Preparing PDF…')
    try {
      const response = await fetch(path)
      if (!response.ok) throw Error()
      const file = await response.blob()
      if ((await file.slice(0, 5).text()) !== '%PDF-') throw Error()
      downloadFile(filename, file, 'application/pdf')
      show('')
    } catch {
      show('Reconnect or update your offline copy to get this PDF.')
    }
  }
  return (
    <div className={styleName}>
      <a className={linkClass} href={path} download={filename} onClick={download} title={title}>
        {children}
      </a>
      <span role="status">{status}</span>
    </div>
  )
}
