import { marked } from 'marked'
import type { Editor } from '@tiptap/core'

const MARKDOWN_PATTERNS: RegExp[] = [
  /^#{1,6}\s+\S/m, // Headings
  /^```[\w-]*\n[\s\S]*?```/m, // Fenced code block
  /^\s*[-*+]\s+\S/m, // Unordered list
  /^\s*\d+\.\s+\S/m, // Ordered list
  /^\s*-\s+\[[ xX]\]\s+\S/m, // Task list
  /^>\s+\S/m, // Blockquote
  /^\|.+\|\s*\n\|[\s:|-]+\|/m, // Markdown table
  /^([-*_])\1{2,}\s*$/m, // Horizontal rule
  /\*\*[^*\n]+\*\*/, // Bold
  /~~[^~\n]+~~/, // Strikethrough
  /\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)/, // Markdown link
]

export function looksLikeMarkdown(text: string): boolean {
  const trimmed = text.trim()
  if (!trimmed) return false
  return MARKDOWN_PATTERNS.some((pattern) => pattern.test(trimmed))
}

/**
 * 클립보드의 순수 마크다운 텍스트를 HTML로 변환해 Tiptap 에디터에 삽입한다.
 * - text/html 이 이미 있거나, 코드 블록 내부에 붙여넣는 경우에는 false 를 반환해 기본 동작에 맡긴다.
 */
export function tryPasteMarkdown(editor: Editor | null, event: ClipboardEvent): boolean {
  if (!editor) return false

  // 코드 블록 내부에서는 마크다운 변환 없이 원문 그대로 붙여넣기
  if (editor.isActive('codeBlock')) return false

  const clipboardData = event.clipboardData
  if (!clipboardData) return false

  // 이미 리치 HTML이 포함된 붙여넣기(예: 웹페이지/노션 복사)는 Tiptap 기본 HTML 파서에 위임
  const html = clipboardData.getData('text/html')
  if (html && html.trim().length > 0) return false

  const text = clipboardData.getData('text/plain')
  if (!text || !looksLikeMarkdown(text)) return false

  event.preventDefault()

  try {
    const parsedHtml = marked.parse(text, {
      gfm: true,
      breaks: true,
      async: false,
    }) as string

    editor.chain().focus().insertContent(parsedHtml).run()
    return true
  } catch (e) {
    console.error('마크다운 붙여넣기 변환 실패:', e)
    return false
  }
}
