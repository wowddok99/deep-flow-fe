"use client"

import { useEffect, useMemo, useState } from 'react'
import katex from 'katex'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export interface MathDialogState {
  open: boolean
  mode: 'inline' | 'block'
  initialLatex: string
  editPos: number | null
}

interface MathEditDialogProps {
  state: MathDialogState
  onClose: () => void
  onSubmit: (latex: string) => void
  onDelete?: () => void
}

export function MathEditDialog({ state, onClose, onSubmit, onDelete }: MathEditDialogProps) {
  const [latex, setLatex] = useState(state.initialLatex)

  useEffect(() => {
    if (state.open) {
      setLatex(state.initialLatex)
    }
  }, [state.open, state.initialLatex])

  const previewHtml = useMemo(() => {
    if (!latex.trim()) return ''
    try {
      return katex.renderToString(latex, {
        displayMode: state.mode === 'block',
        throwOnError: false,
      })
    } catch {
      return ''
    }
  }, [latex, state.mode])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!latex.trim()) {
      onDelete?.()
      onClose()
      return
    }
    onSubmit(latex.trim())
    onClose()
  }

  return (
    <Dialog open={state.open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {state.editPos !== null ? '수식 수정' : state.mode === 'block' ? '수식 블록 삽입' : '인라인 수식 삽입'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">LaTeX 수식</label>
            <textarea
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault()
                  handleSave(e)
                }
              }}
              placeholder={state.mode === 'block' ? '\\sum_{i=1}^{n} x_i = \\frac{n(n+1)}{2}' : 'E = mc^2'}
              rows={state.mode === 'block' ? 3 : 2}
              autoFocus
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="min-h-[56px] rounded-md border border-border/60 bg-muted/30 p-3 flex items-center justify-center overflow-x-auto">
            {previewHtml ? (
              <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
            ) : (
              <span className="text-xs text-muted-foreground">수식 미리보기가 여기에 표시됩니다</span>
            )}
          </div>

          <DialogFooter className="flex items-center justify-between sm:justify-between">
            <div>
              {state.editPos !== null && onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive cursor-pointer"
                  onClick={() => {
                    onDelete()
                    onClose()
                  }}
                >
                  삭제
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} className="cursor-pointer">
                취소
              </Button>
              <Button type="submit" size="sm" className="cursor-pointer">
                {state.editPos !== null ? '적용' : '삽입'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
