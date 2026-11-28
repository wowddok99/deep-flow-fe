import { marked } from 'marked'
import type { Editor } from '@tiptap/core'

const MARKDOWN_PATTERNS: RegExp[] = [
  /^#{1,6}\s+\S/m,
  /^```[\w-]*\n[\s\S]*?```/m,
  /^\s*[-*+]\s+\S/m,
  /^\s*\d+\.\s+\S/m,
  /^\s*[-*+]\s+\[[ xX]\]\s+\S/m,
  /^>\s+\S/m,
  /^\|.+\|\s*\n\|[\s:|-]+\|/m,
  /^([-*_])\1{2,}\s*$/m,
  /\*\*[^*\n]+\*\*/,
  /~~[^~\n]+~~/,
  /\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)/,
]

export function looksLikeMarkdown(text: string): boolean {
  const trimmed = text.trim()
  if (!trimmed) return false
  return MARKDOWN_PATTERNS.some((pattern) => pattern.test(trimmed))
}

/**
 * marked 가 생성한 GFM 체크리스트 HTML(`<ul><li><input type="checkbox">...`)이나
 * `<li>[ ] ...</li>` 형태를 Tiptap TaskList / TaskItem 이 인식하는
 * `<ul data-type="taskList"><li data-type="taskItem" data-checked="...">` 포맷으로 변환한다.
 */
function normalizeTaskListsForTiptap(html: string): string {
  if (typeof DOMParser === 'undefined') return html

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const lists = Array.from(doc.querySelectorAll('ul'))

  for (const ul of lists) {
    const items = Array.from(ul.children).filter((el) => el.tagName === 'LI')
    if (items.length === 0) continue

    let hasTaskItem = false

    for (const li of items) {
      // Case 1: marked GFM output -> <li><input type="checkbox" disabled="" [checked=""]> ...</li>
      const firstInput = li.querySelector(':scope > input[type="checkbox"], :scope > p > input[type="checkbox"]')
      if (firstInput) {
        const checked = firstInput.hasAttribute('checked')
        firstInput.remove()
        li.setAttribute('data-type', 'taskItem')
        li.setAttribute('data-checked', checked ? 'true' : 'false')
        hasTaskItem = true
        continue
      }

      // Case 2: literal "[ ] " or "[x] " at start of <li>
      const textTarget = li.querySelector(':scope > p') || li
      const firstChild = textTarget.firstChild
      if (firstChild && firstChild.nodeType === Node.TEXT_NODE && firstChild.textContent) {
        const match = firstChild.textContent.match(/^\s*\[([ xX])\]\s+/)
        if (match) {
          const checked = match[1].toLowerCase() === 'x'
          firstChild.textContent = firstChild.textContent.slice(match[0].length)
          li.setAttribute('data-type', 'taskItem')
          li.setAttribute('data-checked', checked ? 'true' : 'false')
          hasTaskItem = true
        }
      }
    }

    if (hasTaskItem) {
      ul.setAttribute('data-type', 'taskList')
    }
  }

  return doc.body.innerHTML
}

/**
 * 클립보드의 순수 마크다운 텍스트를 HTML로 변환해 Tiptap 에디터에 삽입한다.
 * - 코드 블록 내부 붙여넣기나 이미 text/html이 포함된 복붙은 기본 동작을 유지한다.
 */
export function tryPasteMarkdown(editor: Editor | null, event: ClipboardEvent): boolean {
  if (!editor) return false
  if (editor.isActive('codeBlock')) return false

  const clipboardData = event.clipboardData
  if (!clipboardData) return false

  const html = clipboardData.getData('text/html')
  if (html && html.trim().length > 0) {
    // 웹페이지/ChatGPT 등에서 복사한 HTML 안에 체크리스트 형태가 있으면 Tiptap TaskList로 정규화
    if (/type=["']checkbox["']|<li[^>]*>(?:\s*<p[^>]*>)?\s*\[[ xX]\]\s+/i.test(html)) {
      event.preventDefault()
      editor.chain().focus().insertContent(normalizeTaskListsForTiptap(html)).run()
      return true
    }
    return false
  }

  const text = clipboardData.getData('text/plain')
  if (!text || !looksLikeMarkdown(text)) return false

  event.preventDefault()

  try {
    const rawHtml = marked.parse(text, {
      gfm: true,
      breaks: true,
      async: false,
    }) as string

    const parsedHtml = normalizeTaskListsForTiptap(rawHtml)
    editor.chain().focus().insertContent(parsedHtml).run()
    return true
  } catch (e) {
    console.error('마크다운 붙여넣기 변환 실패:', e)
    return false
  }
}
