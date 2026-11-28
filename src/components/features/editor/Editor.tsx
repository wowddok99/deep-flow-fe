"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import type { Editor as TiptapEditor } from '@tiptap/core'
import { useEffect, useMemo, useCallback, useRef, useState } from 'react'
import { imagesApi } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { createEditorExtensions } from './extensions/createEditorExtensions'
import { tryPasteMarkdown } from './extensions/markdownPaste'
import { EditorBubbleMenu } from './EditorBubbleMenu'

interface EditorProps {
  initialContent?: any
  title: string
  onChangeTitle: (title: string) => void
  onSave: (content: any) => void
}

export function Editor({ initialContent, title, onChangeTitle, onSave }: EditorProps) {
  const [isUploading, setIsUploading] = useState(false)
  const editorRef = useRef<TiptapEditor | null>(null)

  const extensions = useMemo(() => createEditorExtensions({ editable: true }), [])

  const uploadAndInsertImages = useCallback(async (files: File[], editorInstance: TiptapEditor | null) => {
    if (!editorInstance || files.length === 0) return

    const imageFiles = files.filter((f) => f.type.startsWith('image/'))
    if (imageFiles.length === 0) return

    setIsUploading(true)
    try {
      const urls = await imagesApi.upload(imageFiles, () => useAuthStore.getState().accessToken)
      urls.forEach((url) => {
        editorInstance.chain().focus().setImage({ src: url }).run()
      })
    } catch (e) {
      console.error('이미지 업로드 실패', e)
    } finally {
      setIsUploading(false)
    }
  }, [])

  const editor = useEditor({
    extensions,
    content: initialContent || '',
    editorProps: {
      attributes: {
        class:
          'tiptap focus:outline-none max-w-none min-h-[50vh] px-4 py-2 [&>*:first-child]:mt-0',
      },
      handleDrop: (_view, event, _slice, moved) => {
        if (moved || !event.dataTransfer?.files?.length) return false
        const files = Array.from(event.dataTransfer.files)
        const imageFiles = files.filter((f) => f.type.startsWith('image/'))
        if (imageFiles.length === 0) return false

        event.preventDefault()
        uploadAndInsertImages(imageFiles, editorRef.current)
        return true
      },
      handlePaste: (_view, event) => {
        const items = event.clipboardData?.items
        if (items) {
          const imageFiles: File[] = []
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.startsWith('image/')) {
              const file = items[i].getAsFile()
              if (file) imageFiles.push(file)
            }
          }

          if (imageFiles.length > 0) {
            event.preventDefault()
            uploadAndInsertImages(imageFiles, editorRef.current)
            return true
          }
        }

        return tryPasteMarkdown(editorRef.current, event)
      },
    },
    onUpdate: ({ editor: ed }) => {
      onSave(ed.getJSON())
    },
    immediatelyRender: false,
  })

  useEffect(() => {
    editorRef.current = editor
  }, [editor])

  // Update content if initialContent changes from outside (e.g. switching sessions)
  useEffect(() => {
    if (editor && initialContent) {
      const currentContent = editor.getJSON()
      const isSame = JSON.stringify(currentContent) === JSON.stringify(initialContent)

      if (!isSame) {
        editor.commands.setContent(initialContent)
      }
    }
  }, [initialContent, editor])

  // Custom Key handler to override Focus Trap
  // Using Capture phase to ensure we intercept before Radix UI Focus Trap
  const handleKeyDownCapture = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      e.stopPropagation()

      if (!editor) return

      if (editor.isActive('table')) {
        if (e.shiftKey) {
          editor.commands.goToPreviousCell()
        } else {
          editor.commands.goToNextCell()
        }
        return
      }

      if (e.shiftKey) {
        if (editor.can().liftListItem('listItem')) {
          editor.commands.liftListItem('listItem')
          return
        }
        if (editor.can().liftListItem('taskItem')) {
          editor.commands.liftListItem('taskItem')
          return
        }
        return
      }

      if (editor.can().sinkListItem('listItem')) {
        editor.commands.sinkListItem('listItem')
        return
      }
      if (editor.can().sinkListItem('taskItem')) {
        editor.commands.sinkListItem('taskItem')
        return
      }

      if (editor.state.selection.empty) {
        editor.commands.insertContent('    ')
      }
    }
  }

  return (
    <div className="flex flex-col flex-1 w-full max-w-none">
      <input
        type="text"
        value={title}
        onChange={(e) => onChangeTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            editor?.commands.focus()
          }
        }}
        placeholder="제목"
        className="text-4xl font-bold bg-transparent border-none outline-none px-4 pt-2 pb-2 w-full placeholder:text-muted-foreground/50"
      />

      {isUploading && (
        <div className="mx-4 mb-1 text-xs text-muted-foreground">이미지 업로드 중...</div>
      )}

      {/* Use onKeyDownCapture to handle event in capture phase */}
      <div onKeyDownCapture={handleKeyDownCapture} className="flex-1 w-full">
        {editor && <EditorBubbleMenu editor={editor} />}
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  )
}
