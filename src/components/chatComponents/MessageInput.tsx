import {
    memo,
    useState,
    useCallback,
    useRef,
    useEffect,
} from "react";

interface MessageInputProps {
    onSend: (text: string) => void;
    isSending: boolean;
    isClosed: boolean;
    disabled: boolean;
}

const MAX_ROWS = 5;

const MessageInput = memo(function MessageInput({
    onSend,
    isSending,
    isClosed,
    disabled,
}: MessageInputProps) {
    const [text, setText] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea up to MAX_ROWS
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = "auto";
        const lineHeight = parseInt(getComputedStyle(el).lineHeight) || 20;
        const maxH = lineHeight * MAX_ROWS + 24; // + padding
        el.style.height = Math.min(el.scrollHeight, maxH) + "px";
    }, [text]);

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLTextAreaElement>) => setText(e.target.value),
        [],
    );

    const handleSend = useCallback(() => {
        const trimmed = text.trim();
        if (!trimmed || isSending || disabled || isClosed) return;
        onSend(trimmed);
        setText("");
        // Reset height
        if (textareaRef.current) textareaRef.current.style.height = "auto";
    }, [text, isSending, disabled, isClosed, onSend]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
            }
        },
        [handleSend],
    );

    const isEmpty = !text.trim();
    const isDisabled = disabled || isClosed || isSending;

    return (
        <div className="px-4 py-3 bg-white border-t border-snow-soft flex items-end gap-3 shrink-0">
            {/* Textarea */}
            <div className="flex-1 relative">
                <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    disabled={isDisabled}
                    placeholder={
                        isClosed
                            ? "This chat has been closed by admin."
                            : "Type a message… (Enter to send)"
                    }
                    className="w-full resize-none px-4 py-2.5 rounded-2xl border border-snow-soft bg-snow
            text-sm text-primary-navy placeholder:text-primary-soft
            outline-none focus:border-primary focus:ring-2 focus:ring-primary/10
            focus:bg-white transition-all duration-150
            disabled:opacity-50 disabled:cursor-not-allowed
            leading-relaxed overflow-y-auto"
                    style={{ minHeight: 44, maxHeight: 120 }}
                />
            </div>

            {/* Send button */}
            <button
                type="button"
                onClick={handleSend}
                disabled={isEmpty || isDisabled}
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-150
          bg-gradient-to-br from-primary-dark to-primary text-white shadow-sm
          hover:opacity-90 active:scale-95
          disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100"
                aria-label="Send message"
            >
                {isSending ? (
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M22 2L11 13"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <path
                            d="M22 2L15 22L11 13L2 9L22 2Z"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}
            </button>
        </div>
    );
});

export default MessageInput;