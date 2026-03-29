import { useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = '内容を入力してください...',
  className,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value
    }
  }, [value])

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
    handleInput()
  }

  return (
    <div className={cn('rounded-md border', className)}>
      <div className="flex flex-wrap gap-1 border-b bg-muted/50 p-2">
        <button
          type="button"
          onClick={() => execCommand('bold')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="太字"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          onClick={() => execCommand('italic')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="斜体"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => execCommand('underline')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="下線"
        >
          <u>U</u>
        </button>
        <span className="mx-1 border-l" />
        <button
          type="button"
          onClick={() => execCommand('insertUnorderedList')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="箇条書き"
        >
          • リスト
        </button>
        <button
          type="button"
          onClick={() => execCommand('insertOrderedList')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="番号付きリスト"
        >
          1. リスト
        </button>
        <span className="mx-1 border-l" />
        <button
          type="button"
          onClick={() => execCommand('formatBlock', 'h2')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="見出し2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => execCommand('formatBlock', 'h3')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="見出し3"
        >
          H3
        </button>
        <button
          type="button"
          onClick={() => execCommand('formatBlock', 'p')}
          className="rounded px-2 py-1 text-sm hover:bg-accent"
          title="段落"
        >
          P
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="min-h-[200px] p-3 focus:outline-none prose prose-sm max-w-none"
        data-placeholder={placeholder}
        style={{
          minHeight: '200px',
        }}
      />
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
        }
      `}</style>
    </div>
  )
}
