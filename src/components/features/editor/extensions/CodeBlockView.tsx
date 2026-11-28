"use client"

import { NodeViewWrapper, NodeViewContent, type NodeViewProps } from '@tiptap/react'
import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

const LANGUAGES = [
  { value: '', label: 'Plain text' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'sql', label: 'SQL' },
  { value: 'bash', label: 'Bash' },
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'xml', label: 'HTML / XML' },
  { value: 'css', label: 'CSS' },
  { value: 'markdown', label: 'Markdown' },
]

const LANGUAGE_ALIASES: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  py: 'python',
  kt: 'kotlin',
  rs: 'rust',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  yml: 'yaml',
  html: 'xml',
  md: 'markdown',
}

export function CodeBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const rawLang: string = (node.attrs.language || '').toLowerCase()
  const language: string = LANGUAGE_ALIASES[rawLang] ?? rawLang
  const isEditable = editor.isEditable
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(node.textContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <NodeViewWrapper className="editor-code-block group relative my-3">
      <div
        className="flex items-center justify-between px-3 py-1.5 border-b border-border/60 text-xs text-muted-foreground select-none"
        contentEditable={false}
      >
        {isEditable ? (
          <select
            value={LANGUAGES.some((l) => l.value === language) ? language : ''}
            onChange={(e) => updateAttributes({ language: e.target.value || null })}
            className="bg-transparent text-xs text-muted-foreground hover:text-foreground focus:outline-none cursor-pointer"
            aria-label="코드 언어 선택"
          >
            {LANGUAGES.map((lang) => (
              <option
                key={lang.value || 'plain'}
                value={lang.value}
                className="bg-popover text-popover-foreground"
              >
                {lang.label}
              </option>
            ))}
          </select>
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-wider">
            {LANGUAGES.find((l) => l.value === language)?.label || language || 'Plain text'}
          </span>
        )}

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors cursor-pointer"
          title="코드 복사"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-500" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="editor-code-pre">
        <NodeViewContent as="div" className={`hljs ${language ? `language-${language}` : ''}`} />
      </pre>
    </NodeViewWrapper>
  )
}
