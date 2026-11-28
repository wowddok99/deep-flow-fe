"use client"

import { useEffect, useRef, useState } from 'react'
import type { Editor } from '@tiptap/core'
import { GripVertical } from 'lucide-react'

export const BLOCK_DRAG_MIME = 'application/x-deepflow-block'

interface BlockDragHandleProps {
  editor: Editor
  containerRef: React.RefObject<HTMLDivElement | null>
}

interface HoveredBlock {
  pos: number
  top: number
  height: number
}

/**
 * ProseMirror 최상위 블록 좌측에 노션 스타일 드래그 핸들(⋮⋮)을 띄워
 * 블록 단위 순서 변경(드래그 앤 드롭)을 지원하는 경량 컴포넌트.
 */
export function BlockDragHandle({ editor, containerRef }: BlockDragHandleProps) {
  const [hovered, setHovered] = useState<HoveredBlock | null>(null)
  const [dropLineTop, setDropLineTop] = useState<number | null>(null)
  const dragSourcePosRef = useRef<number | null>(null)
  const dropTargetIndexRef = useRef<number | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !editor.isEditable) return

    const resolveTopLevelBlock = (clientY: number) => {
      const dom = editor.view.dom
      const children = Array.from(dom.children) as HTMLElement[]
      const containerRect = container.getBoundingClientRect()

      for (let i = 0; i < children.length; i++) {
        const child = children[i]
        const rect = child.getBoundingClientRect()
        if (clientY >= rect.top - 4 && clientY <= rect.bottom + 4) {
          try {
            const pos = editor.view.posAtDOM(child, 0)
            const $pos = editor.state.doc.resolve(pos)
            const topPos = $pos.depth >= 1 ? $pos.before(1) : pos
            return {
              pos: topPos,
              index: i,
              top: rect.top - containerRect.top,
              bottom: rect.bottom - containerRect.top,
              height: rect.height,
            }
          } catch {
            return null
          }
        }
      }
      return null
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (dragSourcePosRef.current !== null) return
      const block = resolveTopLevelBlock(e.clientY)
      if (block) {
        setHovered({ pos: block.pos, top: block.top, height: block.height })
      }
    }

    const handleMouseLeave = () => {
      if (dragSourcePosRef.current === null) {
        setHovered(null)
      }
    }

    const handleDragOver = (e: DragEvent) => {
      if (dragSourcePosRef.current === null) return
      e.preventDefault()
      e.stopPropagation()
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'move'
      }

      const dom = editor.view.dom
      const children = Array.from(dom.children) as HTMLElement[]
      const containerRect = container.getBoundingClientRect()

      let targetIdx = children.length
      let lineY =
        children.length > 0
          ? children[children.length - 1].getBoundingClientRect().bottom - containerRect.top
          : 0

      for (let i = 0; i < children.length; i++) {
        const rect = children[i].getBoundingClientRect()
        const mid = rect.top + rect.height / 2
        if (e.clientY < mid) {
          targetIdx = i
          lineY = rect.top - containerRect.top
          break
        }
      }

      dropTargetIndexRef.current = targetIdx
      setDropLineTop(lineY)
    }

    const handleDrop = (e: DragEvent) => {
      const sourcePos = dragSourcePosRef.current
      const targetIdx = dropTargetIndexRef.current
      if (sourcePos === null) return

      // ProseMirror 기본 drop 핸들러가 텍스트를 삽입하지 못하도록 캡처 단계에서 완전 차단
      e.preventDefault()
      e.stopPropagation()

      dragSourcePosRef.current = null
      dropTargetIndexRef.current = null
      setDropLineTop(null)

      if (targetIdx === null) return

      const { state, view } = editor
      const { doc } = state
      const sourceNode = doc.nodeAt(sourcePos)
      if (!sourceNode) return

      const offsets: number[] = []
      let offset = 0
      for (let i = 0; i < doc.childCount; i++) {
        offsets.push(offset)
        offset += doc.child(i).nodeSize
      }

      const sourceIdx = offsets.indexOf(sourcePos)
      if (sourceIdx === -1) return
      if (targetIdx === sourceIdx || targetIdx === sourceIdx + 1) return

      const tr = state.tr
      const targetPos = targetIdx < offsets.length ? offsets[targetIdx] : doc.content.size

      if (targetPos > sourcePos) {
        tr.insert(targetPos, sourceNode)
        tr.delete(sourcePos, sourcePos + sourceNode.nodeSize)
      } else {
        tr.delete(sourcePos, sourcePos + sourceNode.nodeSize)
        tr.insert(targetPos, sourceNode)
      }

      view.dispatch(tr.scrollIntoView())
      editor.commands.focus()
    }

    const handleDragEnd = () => {
      dragSourcePosRef.current = null
      dropTargetIndexRef.current = null
      setDropLineTop(null)
    }

    container.addEventListener('mousemove', handleMouseMove)
    container.addEventListener('mouseleave', handleMouseLeave)
    container.addEventListener('dragover', handleDragOver, true)
    container.addEventListener('drop', handleDrop, true)
    window.addEventListener('dragend', handleDragEnd)

    return () => {
      container.removeEventListener('mousemove', handleMouseMove)
      container.removeEventListener('mouseleave', handleMouseLeave)
      container.removeEventListener('dragover', handleDragOver, true)
      container.removeEventListener('drop', handleDrop, true)
      window.removeEventListener('dragend', handleDragEnd)
    }
  }, [editor, containerRef])

  if (!editor.isEditable) return null

  return (
    <>
      {hovered && (
        <div
          draggable
          onDragStart={(e) => {
            dragSourcePosRef.current = hovered.pos
            e.dataTransfer.effectAllowed = 'move'
            // text/plain 대신 커스텀 MIME 만 설정해 브라우저/ProseMirror 텍스트 삽입 원천 차단
            e.dataTransfer.setData(BLOCK_DRAG_MIME, String(hovered.pos))
          }}
          style={{ top: hovered.top + Math.min(4, Math.max(0, (hovered.height - 22) / 2)) }}
          className="editor-drag-handle"
          title="드래그해서 블록 순서 이동"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </div>
      )}

      {dropLineTop !== null && (
        <div
          style={{ top: dropLineTop }}
          className="pointer-events-none absolute left-7 right-4 z-40 h-0.5 rounded-full bg-primary shadow-sm"
        />
      )}
    </>
  )
}
