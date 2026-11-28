"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import * as React from 'react'
import { createEditorExtensions } from './extensions/createEditorExtensions'

interface ReadOnlyContentProps {
  content: object | null
}

/**
 * Tiptap content 를 읽기 전용으로 렌더 — 공유 세션 상세 페이지 본문용.
 * Editor 와 동일한 createEditorExtensions 를 사용해 작성자 시각과 동일하게 보이도록 한다.
 */
export function ReadOnlyContent({ content }: ReadOnlyContentProps) {
  const extensions = React.useMemo(
    () => createEditorExtensions({ editable: false }),
    []
  )

  const editor = useEditor({
    extensions,
    content: content || '',
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'tiptap max-w-none [&>*:first-child]:mt-0 px-4 py-2',
      },
    },
  })

  React.useEffect(() => {
    if (editor && content) {
      editor.commands.setContent(content as object)
    }
  }, [editor, content])

  if (!content) return <p className="text-sm text-muted-foreground italic">본문이 비어있어요</p>

  return <EditorContent editor={editor} />
}
