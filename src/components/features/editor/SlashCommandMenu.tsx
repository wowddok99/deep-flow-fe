"use client"

import { useEffect, useRef, useState } from 'react'
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code2,
  Minus,
  Table,
  Lightbulb,
  ChevronRight,
  Sigma,
} from 'lucide-react'
import type { SlashCommandItem, SlashCommandState } from './extensions/SlashCommand'

const ICON_MAP: Record<SlashCommandItem['icon'], React.ReactNode> = {
  h1: <Heading1 className="h-4 w-4" />,
  h2: <Heading2 className="h-4 w-4" />,
  h3: <Heading3 className="h-4 w-4" />,
  bullet: <List className="h-4 w-4" />,
  ordered: <ListOrdered className="h-4 w-4" />,
  task: <CheckSquare className="h-4 w-4" />,
  quote: <Quote className="h-4 w-4" />,
  code: <Code2 className="h-4 w-4" />,
  divider: <Minus className="h-4 w-4" />,
  table: <Table className="h-4 w-4" />,
  callout: <Lightbulb className="h-4 w-4" />,
  toggle: <ChevronRight className="h-4 w-4" />,
  mathBlock: <Sigma className="h-4 w-4" />,
  mathInline: <Sigma className="h-3.5 w-3.5" />,
}

interface SlashCommandMenuProps {
  state: SlashCommandState
  containerRef: React.RefObject<HTMLDivElement | null>
  onClose: () => void
}

export function SlashCommandMenu({ state, containerRef, onClose }: SlashCommandMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSelectedIndex(0)
  }, [state.query, state.open])

  useEffect(() => {
    if (!state.open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (state.items.length === 0) {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        }
        return
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % state.items.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + state.items.length) % state.items.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const item = state.items[selectedIndex]
        if (item && state.command) {
          state.command(item)
        }
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [state, selectedIndex, onClose])

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-slash-idx="${selectedIndex}"]`)
    if (activeEl instanceof HTMLElement) {
      activeEl.scrollIntoView({ block: 'nearest' })
    }
  }, [selectedIndex])

  if (!state.open || !state.clientRect || !containerRef.current) return null

  const rect = state.clientRect()
  if (!rect) return null

  const containerRect = containerRef.current.getBoundingClientRect()
  const menuHeight = 280
  const menuWidth = 264
  const spaceBelow = window.innerHeight - rect.bottom
  const top =
    spaceBelow >= menuHeight + 12
      ? rect.bottom - containerRect.top + 6
      : Math.max(0, rect.top - containerRect.top - menuHeight - 6)
  const maxLeft = Math.max(8, containerRect.width - menuWidth - 8)
  const left = Math.min(Math.max(8, rect.left - containerRect.left), maxLeft)

  return (
    <div
      ref={listRef}
      style={{ position: 'absolute', top, left, width: menuWidth, maxHeight: menuHeight }}
      className="z-50 overflow-y-auto rounded-lg border border-border bg-popover p-1.5 shadow-xl text-popover-foreground"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        블록 삽입
      </div>

      {state.items.length === 0 ? (
        <div className="px-2 py-4 text-center text-xs text-muted-foreground">
          일치하는 블록이 없습니다
        </div>
      ) : (
        state.items.map((item, index) => {
          const isSelected = index === selectedIndex
          return (
            <button
              key={item.id}
              type="button"
              data-slash-idx={index}
              onMouseEnter={() => setSelectedIndex(index)}
              onClick={() => state.command?.(item)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors cursor-pointer ${
                isSelected ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/60'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-background text-foreground/80">
                {ICON_MAP[item.icon]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium">{item.title}</div>
                <div className="truncate text-[11px] text-muted-foreground">{item.description}</div>
              </div>
            </button>
          )
        })
      )}
    </div>
  )
}
