import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ArrowLeft, MoveHorizontal } from 'lucide-react'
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
export const tones = [
  0, 1, 2, 3, 4, 5, 3, 4, 5, 2, 0, 3, 4, 1, 0, 1, 2, 3, 3, 0, 1, 4, 5, 2, 1, 0, 3, 4, 2, 5,
]

export function DataTable({ title, columns, rows }) {
  const wrapper = useRef(null)
  const [wide, mark] = useState(false)
  useEffect(() => {
    const node = wrapper.current
    const measure = () => mark(node.scrollWidth > node.clientWidth + 1)
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(node.querySelector('table'))
    return () => observer.disconnect()
  }, [])
  return (
    <>
      {wide && (
        <div className="scrollHint">
          <MoveHorizontal size={17} />
          Scroll sideways for more columns
        </div>
      )}
      <div
        className="scrollTable"
        ref={wrapper}
        tabIndex={wide ? 0 : undefined}
        role="region"
        aria-label={title}
      >
        <table aria-label={title} className={columns.length <= 4 ? 'shortTable' : ''}>
          <thead>
            <tr>
              {columns.map((name, k) => (
                <th key={k} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) =>
                  j === 0 ? (
                    <th scope="row" key={j}>
                      {String(x)}
                    </th>
                  ) : (
                    <td key={j}>{String(x)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
