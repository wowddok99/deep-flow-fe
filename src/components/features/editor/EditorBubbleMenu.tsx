"use client"

import { useEditorState } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import type { Editor } from '@tiptap/core'
import type { EditorState } from '@tiptap/pm/state'
import { useState } from 'react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Highlighter,
  Link2,
  Unlink,
  Check,
  X,
} from 'lucide-react'

const HIGHLIGHT_COLORS = [
  { label: '노랑', value: '#fef08a' },
  { label: '초록', value: '#bbf7d0' },
  { label: '파랑', value: '#bfdbfe' },
  { label: '분홍', value: '#fbcfe8' },
  { label: '보라', value: '#ddd6fe' },
]

/**
 * BubbleMenu 의 shouldShow 참조가 매 렌더마다 바뀌면 Tiptap v3 내부 useEffect 가
 * updateOptions 트랜잭션을 반복 dispatch 하므로 모듈 레벨 상수 함수로 고정한다.
 */
function shouldShowBubbleMenu({
  editor,
  state,
}: {
  editor: Editor
  state: EditorState
}) {
  if (!editor.isEditable) return false
  if (state.selection.empty) return false
  if (editor.isActive('codeBlock') || editor.isActive('image')) return false
  return true
}

interface EditorBubbleMenuProps {
  editor: Editor
}

export function EditorBubbleMenu({ editor }: EditorBubbleMenuProps) {
  const [linkMode, setLinkMode] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [highlightOpen, setHighlightOpen] = useState(false)

  const activeState = useEditorState({
    editor,
    selector: ({ editor: ed }) => ({
      bold: ed.isActive('bold'),
      italic: ed.isActive('italic'),
      underline: ed.isActive('underline'),
      strike: ed.isActive('strike'),
      code: ed.isActive('code'),
      highlight: ed.isActive('highlight'),
      link: ed.isActive('link'),
    }),
  })

  const openLinkInput = () => {
    const previousUrl = editor.getAttributes('link').href || ''
    setLinkUrl(previousUrl)
    setHighlightOpen(false)
    setLinkMode(true)
  }

  const applyLink = () => {
    const trimmed = linkUrl.trim()
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
      editor.chain().focus().extendMarkRange('link').setLink({ href: normalized }).run()
    }
    setLinkMode(false)
    setLinkUrl('')
  }

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={shouldShowBubbleMenu}
      className="z-50 flex items-center gap-0.5 rounded-lg border border-border bg-popover p-1 shadow-xl text-popover-foreground"
    >
      {linkMode ? (
        <div className="flex items-center gap-1 px-1">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              } else if (e.key === 'Escape') {
                e.preventDefault()
                setLinkMode(false)
              }
            }}
            placeholder="https://..."
            autoFocus
            className="h-7 w-48 rounded bg-muted/60 px-2 text-xs outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          <button
            type="button"
            onClick={applyLink}
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent cursor-pointer"
            title="링크 적용"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLinkMode(false)}
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent cursor-pointer"
            title="취소"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          <BubbleButton
            active={activeState.bold}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="굵게 (Cmd+B)"
          >
            <Bold className="h-3.5 w-3.5" />
          </BubbleButton>
          <BubbleButton
            active={activeState.italic}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="기울임 (Cmd+I)"
          >
            <Italic className="h-3.5 w-3.5" />
          </BubbleButton>
          <BubbleButton
            active={activeState.underline}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="밑줄 (Cmd+U)"
          >
            <Underline className="h-3.5 w-3.5" />
          </BubbleButton>
          <BubbleButton
            active={activeState.strike}
            onClick={() => editor.chain().focus().toggleStrike().run()}
            title="취소선"
          >
            <Strikethrough className="h-3.5 w-3.5" />
          </BubbleButton>
          <BubbleButton
            active={activeState.code}
            onClick={() => editor.chain().focus().toggleCode().run()}
            title="인라인 코드"
          >
            <Code className="h-3.5 w-3.5" />
          </BubbleButton>

          <div className="mx-0.5 h-4 w-px bg-border" />

          <div className="relative">
            <BubbleButton
              active={activeState.highlight}
              onClick={() => setHighlightOpen((prev) => !prev)}
              title="형광펜"
            >
              <Highlighter className="h-3.5 w-3.5" />
            </BubbleButton>

            {highlightOpen && (
              <div className="absolute left-1/2 top-9 -translate-x-1/2 flex items-center gap-1 rounded-md border border-border bg-popover p-1.5 shadow-lg">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => {
                      editor.chain().focus().toggleHighlight({ color: c.value }).run()
                      setHighlightOpen(false)
                    }}
                    className="h-5 w-5 rounded-full border border-black/15 hover:scale-110 transition-transform cursor-pointer"
                    style={{ backgroundColor: c.value }}
                  />
                ))}
                <button
                  type="button"
                  title="형광펜 제거"
                  onClick={() => {
                    editor.chain().focus().unsetHighlight().run()
                    setHighlightOpen(false)
                  }}
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-border text-[10px] text-muted-foreground hover:bg-accent cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          <BubbleButton
            active={activeState.link}
            onClick={openLinkInput}
            title="링크 삽입/수정"
          >
            <Link2 className="h-3.5 w-3.5" />
          </BubbleButton>

          {activeState.link && (
            <BubbleButton
              active={false}
              onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}
              title="링크 제거"
            >
              <Unlink className="h-3.5 w-3.5" />
            </BubbleButton>
          )}
        </>
      )}
    </BubbleMenu>
  )
}

function BubbleButton({
  active,
  onClick,
  title,
  children,
}: {
  active: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault()
      }}
      onClick={onClick}
      title={title}
      className={`flex h-7 w-7 items-center justify-center rounded transition-colors cursor-pointer ${
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-popover-foreground hover:bg-accent hover:text-accent-foreground'
      }`}
    >
      {children}
    </button>
  )
}
