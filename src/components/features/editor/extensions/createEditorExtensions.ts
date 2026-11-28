import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Highlight from '@tiptap/extension-highlight'
import { TableKit } from '@tiptap/extension-table'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { Extension, InputRule, type AnyExtension } from '@tiptap/core'
import { common, createLowlight } from 'lowlight'
import { ResizableImage } from '../ResizableImage'
import { CodeBlockView } from './CodeBlockView'

const lowlight = createLowlight(common)

const CustomCodeBlock = CodeBlockLowlight.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView)
  },
}).configure({
  lowlight,
  defaultLanguage: null,
})

/**
 * [텍스트](https://...) 마크다운 링크 타이핑 자동 변환 규칙
 */
const MarkdownLinkInputRule = Extension.create({
  name: 'markdownLinkInputRule',

  addInputRules() {
    return [
      new InputRule({
        find: /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/,
        handler: ({ state, range, match }) => {
          const [, text, href] = match
          const linkMark = state.schema.marks.link
          if (!linkMark || !text || !href) return
          state.tr.replaceWith(
            range.from,
            range.to,
            state.schema.text(text, [linkMark.create({ href })])
          )
        },
      }),
    ]
  },
})

/**
 * Editor.tsx(편집)와 ReadOnlyContent.tsx(공유 세션 읽기 전용)가
 * 동일한 마크다운(GFM 포함) 스키마를 공유하도록 생성하는 팩토리.
 */
export function createEditorExtensions(options: { editable: boolean }): AnyExtension[] {
  const { editable } = options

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
    TableKit.configure({
      table: {
        resizable: editable,
        HTMLAttributes: {
          class: 'editor-table',
        },
      },
    }),
    ResizableImage.configure({
      allowBase64: false,
      HTMLAttributes: {
        class: 'editor-image',
      },
    }),
  ]

  if (editable) {
    extensions.push(
      MarkdownLinkInputRule,
      Placeholder.configure({
        placeholder: '내용을 입력하세요',
      })
    )
  }

  return extensions
}
