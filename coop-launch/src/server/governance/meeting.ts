/** Fields written when a coordinator saves a meeting. */
export function meetingCreateData(input: {
  title: string;
  scheduledAt: Date;
  location?: string | null;
  notes?: string | null;
  actions?: string | null;
}) {
  return {
    title: input.title,
    scheduledAt: input.scheduledAt,
    location: input.location,
    notes: input.notes ?? "",
    actions: input.actions ?? "",
  };
}

/** Partial update. Omit actions when the caller did not send them. */
export function meetingUpdateData(input: {
  title?: string;
  scheduledAt?: Date;
  location?: string | null;
  notes?: string;
  actions?: string;
  deletedAt?: Date;
}) {
  return {
    title: input.title,
    scheduledAt: input.scheduledAt,
    location: input.location,
    notes: input.notes,
    ...(input.actions !== undefined ? { actions: input.actions } : {}),
    deletedAt: input.deletedAt,
  };
}
