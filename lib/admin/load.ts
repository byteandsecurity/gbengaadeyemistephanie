import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as t from "@/db/schema";
import { profileFields } from "./collections";
import { toFormValue, type Field , type FormValues } from "./fields";

const ABOUT_EXTRA_FIELDS: Field[] = [
  { name: "aboutBadge", label: "About hero badge", type: "text" },
  { name: "aboutHeadline", label: "About hero headline", type: "text", max: 180 },
  { name: "portraitRole", label: "Portrait caption role", type: "text" },
  { name: "brandBadge", label: "Brand framework badge", type: "text" },
  { name: "brandTitle", label: "Brand section title", type: "text" },
  { name: "brandHeading", label: "Brand section heading", type: "text" },
  { name: "brandMission", label: "Brand mission statement", type: "textarea", rows: 2 },
  { name: "brandPillars", label: "Brand pillars", type: "lines", rows: 6 },
  { name: "brandLogoUrl", label: "Brand logo URL", type: "url" }
];

/** Values to show in the profile form, read from the database. */
export async function loadProfileValues(): Promise<FormValues> {
  const [row] = await getDb().select().from(t.profile).where(eq(t.profile.id, 1));
  const out: FormValues = {};
  const existingNames = new Set(profileFields.map((f) => f.name));
  const allFields = [
    ...profileFields,
    ...ABOUT_EXTRA_FIELDS.filter((f) => !existingNames.has(f.name)),
  ];

  for (const f of allFields) {
    out[f.name] = toFormValue(
        f,
        row ? (row as Record<string, unknown>)[f.name] : null,
    );
  }
  return out;
}