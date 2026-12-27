import { validateImage } from "@/features/community/utils/draft";
import type { GroupInfo } from "../types/communication";

export const messageLimit = 2000;
export const groupNameLimit = 60;
export const groupDescriptionLimit = 300;
export const fileLimitMb = 8;

export type AttachmentError = "imageType" | "tooLarge";

export function validateAttachment(file: { type: string; size: number }): AttachmentError | undefined {
  if (file.size > fileLimitMb * 1024 * 1024) return "tooLarge";
  // Unusual image formats would not show up in the message.
  if (file.type.startsWith("image/") && validateImage(file) === "imageType") return "imageType";
}

export type GroupErrors = { name?: "nameRequired" | "nameLong"; description?: "descriptionLong"; members?: "membersRequired" };

export function validateGroup({ name, description }: GroupInfo, members?: readonly string[]): GroupErrors {
  const errors: GroupErrors = {};
  if (!name.trim()) errors.name = "nameRequired";
  else if (name.trim().length > groupNameLimit) errors.name = "nameLong";
  if (description.trim().length > groupDescriptionLimit) errors.description = "descriptionLong";
  if (members?.length === 0) errors.members = "membersRequired";
  return errors;
}
