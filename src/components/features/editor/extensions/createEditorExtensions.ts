import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Highlight from '@tiptap/extension-highlight'
import { TableKit } from '@tiptap/extension-table'
import { Details, DetailsSummary, DetailsContent } from '@tiptap/extension-details'
import { Mathematics } from '@tiptap/extension-mathematics'
import { ReactNodeViewRenderer } from '@tiptap/react'
import type { AnyExtension } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { common, createLowlight } from 'lowlight'
import { ResizableImage } from '../ResizableImage'
import { Callout } from './Callout'
import { CodeBlockView } from './CodeBlockView'
import { SlashCommand, type SlashCommandState } from './SlashCommand'

const lowlight = createLowlight(common)

const CustomCodeBlock = CodeBlockLowlight.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView)
  },
}).configure({
  lowlight,
  defaultLanguage: null,
})

export interface CreateEditorExtensionsOptions {
  editable: boolean
  onSlashStateChange?: (state: SlashCommandState) => void
  openMathDialog?: (mode: 'inline' | 'block') => void
  onMathClick?: (type: 'inline' | 'block', node: ProseMirrorNode, pos: number) => void
}

/**
 * Editor.tsx(편집)와 ReadOnlyContent.tsx(공유 세션 읽기 전용)가
 * 완전히 동일한 노드 스키마를 공유하도록 생성하는 팩토리.
 */
export function createEditorExtensions(options: CreateEditorExtensionsOptions): AnyExtension[] {
  const { editable, onSlashStateChange, openMathDialog, onMathClick } = options

  const extensions: AnyExtension[] = [
    StarterKit.configure({
      codeBlock: false,
      bulletList: {
        keepMarks: true,
        keepAttributes: false,
      },
      orderedList: {
        keepMarks: true,
        keepAttributes: false,
      },
      link: {
        openOnClick: !editable,
        autolink: true,
        defaultProtocol: 'https',
        HTMLAttributes: {
          class: 'editor-link',
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      },
    }),
    CustomCodeBlock,
    Highlight.configure({
      multicolor: true,
    }),
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    ResizableImage.configure({
      allowBase64: false,
      HTMLAttributes: {
        class: 'editor-image',
      },
    }),
    TableKit.configure({
      table: {
        resizable: editable,
        HTMLAttributes: {
          class: 'editor-table',
        },
      },
    }),
    Callout,
    Details.configure({
      persist: true,
      HTMLAttributes: {
        class: 'editor-details',
      },
    }),
    DetailsSummary,
    DetailsContent,
    Mathematics.configure({
      katexOptions: {
        throwOnError: false,
      },
      inlineOptions: {
        onClick: editable
          ? (node, pos) => onMathClick?.('inline', node, pos)
          : undefined,
      },
      blockOptions: {
        onClick: editable
          ? (node, pos) => onMathClick?.('block', node, pos)
          : undefined,
      },
    }),
  ]

  if (editable) {
    extensions.push(
      Placeholder.configure({
        placeholder: "내용을 입력하세요 ('/'로 블록 추가)",
      }),
      SlashCommand.configure({
        onStateChange: onSlashStateChange,
        openMathDialog,
      })
    )
  }

  return extensions
}
