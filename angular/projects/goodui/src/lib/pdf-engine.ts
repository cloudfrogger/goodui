let engine: Promise<typeof import('pdfjs-dist')> | undefined;

/** Share one lazy engine load between the reader and its page renderers. */
export function loadPdfEngine(): Promise<typeof import('pdfjs-dist')> {
  return engine ??= import('pdfjs-dist').catch(error => { engine = undefined; throw error; });
}
