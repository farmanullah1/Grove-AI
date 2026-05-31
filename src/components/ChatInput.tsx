import React, { useRef, useEffect, useState } from "react";
import { Send, CornerDownLeft, Trash2, Mic, MicOff, AlertCircle, Bold, Italic, Code, List, Volume2, VolumeX } from "lucide-react";

interface ChatInputProps {
  input: string;
  onChangeInput: (text: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
  disabled: boolean;
  canClear: boolean;
  voiceVolume: number;
  setVoiceVolume: (volume: number) => void;
}

export function ChatInput({
  input,
  onChangeInput,
  onSubmit,
  onClear,
  disabled,
  canClear,
  voiceVolume,
  setVoiceVolume,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [micError, setMicError] = useState<string | null>(null);

  // Keep input value fresh in ref to avoid SpeechRecognition closure issues
  const inputRef = useRef(input);
  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // Handle SpeechRecognition configuration on mount
  useEffect(() => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      const rec = new SpeechRecognitionClass();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          const currentText = inputRef.current;
          const separator = currentText && !currentText.endsWith(" ") ? " " : "";
          onChangeInput(currentText + separator + finalTranscript);
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setMicError("Microphone permission denied.");
        } else {
          setMicError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setRecognition(rec);
    }
  }, [onChangeInput]);

