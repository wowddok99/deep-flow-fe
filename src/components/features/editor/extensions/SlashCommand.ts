import { Extension, type Editor, type Range } from '@tiptap/core'
import { PluginKey } from '@tiptap/pm/state'
import Suggestion, { type SuggestionOptions } from '@tiptap/suggestion'

const slashCommandPluginKey = new PluginKey('slashCommand')

export interface SlashCommandItem {
  id: string
  title: string
  description: string
  keywords: string[]
  icon:
    | 'h1'
    | 'h2'
    | 'h3'
    | 'bullet'
    | 'ordered'
    | 'task'
    | 'quote'
    | 'code'
    | 'divider'
    | 'table'
    | 'callout'
    | 'toggle'
    | 'mathBlock'
    | 'mathInline'
  command: (ctx: { editor: Editor; range: Range; openMathDialog?: (mode: 'inline' | 'block') => void }) => void
}

export interface SlashCommandState {
  open: boolean
  query: string
  items: SlashCommandItem[]
  clientRect: (() => DOMRect | null) | null
  command: ((item: SlashCommandItem) => void) | null
}

/**
 * 한글 IME 조합 중 range.to 가 stale 해져 잔여 문자가 남는 문제를 방지하기 위해
 * range.to 부터 현재 단락 끝까지 비공백 문자를 스캔해 함께 삭제한다.
 */
function deleteSlashQueryRange(editor: Editor, range: Range) {
  const { state } = editor
  const $to = state.doc.resolve(Math.min(range.to, state.doc.content.size))
  const parentEnd = $to.end()
  let endPos = range.to
  while (endPos < parentEnd) {
    const ch = state.doc.textBetween(endPos, endPos + 1, '\n', '\n')
    if (!ch || /\s/.test(ch)) break
    endPos++
  }
  editor.chain().focus().deleteRange({ from: range.from, to: endPos }).run()
}

export const SLASH_COMMAND_ITEMS: SlashCommandItem[] = [
  {
    id: 'h1',
    title: '제목 1',
    description: '큰 섹션 제목',
    keywords: ['h1', 'heading1', '제목', '제목1', '대제목'],
    icon: 'h1',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().setHeading({ level: 1 }).run()
    },
  },
  {
    id: 'h2',
    title: '제목 2',
    description: '중간 섹션 제목',
    keywords: ['h2', 'heading2', '제목', '제목2', '중제목'],
    icon: 'h2',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().setHeading({ level: 2 }).run()
    },
  },
  {
    id: 'h3',
    title: '제목 3',
    description: '작은 섹션 제목',
    keywords: ['h3', 'heading3', '제목', '제목3', '소제목'],
    icon: 'h3',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().setHeading({ level: 3 }).run()
    },
  },
  {
    id: 'bullet',
    title: '글머리 기호 목록',
    description: '간단한 불릿 리스트 생성',
    keywords: ['ul', 'bullet', 'list', '목록', '리스트', '불릿'],
    icon: 'bullet',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().toggleBulletList().run()
    },
  },
  {
    id: 'ordered',
    title: '번호 매기기 목록',
    description: '순서가 있는 번호 리스트 생성',
    keywords: ['ol', 'ordered', 'number', '번호', '숫자', '목록'],
    icon: 'ordered',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().toggleOrderedList().run()
    },
  },
  {
    id: 'task',
    title: '할 일 목록',
    description: '체크박스 투두 리스트',
    keywords: ['todo', 'task', 'checkbox', '체크', '할일', '투두'],
    icon: 'task',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().toggleTaskList().run()
    },
  },
  {
    id: 'toggle',
    title: '토글 목록',
    description: '접고 펼칠 수 있는 토글 블록',
    keywords: ['toggle', 'details', 'collapse', '토글', '접기'],
    icon: 'toggle',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().setDetails().run()
    },
  },
  {
    id: 'callout',
    title: '콜아웃',
    description: '핵심 내용을 강조하는 박스',
    keywords: ['callout', 'box', 'note', 'info', '콜아웃', '강조', '알림'],
    icon: 'callout',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().setCallout({ emoji: '💡', tone: 'default' }).run()
    },
  },
  {
    id: 'quote',
    title: '인용구',
    description: '문장이나 출처를 인용',
    keywords: ['quote', 'blockquote', '인용', '인용구'],
    icon: 'quote',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().toggleBlockquote().run()
    },
  },
  {
    id: 'code',
    title: '코드 블록',
    description: '문법 하이라이팅이 적용된 코드',
    keywords: ['code', 'codeblock', 'snippet', '코드', '코드블록'],
    icon: 'code',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().toggleCodeBlock().run()
    },
  },
  {
    id: 'table',
    title: '표 (Table)',
    description: '3×3 기본 표 삽입',
    keywords: ['table', 'grid', '표', '테이블'],
    icon: 'table',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
    },
  },
  {
    id: 'divider',
    title: '구분선',
    description: '섹션을 나누는 가로선',
    keywords: ['hr', 'divider', 'line', '구분선', '가로선'],
    icon: 'divider',
    command: ({ editor, range }) => {
      deleteSlashQueryRange(editor, range)
      editor.chain().focus().setHorizontalRule().run()
    },
  },
  {
    id: 'mathBlock',
    title: '수식 블록 (LaTeX)',
    description: '가운데 정렬된 블록 수식 삽입',
    keywords: ['math', 'latex', 'katex', 'formula', 'equation', '수식', '공식'],
    icon: 'mathBlock',
    command: ({ editor, range, openMathDialog }) => {
      deleteSlashQueryRange(editor, range)
      if (openMathDialog) {
        openMathDialog('block')
      } else {
        editor.chain().focus().insertBlockMath({ latex: 'E = mc^2' }).run()
      }
    },
  },
  {
    id: 'mathInline',
    title: '인라인 수식 (LaTeX)',
    description: '문장 안에 들어가는 수식 삽입',
    keywords: ['inline', 'math', 'latex', '인라인', '수식'],
    icon: 'mathInline',
    command: ({ editor, range, openMathDialog }) => {
      deleteSlashQueryRange(editor, range)
      if (openMathDialog) {
        openMathDialog('inline')
      } else {
        editor.chain().focus().insertInlineMath({ latex: 'a^2 + b^2 = c^2' }).run()
      }
    },
  },
]

