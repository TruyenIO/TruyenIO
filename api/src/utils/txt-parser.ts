export interface ParsedChapter {
  chapter_number: number;
  title: string;
  content: string;
  word_count: number;
}

export function parseTxtChapters(content: string): ParsedChapter[] {
  const chapterRegex = /^ch(ư|u)ơ?ng\s+(\d+)\s*(?::\s*(.*))?$/gim;
  const lines = content.split('\n');

  const chapterStarts: number[] = [];
  const chapterMatches: RegExpExecArray[] = [];
  let match: RegExpExecArray | null;

  for (let i = 0; i < lines.length; i++) {
    chapterRegex.lastIndex = 0;
    match = chapterRegex.exec(lines[i]);
    if (match) {
      chapterStarts.push(i);
      chapterMatches.push(match);
    }
  }

  if (chapterStarts.length === 0) {
    const text = content.trim();
    return [{
      chapter_number: 1,
      title: '',
      content: text,
      word_count: countWords(text),
    }];
  }

  const chapters: ParsedChapter[] = [];

  for (let i = 0; i < chapterStarts.length; i++) {
    const startIndex = chapterStarts[i] + 1;
    const endIndex = i + 1 < chapterStarts.length ? chapterStarts[i + 1] : lines.length;
    const chapterLines = lines.slice(startIndex, endIndex);
    const rawContent = chapterLines.join('\n').trim();

    const chapterNum = parseInt(chapterMatches[i][2], 10);
    const title = (chapterMatches[i][3] || '').trim();

    chapters.push({
      chapter_number: chapterNum,
      title,
      content: rawContent,
      word_count: countWords(rawContent),
    });
  }

  return chapters;
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function detectEncoding(buffer: Uint8Array): string {
  if (buffer.length >= 3 && buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF) {
    return 'utf-8';
  }
  if (buffer.length >= 2 && buffer[0] === 0xFE && buffer[1] === 0xFF) {
    return 'utf-16be';
  }
  if (buffer.length >= 2 && buffer[0] === 0xFF && buffer[1] === 0xFE) {
    return 'utf-16le';
  }
  return 'utf-8';
}
