import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Eye, PencilLine } from 'lucide-react';
import type { CommentItem, CommentReplyTarget } from '../types';

export type CommentDraft = Pick<CommentItem, 'stance' | 'content' | 'dupeName' | 'dupePrice'>;

interface PostCommentBarProps {
  open: boolean;
  replyTarget?: CommentReplyTarget;
  onOpenChange: (open: boolean) => void;
  watched: boolean;
  watchCount: number;
  onToggleWatch: () => void;
  onSend: (draft: CommentDraft) => void;
}

export function PostCommentBar({ open, replyTarget, onOpenChange, watched, watchCount, onToggleWatch, onSend }: PostCommentBarProps) {
  const [postText, setPostText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const content = replyTarget ? replyDrafts[replyTarget.messageId] ?? '' : postText;
  function setContent(value: string) {
    if (replyTarget) setReplyDrafts(previous => ({ ...previous, [replyTarget.messageId]: value }));
    else setPostText(value);
  }
  const [stance, setStance] = useState<CommentItem['stance']>('skip');
  const [dupeName, setDupeName] = useState('');
  const [dupePrice, setDupePrice] = useState('');
  const layer = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (!open || !layer.current) return;
    const overlay = layer.current;
    const viewport = window.visualViewport;
    function alignWithKeyboard() {
      if (!viewport) return;
      const rect = overlay.getBoundingClientRect();
      const scale = rect.height / overlay.offsetHeight || 1;
      const covered = Math.max(0, rect.bottom - viewport.offsetTop - viewport.height) / scale;
      overlay.style.setProperty('--keyboard-inset', covered + 'px');
    }
    alignWithKeyboard();
    const editor = input.current!;
    editor.focus({ preventScroll: true });
    // Some mobile keyboards deliver the action as beforeinput without an Enter keydown.
    let allowLineBreak = false;
    function handleEnter(event: KeyboardEvent) {
      allowLineBreak = event.shiftKey || event.isComposing || event.keyCode === 229;
      if (event.key === 'Enter' && !allowLineBreak) {
        event.preventDefault();
        editor.form?.requestSubmit();
      }
    }
    function handleLineBreak(event: InputEvent) {
      if (event.inputType !== 'insertLineBreak' && event.inputType !== 'insertParagraph') return;
      if (!allowLineBreak && !event.isComposing && event.cancelable) {
        event.preventDefault();
        editor.form?.requestSubmit();
      }
      allowLineBreak = false;
    }
    function resetEnterModifier() {
      allowLineBreak = false;
    }
    editor.addEventListener('keyup', resetEnterModifier);
    editor.addEventListener('compositionend', resetEnterModifier);
    editor.addEventListener('keydown', handleEnter);
    editor.addEventListener('beforeinput', handleLineBreak);
    viewport?.addEventListener('resize', alignWithKeyboard);
    viewport?.addEventListener('scroll', alignWithKeyboard);
    return () => {
      editor.removeEventListener('keyup', resetEnterModifier);
      editor.removeEventListener('compositionend', resetEnterModifier);
      editor.removeEventListener('keydown', handleEnter);
      editor.removeEventListener('beforeinput', handleLineBreak);
      viewport?.removeEventListener('resize', alignWithKeyboard);
      viewport?.removeEventListener('scroll', alignWithKeyboard);
    };
  }, [open]);

  function dismiss() {
    flushSync(() => onOpenChange(false));
    trigger.current?.focus({ preventScroll: true });
  }

  function send() {
    if (!content.trim()) return;
    onSend({
      content: content.trim(), stance,
      dupeName: stance === 'dupe' ? dupeName.trim() || undefined : undefined,
      dupePrice: stance === 'dupe' && dupePrice ? Number(dupePrice) : undefined,
    });
    setContent('');
    if (!replyTarget) {
      setStance('skip');
      setDupeName('');
      setDupePrice('');
    }
    dismiss();
  }

  if (!open) return (
    <div className="absolute inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-black/5 bg-white px-4 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
      <button ref={trigger} onClick={() => onOpenChange(true)} aria-haspopup="dialog"
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#F5F5F7] px-4 text-[#646A78] detail-action text-left">
        <PencilLine size={17} className="shrink-0" /><span className="truncate">{content || '评一句…'}</span>
      </button>
      <button onClick={onToggleWatch} aria-pressed={watched}
        className="flex h-11 shrink-0 items-center gap-1.5 rounded-full px-2 detail-action font-semibold tabular-nums">
        <Eye size={20} aria-hidden="true"
          className={watched ? 'text-black fill-current [&>circle]:stroke-white' : undefined} />
        {watched ? '已插眼' : '插眼'} {watchCount}
      </button>
    </div>
  );

  return (
    <div ref={layer} className="absolute inset-0 z-50">
      <div aria-hidden="true" onMouseDown={e => e.preventDefault()} onClick={dismiss} className="absolute inset-0 bg-black/15 sm:bg-transparent" />
      <form role="dialog" aria-modal="true" aria-label={replyTarget ? `回复 ${replyTarget.author}` : "发表评论"}
        onSubmit={e => { e.preventDefault(); send(); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
          if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
          if (e.key === 'Tab') {
            const fields = e.currentTarget.querySelectorAll<HTMLElement>('textarea, input, button:not(:disabled)');
            const first = fields[0], last = fields[fields.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          }
        }}
        className="absolute inset-x-0 bottom-[var(--keyboard-inset,0px)] max-h-[calc(100%-var(--keyboard-inset,0px))] overflow-y-auto rounded-t-[22px] bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(17,19,24,0.08)]">
        <textarea ref={input} rows={2} value={content} aria-label="评论内容" placeholder={replyTarget ? `回复 @${replyTarget.author}…` : "评一句…"} enterKeyHint="send"
          onChange={e => setContent(e.target.value)}
          className="block h-[calc(2lh+1.5rem)] w-full resize-none overflow-y-auto overscroll-y-contain rounded-[16px] bg-[#F5F5F7] px-3.5 py-3 text-[16px] leading-snug outline-none" />
        {!replyTarget && stance === 'dupe' && <div className="mt-2 flex gap-2">
          <input value={dupeName} onChange={e => setDupeName(e.target.value)} aria-label="平替名" placeholder="平替名"
            className="min-w-0 flex-1 rounded-xl bg-[#F5F5F7] px-3 py-2 text-[16px]" />
          <input type="number" step="any" value={dupePrice} onChange={e => setDupePrice(e.target.value)} aria-label="平替价格" placeholder="¥"
            className="w-24 rounded-xl bg-[#F5F5F7] px-3 py-2 text-[16px]" />
        </div>}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold">
          {!replyTarget && <div className="flex items-center gap-1">
            {(['skip', 'buy', 'dupe'] as const).map(s => (
              <button key={s} type="button" aria-pressed={stance === s} onClick={() => setStance(s)}
                onMouseDown={e => e.preventDefault()}
                className="rounded-full px-2.5 py-2 text-[#646A78] aria-pressed:bg-[#F0F0F4] aria-pressed:text-[#111318]">
                {s === 'skip' ? '拆' : s === 'buy' ? '准' : '平替'}
              </button>
            ))}
          </div>}
          <div className="ml-auto flex gap-1.5">
            <button type="button" onClick={dismiss} className="rounded-full border border-black/10 px-3 py-2">取消</button>
            <button type="submit" onMouseDown={e => e.preventDefault()} disabled={!content.trim()} className="rounded-full bg-[#111318] px-4 py-2 text-white disabled:opacity-30">发送</button>
          </div>
        </div>
      </form>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--keyboard-inset,0px)] bg-white" />
    </div>
  );
}