  // Clean active speech listeners on unmount
  useEffect(() => {
    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [recognition]);

  const toggleListening = () => {
    if (!recognition) {
      setMicError("Speech recognition is not supported in this browser design.");
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setMicError(null);
      try {
        recognition.start();
        setIsListening(true);
      } catch (err: any) {
        console.error("Start speech failed:", err);
        setMicError("Unable to access microphone. Please confirm browser access.");
      }
    }
  };

  // Auto-resize textarea to fit text length
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !disabled) {
        // Trigger submit
        const form = textareaRef.current?.form;
        if (form) {
          form.requestSubmit();
        }
      }
    }
  };

  const insertMarkdown = (syntaxType: "bold" | "italic" | "code" | "list") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;
    const selectedText = value.substring(start, end);

    let replacement = "";
    let prefix = "";
    let suffix = "";

    switch (syntaxType) {
      case "bold":
        prefix = "**";
        suffix = "**";
        replacement = prefix + (selectedText || "bold text") + suffix;
        break;
      case "italic":
        prefix = "*";
        suffix = "*";
        replacement = prefix + (selectedText || "italicized text") + suffix;
        break;
      case "code":
        if (selectedText.includes("\n")) {
          prefix = "```\n";
          suffix = "\n```";
        } else {
          prefix = "`";
          suffix = "`";
        }
        replacement = prefix + (selectedText || "code") + suffix;
        break;
      case "list":
        prefix = "\n- ";
        suffix = "";
        replacement = prefix + (selectedText || "list item") + suffix;
        break;
    }

    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChangeInput(newValue);

    // Focus & select after state update
    setTimeout(() => {
      textarea.focus();
      const selectionStart = start + prefix.length;
      const selectionEnd = selectionStart + (selectedText || (syntaxType === "bold" ? "bold text" : syntaxType === "italic" ? "italicized text" : syntaxType === "code" ? "code" : "list item")).length;
      textarea.setSelectionRange(selectionStart, selectionEnd);
    }, 50);
  };

  return (
    <div className="border-t border-[#D9D9CF] bg-[#F5F5F0] px-3 sm:px-4 py-4 sm:py-5 shrink-0">
      <div className="max-w-3xl mx-auto">
        {micError && (
          <div className="mb-3 flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="flex-1">{micError}</span>
            <button 
              onClick={() => setMicError(null)}
              className="px-1.5 py-0.5 rounded-md hover:bg-red-100 cursor-pointer text-red-500 hover:text-red-800"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
          {/* Action buttons row on mobile, side-by-side on desktop */}
          <div className="flex gap-2 shrink-0 justify-between sm:justify-start">
            {canClear && (
              <button
                type="button"
                id="clear-chat-btn"
                onClick={onClear}
                className="p-3 sm:p-3.5 rounded-2xl border border-[#D9D9CF] bg-white hover:bg-[#E9E9E0] hover:text-[#E2725B] text-[#9A9A8B] transition-all duration-300 shadow-xs cursor-pointer focus:outline-hidden"
                title="Clear meditation history"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}

            {/* Dictation Voice Input Toggle Button */}
            <button
              type="button"
              id="voice-input-btn"
              onClick={toggleListening}
              className={`p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 shadow-xs cursor-pointer focus:outline-hidden flex items-center justify-center flex-1 sm:flex-initial ${
                isListening
                  ? "bg-[#E2725B] border-[#E2725B] text-white animate-pulse"
                  : "bg-white border-[#D9D9CF] text-[#8A9A5B] hover:bg-[#E9E9E0]/40"
              }`}
              title={isListening ? "Listening... Click to pause" : "Dictate your thoughts"}
            >
              {isListening ? <Mic className="h-5 w-5 mr-1 sm:mr-0 inline" /> : <MicOff className="h-5 w-5 mr-1 sm:mr-0 inline" />}
              <span className="sm:hidden text-xs font-semibold uppercase tracking-wider">
                {isListening ? "Listening" : "Dictate"}
              </span>
            </button>

            {/* TTS Loudness Control Slider */}
            <div className="flex items-center gap-2 border border-[#D9D9CF] bg-white rounded-2xl px-3 py-1.5 sm:py-2 shadow-xs shrink-0 select-none" title="Adjust voice reading (TTS) playback loudness">
              {voiceVolume === 0 ? (
                <VolumeX className="h-4 w-4 shrink-0 text-[#E2725B]" />
              ) : (
                <Volume2 className="h-4 w-4 shrink-0 text-[#8A9A5B]" />
              )}
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-[#9A9A8B] uppercase tracking-wider leading-none mb-1">Vol</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={voiceVolume}
                  onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                  className="w-12 sm:w-16 accent-[#8A9A5B] cursor-pointer h-1 bg-[#D9D9CF]/30 rounded-lg appearance-none"
                />
              </div>
              <span className="text-[9px] font-mono text-[#4A4A3F] font-bold min-w-[24px] text-right">
                {Math.round(voiceVolume * 100)}%
              </span>
            </div>
          </div>

          {/* Interactive Textarea Workspace with Markdown floating toolbar */}
          <div className="relative flex-1 flex flex-col rounded-3xl border border-[#D9D9CF] bg-white shadow-inner focus-within:ring-2 focus-within:ring-[#8A9A5B]/30 transition-all duration-300">
            {/* Formatting Toolbar */}
            <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[#F0F0EB] bg-[#FBFBFA] rounded-t-3xl">
              <span className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-wider mr-2 select-none">Format:</span>
              <button
                type="button"
                onClick={() => insertMarkdown("bold")}
                className="p-1 rounded-md text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#E9E9E0]/50 transition-colors cursor-pointer"
                title="Bold (**text**)"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("italic")}
                className="p-1 rounded-md text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#E9E9E0]/50 transition-colors cursor-pointer"
                title="Italic (*text*)"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("code")}
                className="p-1 rounded-md text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#E9E9E0]/50 transition-colors cursor-pointer"
                title="Code block (`code` or ```)"
              >
                <Code className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("list")}
                className="p-1 rounded-md text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#E9E9E0]/50 transition-colors cursor-pointer"
                title="Bullet List (- item)"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="relative flex-1 flex">
              <textarea
                ref={textareaRef}
                id="chat-textarea"
                rows={1}
                value={input}
                onChange={(e) => onChangeInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                placeholder={disabled ? "Please wait..." : isListening ? "I'm listening... Speak clearly" : "Write your thoughts... (Enter to send, Shift+Enter for new line)"}
                className="w-full pl-5 pr-14 py-3.5 bg-transparent border-0 text-[#4A4A3F] placeholder-[#B9B9AF] font-sans text-xs md:text-sm lg:text-base focus:outline-hidden resize-none max-h-[160px] min-h-[50px]"
              />

              {/* Speech Dictation Active Waveform Graphics */}
              {isListening && (
                <div className="absolute right-3.5 bottom-3.5 flex items-center gap-[3px] bg-[#FFEFEA] border border-[#E2725B]/30 px-2.5 py-1 rounded-full z-15 shadow-xs select-none">
                  <span className="text-[8px] font-bold text-[#E2725B] uppercase tracking-widest mr-1.5 animate-pulse">Live mic</span>
                  <span className="w-[3px] h-3 bg-[#E2725B]/80 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                  <span className="w-[3px] h-4.5 bg-[#E2725B] rounded-full animate-bounce" style={{ animationDelay: "0.25s" }} />
                  <span className="w-[3px] h-2 bg-[#E2725B]/70 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }} />
                  <span className="w-[3px] h-3.5 bg-[#E2725B]/90 rounded-full animate-bounce" style={{ animationDelay: "0.55s" }} />
                </div>
              )}

              {/* Desktop prompt hint */}
              {!isListening && (
                <div className="absolute right-4.5 bottom-3.5 hidden md:flex items-center gap-1 text-[10px] text-[#9A9A8B] pointer-events-none select-none font-bold uppercase tracking-wider">
                  <span>Send</span>
                  <CornerDownLeft className="h-3 w-3 text-[#9A9A8B]" />
                </div>
              )}
            </div>
          </div>

          {/* Submit/Send Button */}
          <button
            type="submit"
            id="send-message-btn"
            disabled={disabled || !input.trim()}
            className="px-5 py-3.5 rounded-2xl bg-[#8A9A5B] text-white hover:bg-[#78884F] disabled:bg-[#E9E9E0] disabled:text-[#B9B9AF] border-b-2 disabled:border-b-0 border-[#708048] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer flex items-center justify-center shrink-0 w-full sm:w-auto font-sans text-xs font-bold uppercase tracking-wider hover:-translate-y-0.5 active:translate-y-0"
          >
            <Send className="h-4 w-4 mr-2 inline" />
            <span>Send Message</span>
          </button>
        </form>
        <p className="text-center mt-4 text-[9px] text-[#9A9A8B] uppercase tracking-[0.2em] font-medium font-sans">
          Rooted in mindful technology • 2026
        </p>
      </div>
    </div>
  );
}
