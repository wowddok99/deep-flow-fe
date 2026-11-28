import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { CalloutView } from './CalloutView'

export type CalloutTone = 'default' | 'info' | 'warning' | 'success' | 'danger'

export interface CalloutAttributes {
  emoji: string
  tone: CalloutTone
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (attrs?: Partial<CalloutAttributes>) => ReturnType
      toggleCallout: (attrs?: Partial<CalloutAttributes>) => ReturnType
    }
  }
}

export const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      emoji: {
        default: '💡',
        parseHTML: (el) => el.getAttribute('data-emoji') || '💡',
        renderHTML: (attrs) => ({ 'data-emoji': attrs.emoji }),
      },
      tone: {
        default: 'default' as CalloutTone,
        parseHTML: (el) => (el.getAttribute('data-tone') as CalloutTone) || 'default',
        renderHTML: (attrs) => ({ 'data-tone': attrs.tone }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'callout', class: 'editor-callout' }),
      0,
    ]
  },

  addCommands() {
    return {
      setCallout:
        (attrs) =>
        ({ commands }) => {
          return commands.wrapIn(this.name, attrs)
        },
      toggleCallout:
        (attrs) =>
        ({ commands }) => {
          return commands.toggleWrap(this.name, attrs)
        },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutView)
  },
})
