import { z } from 'zod';

const ratingSchema = z
  .number({ error: '評価の形式が不正です' })
  .int()
  .min(1)
  .max(3);

export const titleInputSchema = z.string().trim().min(1, 'タイトルは必須です');

export const workInputSchema = z
  .object({
    title: titleInputSchema,
    tags: z
      .array(z.string().trim())
      .transform((tags) => [...new Set(tags.filter(Boolean))]),
    rating: ratingSchema.optional(),
    memo: z
      .string()
      .trim()
      .transform((value) => (value === '' ? undefined : value))
      .optional(),
  })
  .transform(({ rating, memo, ...rest }) => ({
    ...rest,
    ...(rating === undefined ? {} : { rating }),
    ...(memo === undefined ? {} : { memo }),
  }));

function isTrimmedNonEmpty(value: string) {
  return value !== '' && value === value.trim();
}

export const workRecordSchema = z.strictObject({
  id: z.uuidv4(),
  title: z.string().refine(isTrimmedNonEmpty, {
    error: 'タイトルは必須です',
  }),
  tags: z
    .array(
      z
        .string()
        .refine((tag) => !/[\r\n]/.test(tag), {
          error: 'タグに改行が含まれています',
        })
        .refine(isTrimmedNonEmpty),
    )
    .refine((tags) => new Set(tags).size === tags.length, {
      error: '同じ作品に同じタグが複数あります',
    }),
  rating: ratingSchema.optional(),
  memo: z
    .string()
    .refine(isTrimmedNonEmpty, {
      error: 'メモの形式が不正です',
    })
    .optional(),
  createdAt: z.string().refine(
    (value) => {
      const date = new Date(value);
      return !Number.isNaN(date.getTime()) && date.toISOString() === value;
    },
    { error: '作成日時の形式が不正です' },
  ),
});

export type WorkInput = z.infer<typeof workInputSchema>;
export type WorkRecord = z.infer<typeof workRecordSchema>;

const backupSchema = z.strictObject({
  version: z.literal(1, { error: '対応するバージョンは 1 です' }),
  works: z
    .array(workRecordSchema)
    .refine(
      (works) => new Set(works.map((work) => work.id)).size === works.length,
      {
        error: '作品のIDが重複しています',
      },
    ),
});

export type BackupData = z.infer<typeof backupSchema>;

export class BackupFormatError extends Error {}

const { localeError } = z.locales.ja();

export function parseBackup(text: string): BackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new BackupFormatError(
      'バックアップファイルがJSONとして読み取れません',
    );
  }
  const result = backupSchema.safeParse(parsed, {
    error: (issue) => {
      // NOTE: Zod の日本語ロケールでも型名は英語になるため、型エラーの文言を差し替える
      if (issue.code === 'invalid_type') {
        return issue.input === undefined
          ? '必須項目がありません'
          : 'データの型が不正です';
      }
      return localeError(issue);
    },
  });
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new BackupFormatError(
      `バックアップファイルの形式が不正です: ${issue?.message ?? '不明なエラー'}`,
    );
  }
  return result.data;
}
