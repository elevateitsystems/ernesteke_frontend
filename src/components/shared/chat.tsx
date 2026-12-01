"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { Image as ImageIcon, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { sendMessage } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { chatActions, threadId } from "@/store/slices/chat";
import { QuoteCard } from "./quote-card";
import { EmptyState, Photo } from "./ui";

/** Message list and composer for one customer–provider conversation, seen from `side`. */
export function Conversation({
  providerId,
  customerId,
  side,
  className,
}: {
  providerId: string;
  customerId: string;
  side: "customer" | "provider";
  className?: string;
}) {
  const dispatch = useAppDispatch();
  const id = threadId(providerId, customerId);
  const thread = useAppSelector((s) => s.chat.threads.find((t) => t.id === id));
  const [text, setText] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const count = thread?.messages.length ?? 0;
  const unread = side === "customer" ? thread?.unreadCustomer : thread?.unreadProvider;

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [count, id]);

  useEffect(() => {
    if (unread) dispatch(chatActions.markRead({ id, side }));
  }, [dispatch, id, side, unread]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    dispatch(sendMessage({ providerId, customerId, from: side, text: text.trim() }));
    setText("");
  }

  function attach(files: FileList | null) {
    const picked = files?.[0];
    if (!picked?.type.startsWith("image/")) return;
    if (picked.size > 1_500_000) return toast.error("Choose an image smaller than 1.5 MB.");
    const reader = new FileReader();
    reader.onload = () => dispatch(sendMessage({ providerId, customerId, from: side, image: String(reader.result) }));
    reader.readAsDataURL(picked);
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-4" role="log" aria-label="Messages">
        {!count && <EmptyState icon={MessageCircle} title="Start the conversation" body="Describe the job or ask a question." />}
        {thread?.messages.map((m) => {
          const mine = m.from === side;
          return (
            <div key={m.id} className={cn("flex max-w-[82%] flex-col gap-1", mine ? "items-end self-end" : "items-start self-start")}>
              {m.text && (
                <p className={cn("rounded-[18px] px-4 py-2.5 text-[13px] leading-5 break-words whitespace-pre-wrap", mine ? "rounded-br-md bg-teal text-white" : "rounded-bl-md bg-white shadow-card")}>
                  {m.text}
                </p>
              )}
              {m.image && (
                <div className="relative h-[130px] w-[190px] overflow-hidden rounded-[16px]">
                  <Photo src={m.image} alt="Shared photo" sizes="190px" />
                </div>
              )}
              {m.quoteId && <QuoteCard quoteId={m.quoteId} side={side} />}
              <span className="text-[11px] text-subtle">{m.time}</span>
            </div>
          );
        })}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2.5 border-t border-line bg-white px-5 py-3 pb-safe">
        <Button variant="soft" size="icon" className="bg-surface text-gray" aria-label="Attach photo" onClick={() => file.current?.click()}>
          <ImageIcon />
        </Button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { attach(e.target.files); e.target.value = ""; }} />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          aria-label="Message"
          maxLength={1000}
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-offwhite px-4 text-[13px] outline-none placeholder:text-subtle focus:border-teal focus:shadow-focus"
        />
        <Button type="submit" variant="flat" size="icon" aria-label="Send message">
          <Send />
        </Button>
      </form>
    </div>
  );
}
