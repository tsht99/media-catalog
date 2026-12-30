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
