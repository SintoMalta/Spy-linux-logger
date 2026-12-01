/** Fields written when a coordinator logs a supplier talk. */
export function supplierDiscussionData(
  supplierId: string,
  userId: string,
  summary: string,
) {
  return {
    supplierId,
    userId,
    summary,
  };
}
