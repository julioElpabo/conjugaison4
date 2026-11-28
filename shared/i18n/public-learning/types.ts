/** Same three uses and same three examples as the French lesson, in that order. */
export interface LessonTranslation {
  uses: readonly [string, string, string]
  contexts: readonly [string, string, string]
  reasons: readonly [string, string, string]
}
export type LessonTranslations = Record<string, LessonTranslation>
