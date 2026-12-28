export class MissingContentError extends Error {
  override name = 'MissingContentError';

  constructor(sourcePath: string, part: string) {
    super(`Missing content in ${sourcePath}: ${part}.`);
  }
}
