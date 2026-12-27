"use client";

import { ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PhotoId } from "@/config/photos";
import type { Member } from "@/features/community/types/community";
import { cn } from "@/lib/cn";
import { useCommunicationActions } from "../hooks/use-communication";
import type { GroupConversation, GroupImage, GroupInfo } from "../types/communication";
import { fileLimitMb, groupDescriptionLimit, groupNameLimit, validateAttachment, validateGroup, type AttachmentError } from "../utils/validate";
import { GroupPicture } from "./conversation-picture";
import { MemberPicker } from "./member-picker";

const groupPhotos: PhotoId[] = ["studyTable", "foldedHands", "morningBible", "singing", "cafe", "bench", "lakeside", "journal", "volunteers", "churchBuilding"];

/** Ready-made pictures, or a photo that stays on the visitor's device. */
function GroupImagePicker({ image, onChange }: { image: GroupImage; onChange: (image: GroupImage) => void }) {
  const t = useTranslations("Messaging");
  const photoName = useTranslations("Photos");
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<AttachmentError>();

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = file.type.startsWith("image/") ? validateAttachment(file) : "imageType";
    setError(problem);
    if (!problem) onChange({ url: URL.createObjectURL(file) });
  }

  return (
    <fieldset>
      <legend className="mb-2 text-body-sm font-medium">{t("groupForm.image")}</legend>
      <div className="flex flex-wrap gap-2">
        {groupPhotos.map((photo) => (
          <label
            key={photo}
            className="cursor-pointer rounded-md outline-2 outline-offset-2 outline-transparent has-checked:outline-primary has-focus-visible:outline-focus has-focus-visible:outline-dashed"
          >
            <input type="radio" name="group-image" checked={"photo" in image && image.photo === photo} onChange={() => onChange({ photo })} className="sr-only" />
            <span className="sr-only">{photoName(photo)}</span>
            <GroupPicture image={{ photo }} size="md" />
          </label>
        ))}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} className="hidden" tabIndex={-1} aria-hidden="true" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {"url" in image && (
          <span className="flex items-center gap-2 text-caption">
            <GroupPicture image={image} />
            {t("groupForm.ownImageSelected")}
          </span>
        )}
        <Button variant="outline" onClick={() => input.current?.click()}>
          <ImagePlus aria-hidden="true" />
          {t("groupForm.ownImage")}
        </Button>
        <p className="min-w-40 flex-1 text-caption text-ink-muted">{t("groupForm.imageNote")}</p>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-caption font-medium text-danger">
          {t(`composer.errors.${error}`, { limit: fileLimitMb })}
        </p>
      )}
    </fieldset>
  );
}

type GroupFormProps = {
  /** Set when an existing group is edited. */
  group?: GroupConversation;
  /** People who can be added to a new group. */
  members: readonly Member[];
};

export function GroupForm({ group, members }: GroupFormProps) {
  const t = useTranslations("Messaging.groupForm");
  const { createGroup, editGroup, close } = useCommunicationActions();
  const [info, setInfo] = useState<GroupInfo>(group ?? { name: "", description: "", image: { photo: "studyTable" } });
  const [selected, setSelected] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const errors = tried ? validateGroup(info, group ? undefined : selected) : {};
  const change = (part: Partial<GroupInfo>) => setInfo((current) => ({ ...current, ...part }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const problems = validateGroup(info, group ? undefined : selected);
    if (Object.keys(problems).length > 0) {
      setTried(true);
      const field = problems.name ? "name" : problems.description ? "description" : undefined;
      if (field) form.current?.querySelector<HTMLElement>(`[name=${field}]`)?.focus();
      return;
    }
    const clean: GroupInfo = { name: info.name.trim(), description: info.description.trim(), image: info.image };
    if (group) editGroup(group.id, clean);
    else createGroup(clean, selected);
  }

  return (
    <form ref={form} onSubmit={submit} noValidate>
      <DialogTitle>{t(group ? "editTitle" : "createTitle")}</DialogTitle>
      <DialogDescription>{t(group ? "editDescription" : "createDescription")}</DialogDescription>
      <div className="mt-5 grid gap-5">
        <Field label={t("name")} error={errors.name && t(`errors.${errors.name}`)}>
          <Input name="name" autoComplete="off" value={info.name} maxLength={groupNameLimit + 20} onChange={(event) => change({ name: event.target.value })} />
        </Field>
        <Field label={t("about")} hint={t("aboutHint")} error={errors.description && t(`errors.${errors.description}`)}>
          <Textarea name="description" rows={3} value={info.description} maxLength={groupDescriptionLimit + 100} onChange={(event) => change({ description: event.currentTarget.value })} />
        </Field>
        <GroupImagePicker image={info.image} onChange={(image) => change({ image })} />
        {!group && <MemberPicker members={members} selected={selected} onChange={setSelected} error={errors.members && t(`errors.${errors.members}`)} />}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={close}>
          {t("cancel")}
        </Button>
        <Button type="submit">{t(group ? "save" : "create")}</Button>
      </DialogFooter>
    </form>
  );
}

export function AddMembersForm({ group, members }: { group: GroupConversation; members: readonly Member[] }) {
  const t = useTranslations("Messaging.groupForm");
  const { addMembers, close } = useCommunicationActions();
  const [selected, setSelected] = useState<string[]>([]);
  const outside = members.filter(({ id }) => !group.members.includes(id));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (selected.length > 0) addMembers(group.id, selected);
      }}
    >
      <DialogTitle>{t("addTitle")}</DialogTitle>
      <DialogDescription>{t("addDescription")}</DialogDescription>
      <div className={cn("mt-5", outside.length === 0 && "text-ink-muted")}>
        {outside.length > 0 ? <MemberPicker members={outside} selected={selected} onChange={setSelected} /> : t("noneLeft")}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={close}>
          {t("cancel")}
        </Button>
        {outside.length > 0 && (
          <Button type="submit" disabled={selected.length === 0}>
            {t("add")}
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}
