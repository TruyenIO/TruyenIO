'use client';

import { useState, useRef, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';

interface TxtUploadZoneProps {
  onFileParsed: (fileName: string, content: string) => void;
}

export function TxtUploadZone({ onFileParsed }: TxtUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number>(0);
  const [content, setContent] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.txt')) return;
    setFileName(file.name);
    setFileSize(file.size);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setContent(text);
      onFileParsed(file.name, text);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleClick = () => inputRef.current?.click();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    setFileName(null);
    setFileSize(0);
    setContent(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".txt"
        className="hidden"
        onChange={handleInputChange}
      />

      {!fileName ? (
        <div
          className={`border-2 border-dashed rounded-radius-lg p-10 text-center cursor-pointer transition-colors ${
            dragOver ? 'border-accent bg-accent-light' : 'border-border hover:border-accent'
          }`}
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="text-3xl mb-3">📄</div>
          <p className="text-sm font-medium text-text mb-1">Kéo thả file .txt vào đây</p>
          <p className="text-xs text-text-tertiary">hoặc click để chọn file</p>
        </div>
      ) : (
        <div className="bg-bg-card border border-border rounded-radius-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">📄</span>
            <div>
              <p className="text-sm font-medium text-text">{fileName}</p>
              <p className="text-xs text-text-tertiary">{formatSize(fileSize)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={handleClear}>
              Bỏ chọn
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
