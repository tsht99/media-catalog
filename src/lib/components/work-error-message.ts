import { WorkNotFoundError } from '#lib/data/works.js';

export function workErrorMessage(
  operation: '保存' | '削除',
  cause: unknown,
  operationSucceeded: boolean,
) {
  if (operationSucceeded) {
    return `${operation}は完了しましたが、画面の移動に失敗しました。作品一覧で結果を確認してください。`;
  }
  if (cause instanceof WorkNotFoundError) return `${cause.message}。`;
  return `作品の${operation}に失敗しました。もう一度お試しください。`;
}
