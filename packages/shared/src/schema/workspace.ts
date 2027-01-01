import { z } from 'zod';

export const CreateNoticeSchema = z.object({
  noticeContent: z.string().trim().min(1, 'Notice content is required'),
});

export type CreateNotice = z.infer<typeof CreateNoticeSchema>;

export const NewWorkspaceSchema = z.object({
  workspaceName: z
    .string()
    .min(1, 'Workspace name is required')
    .max(100, 'Workspace name must not exceed 100 characters')
    .trim(),
});

export const InviteMemberSchema = z.object({
  userEmailOrIdInput: z
    .string()
    .trim()
    .min(1, 'Please enter an email address or User ID')
    .refine(
      (value) =>
        z.email().safeParse(value).success || z.uuid().safeParse(value).success,
      'Enter a valid email address or user ID.',
    ),
});
