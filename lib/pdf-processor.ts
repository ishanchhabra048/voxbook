const pdf = require('pdf-parse');

export interface IBookChunk {
  index: number;
  text: string;
  pageStart: number;
  pageEnd: number;
}

export async function processPdf(pdfBuffer: Buffer): Promise<{
  extractedText: string;
  pageCount: number;
  chunks: IBookChunk[];
}> {
  const pageTexts: string[] = [];

  const options = {
    pagerender: function (pageData: any) {
      return pageData.getTextContent().then((textContent: any) => {
        const text = textContent.items.map((item: any) => item.str).join(' ');
        pageTexts.push(text);
        return text;
      });
    },
  };

  // Run pdf-parse
  const parsed = await pdf(pdfBuffer, options);
  const pageCount = parsed.numpages || pageTexts.length || 1;

  // Let's create chunks of ~1000 words (approx 1300-1500 tokens) with 150 words overlap
  const chunks: IBookChunk[] = [];
  let chunkIndex = 0;
  let currentChunkWords: string[] = [];
  let chunkPageStart = 1;

  for (let i = 0; i < pageTexts.length; i++) {
    const pageNum = i + 1;
    const pageText = pageTexts[i] || '';
    const pageWords = pageText.split(/\s+/).filter((w) => w.trim().length > 0);

    if (currentChunkWords.length + pageWords.length > 1000 && currentChunkWords.length > 0) {
      // Save current chunk
      chunks.push({
        index: chunkIndex++,
        text: currentChunkWords.join(' '),
        pageStart: chunkPageStart,
        pageEnd: Math.max(chunkPageStart, pageNum - 1),
      });

      // Start new chunk with ~150 words overlap from the end of the current chunk
      const overlapCount = Math.min(150, currentChunkWords.length);
      const overlapWords = currentChunkWords.slice(-overlapCount);
      currentChunkWords = [...overlapWords, ...pageWords];
      chunkPageStart = Math.max(1, pageNum - 1);
    } else {
      currentChunkWords.push(...pageWords);
    }
  }

  // Push final remaining words as a chunk
  if (currentChunkWords.length > 0) {
    chunks.push({
      index: chunkIndex++,
      text: currentChunkWords.join(' '),
      pageStart: chunkPageStart,
      pageEnd: pageCount,
    });
  }

  return {
    extractedText: parsed.text || pageTexts.join('\n'),
    pageCount,
    chunks,
  };
}
