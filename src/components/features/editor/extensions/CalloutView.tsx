"use client"

import { NodeViewWrapper, NodeViewContent, type NodeViewProps } from '@tiptap/react'
import { useState, useRef, useEffect } from 'react'
import type { CalloutTone } from './Callout'

const TONE_OPTIONS: { value: CalloutTone; label: string; emoji: string; swatch: string }[] = [
  { value: 'default', label: '기본', emoji: '💡', swatch: 'bg-zinc-400' },
  { value: 'info', label: '정보', emoji: 'ℹ️', swatch: 'bg-blue-500' },
  { value: 'success', label: '팁', emoji: '✅', swatch: 'bg-emerald-500' },
  { value: 'warning', label: '주의', emoji: '⚠️', swatch: 'bg-amber-500' },
  { value: 'danger', label: '경고', emoji: '🚨', swatch: 'bg-rose-500' },
]

const QUICK_EMOJIS = ['💡', '📌', 'ℹ️', '✅', '⚠️', '🚨', '🔥', '📝', '🎯', '✨']

export function CalloutView({ node, updateAttributes, editor }: NodeViewProps) {
  const emoji: string = node.attrs.emoji || '💡'
  const tone: CalloutTone = node.attrs.tone || 'default'
  const isEditable = editor.isEditable

  const [pickerOpen, setPickerOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pickerOpen) return
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [pickerOpen])

  return (
    <NodeViewWrapper
      className={`editor-callout editor-callout--${tone}`}
      data-type="callout"
      data-tone={tone}
    >
      <div className="relative shrink-0 select-none" contentEditable={false} ref={pickerRef}>
        {isEditable ? (
          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            title="아이콘 및 색상 변경"
            className="flex h-7 w-7 items-center justify-center rounded-md text-base hover:bg-foreground/10 transition-colors cursor-pointer"
          >
            {emoji}
          </button>
        ) : (
          <span className="flex h-7 w-7 items-center justify-center text-base">{emoji}</span>
        )}

        {isEditable && pickerOpen && (
          <div className="absolute left-0 top-8 z-50 w-56 rounded-lg border border-border bg-popover p-2.5 shadow-lg text-popover-foreground">
            <div className="text-[11px] font-medium text-muted-foreground mb-1.5">아이콘</div>
            <div className="grid grid-cols-5 gap-1 mb-2.5">
              {QUICK_EMOJIS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    updateAttributes({ emoji: item })
                    setPickerOpen(false)
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded hover:bg-accent text-base cursor-pointer ${
                    emoji === item ? 'bg-accent ring-1 ring-ring' : ''
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="text-[11px] font-medium text-muted-foreground mb-1.5">배경 톤</div>
            <div className="flex items-center gap-1.5">
              {TONE_OPTIONS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    updateAttributes({ tone: t.value, emoji: t.emoji })
                    setPickerOpen(false)
                  }}
                  title={t.label}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] hover:bg-accent cursor-pointer ${
                    tone === t.value ? 'bg-accent font-semibold' : 'text-muted-foreground'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${t.swatch}`} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <NodeViewContent className="editor-callout-content flex-1 min-w-0" />
    </NodeViewWrapper>
  )
}
