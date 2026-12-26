import React from 'react'
import './syntax.css'
// Color tokens as plain React text.
const tokens =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:const|let|var|for|of|in|while|if|else|return|break|continue|function|new|throw|typeof|switch|case|default)\b|\b(?:true|false|null|undefined|\d+\.?\d*)\b|\b[a-zA-Z_$][\w$]*(?=\s*\())/g
export default function Highlight({ code }) {
  return code.split(tokens).map((part, i) => {
    if (!(i % 2)) return part
    const kind = part.startsWith('/')
      ? 'comment'
      : /^["']/.test(part)
        ? 'string'
        : /^(true|false|null|undefined|\d)/.test(part)
          ? 'value'
          : /^(const|let|var|for|of|in|while|if|else|return|break|continue|function|new|throw|typeof|switch|case|default)$/.test(
                part,
              )
            ? 'keyword'
            : 'call'
    return (
      <span className={'token-' + kind} key={i}>
        {part}
      </span>
    )
  })
}
