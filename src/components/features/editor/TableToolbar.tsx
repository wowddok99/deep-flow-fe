"use client"

import { useEditorState } from '@tiptap/react'
import type { Editor } from '@tiptap/core'
import {
  ArrowUpFromLine,
  ArrowDownFromLine,
  ArrowLeftFromLine,
  ArrowRightFromLine,
  Trash2,
  Rows3,
  Columns3,
  TableProperties,
} from 'lucide-react'

interface TableToolbarProps {
  editor: Editor
}

export function TableToolbar({ editor }: TableToolbarProps) {
  const isTableActive = useEditorState({
    editor,
    selector: ({ editor: ed }) => ed.isActive('table'),
  })

  if (!isTableActive) return null

  return (
    <div
      className="sticky top-0 z-30 mx-4 mb-2 flex flex-wrap items-center gap-1 rounded-md border border-border bg-popover/95 px-2 py-1 text-xs shadow-sm backdrop-blur-sm"
      onMouseDown={(e) => e.preventDefault()}
    >
      <span className="mr-1 text-[11px] font-medium text-muted-foreground">표 편집</span>

      <ToolbarBtn
        onClick={() => editor.chain().focus().addRowBefore().run()}
        title="위에 행 추가"
      >
        <ArrowUpFromLine className="h-3.5 w-3.5" />
        <span>행 위</span>
      </ToolbarBtn>
      <ToolbarBtn
        onClick={() => editor.chain().focus().addRowAfter().run()}
        title="아래에 행 추가"
      >
        <ArrowDownFromLine className="h-3.5 w-3.5" />
        <span>행 아래</span>
      </ToolbarBtn>
      <ToolbarBtn
        onClick={() => editor.chain().focus().deleteRow().run()}
        title="현재 행 삭제"
      >
        <Rows3 className="h-3.5 w-3.5 text-destructive" />
        <span>행 삭제</span>
      </ToolbarBtn>

      <div className="mx-1 h-4 w-px bg-border" />

      <ToolbarBtn
        onClick={() => editor.chain().focus().addColumnBefore().run()}
        title="왼쪽에 열 추가"
      >
        <ArrowLeftFromLine className="h-3.5 w-3.5" />
        <span>열 좌</span>
      </ToolbarBtn>
      <ToolbarBtn
        onClick={() => editor.chain().focus().addColumnAfter().run()}
        title="오른쪽에 열 추가"
      >
        <ArrowRightFromLine className="h-3.5 w-3.5" />
        <span>열 우</span>
      </ToolbarBtn>
      <ToolbarBtn
        onClick={() => editor.chain().focus().deleteColumn().run()}
        title="현재 열 삭제"
      >
        <Columns3 className="h-3.5 w-3.5 text-destructive" />
        <span>열 삭제</span>
      </ToolbarBtn>

      <div className="mx-1 h-4 w-px bg-border" />

      <ToolbarBtn
        onClick={() => editor.chain().focus().toggleHeaderRow().run()}
        title="헤더 행 토글"
      >
        <TableProperties className="h-3.5 w-3.5" />
        <span>헤더</span>
      </ToolbarBtn>
      <ToolbarBtn
        onClick={() => editor.chain().focus().deleteTable().run()}
        title="표 전체 삭제"
        danger
      >
        <Trash2 className="h-3.5 w-3.5" />
      </ToolbarBtn>
    </div>
  )
}

function ToolbarBtn({
  onClick,
  title,
  danger,
  children,
}: {
  onClick: () => void
  title: string
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] transition-colors cursor-pointer ${
        danger
          ? 'text-destructive hover:bg-destructive/10'
          : 'text-foreground/80 hover:bg-accent hover:text-accent-foreground'
      }`}
    >
      {children}
    </button>
  )
}
