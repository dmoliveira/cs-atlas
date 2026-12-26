import React, { createContext, useContext } from 'react'
import { ArrowLeft } from 'lucide-react'
export const Study = createContext(null)
export const useStudy = () => useContext(Study)
export const href = (key) => '#/' + key
export function Back({ path = '', children = 'Home' }) {
  return (
    <a className="back" href={href(path)}>
      <ArrowLeft size={17} />
      {children}
    </a>
  )
}
export function Heading({ tag, title, desc, children }) {
  return (
    <div className="heading">
      <div>
        {tag && <div className="eyebrow">{tag}</div>}
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      {children}
    </div>
  )
}
export function Art({ n }) {
  return (
    <div
      aria-hidden="true"
      className="art"
      style={{ backgroundPosition: (n % 3) * 50 + '% ' + (n % 6 >= 3 ? 100 : 0) + '%' }}
      data-sheet={Math.floor(n / 6)}
    />
  )
}
export const tones = [0, 1, 2, 3, 4, 5, 3, 4, 5, 2, 0, 3, 4, 1, 0, 1, 2, 3, 3, 0, 1, 4, 5, 2]