export function filterSlashItems(query: string): SlashCommandItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return SLASH_COMMAND_ITEMS
  return SLASH_COMMAND_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.keywords.some((kw) => kw.toLowerCase().includes(q))
  )
}

export interface SlashCommandExtensionOptions {
  onStateChange?: (state: SlashCommandState) => void
  openMathDialog?: (mode: 'inline' | 'block') => void
}

export const SlashCommand = Extension.create<SlashCommandExtensionOptions>({
  name: 'slashCommand',

  addOptions() {
    return {
      onStateChange: undefined,
      openMathDialog: undefined,
    }
  },

  addProseMirrorPlugins() {
    const onStateChange = this.options.onStateChange
    const openMathDialog = this.options.openMathDialog

    const suggestionConfig: Omit<SuggestionOptions<SlashCommandItem>, 'editor'> = {
      pluginKey: slashCommandPluginKey,
      char: '/',
      startOfLine: false,
      allowSpaces: false,
      allow: ({ state }) => {
        // 코드 블록 내부에서는 슬래시 메뉴를 띄우지 않음
        const parentName = state.selection.$from.parent.type.name
        return parentName !== 'codeBlock'
      },
      items: ({ query }) => filterSlashItems(query),
      command: ({ editor, range, props }) => {
        props.command({ editor, range, openMathDialog })
      },
      render: () => ({
        onStart: (props) => {
          onStateChange?.({
            open: true,
            query: props.query,
            items: props.items,
            clientRect: props.clientRect ?? null,
            command: (item) => props.command(item),
          })
        },
        onUpdate: (props) => {
          onStateChange?.({
            open: true,
            query: props.query,
            items: props.items,
            clientRect: props.clientRect ?? null,
            command: (item) => props.command(item),
          })
        },
        onKeyDown: ({ event }) => {
          // ArrowUp/Down/Enter 는 SlashCommandMenu 의 window keydown 리스너가 처리,
          // Escape 는 @tiptap/suggestion 기본 exitSuggestion 이 동작하도록 false 반환
          if (['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) {
            return true
          }
          return false
        },
        onExit: () => {
          onStateChange?.({
            open: false,
            query: '',
            items: [],
            clientRect: null,
            command: null,
          })
        },
      }),
    }

    return [
      Suggestion({
        editor: this.editor,
        ...suggestionConfig,
      }),
    ]
  },
})
