'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

interface AudioPlayerProps {
  contentRef: React.RefObject<HTMLElement | null>;
}

export function AudioPlayer({ contentRef }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isSupported, setIsSupported] = useState(true);
  const [currentSentence, setCurrentSentence] = useState('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const sentencesRef = useRef<string[]>([]);
  const sentenceIndexRef = useRef(0);
  const charsRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.speechSynthesis) {
      setIsSupported(false);
    }
  }, []);

  const extractSentences = useCallback(() => {
    if (!contentRef.current) return [];
    const text = contentRef.current.innerText || contentRef.current.textContent || '';
    return text
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(Boolean);
  }, [contentRef]);

  const stop = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    utteranceRef.current = null;
    setCurrentSentence('');
  }, []);

  const speakSentence = useCallback((sentences: string[], index: number) => {
    if (typeof window === 'undefined' || index >= sentences.length) {
      setIsPlaying(false);
      setCurrentSentence('');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    utterance.rate = speed;
    utterance.lang = 'vi-VN';

    utterance.onstart = () => {
      setCurrentSentence(sentences[index]);
    };

    utterance.onend = () => {
      sentenceIndexRef.current = index + 1;
      speakSentence(sentences, index + 1);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [speed]);

  const play = useCallback(() => {
    const sentences = extractSentences();
    if (sentences.length === 0) return;
    sentencesRef.current = sentences;

    if (utteranceRef.current && window.speechSynthesis.speaking) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      return;
    }

    sentenceIndexRef.current = 0;
    speakSentence(sentences, 0);
    setIsPlaying(true);
  }, [extractSentences, speakSentence]);

  const pause = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis.pause();
    setIsPlaying(false);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  if (!isSupported) {
    return (
      <div className="p-4 text-sm text-text-secondary text-center">
        Trình duyệt không hỗ trợ đọc
      </div>
    );
  }

  return (
    <div className="border border-border rounded-radius-lg overflow-hidden bg-bg-card">
      <div className="p-4 space-y-3">
        <p className="text-xs font-medium text-text-secondary">Đọc to</p>

        {currentSentence && (
          <p className="text-xs text-accent italic leading-relaxed line-clamp-2">
            &ldquo;{currentSentence}&rdquo;
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={togglePlayPause}
            className="flex items-center justify-center size-10 rounded-full bg-accent text-white hover:bg-accent-hover transition-colors"
            title={isPlaying ? 'Tạm dừng' : 'Đọc'}
          >
            {isPlaying ? (
              <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            onClick={stop}
            disabled={!utteranceRef.current}
            className="flex items-center justify-center size-10 rounded-full border border-border text-text-secondary hover:text-text hover:bg-accent-light transition-colors disabled:opacity-30"
            title="Dừng"
          >
            <svg className="size-5" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          </button>

          <div className="ml-auto">
            <select
              value={speed}
              onChange={e => setSpeed(Number(e.target.value))}
              className="px-2 py-1 text-xs bg-bg text-text border border-border rounded-radius outline-none focus:border-accent"
            >
              {SPEEDS.map(s => (
                <option key={s} value={s}>{s}x</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
