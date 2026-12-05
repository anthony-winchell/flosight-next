// The title / category / alt-text inputs, shared by "edit a photo" and
// "add a photo".

export type ItemValues = { title: string; category: string; alt: string };

// Also used by the other admin forms, to match the existing Leads page.
export const fieldClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm";

// The <datalist> with this id is rendered once by the gallery page; it
// suggests existing categories while still allowing a new one.
export const CATEGORY_LIST_ID = "gallery-categories";

export default function ItemFields({
  idPrefix,
  values,
  onChange,
}: {
  idPrefix: string; // keeps label/input ids unique when several forms are open
  values: ItemValues;
  onChange: (values: ItemValues) => void;
}) {
  const set = (key: keyof ItemValues) => (e: { target: { value: string } }) =>
    onChange({ ...values, [key]: e.target.value });

  return (
    <div className="space-y-3">
      <label htmlFor={`${idPrefix}-title`} className="block text-sm">
        Title
        <input
          id={`${idPrefix}-title`}
          className={fieldClass}
          value={values.title}
          onChange={set("title")}
          maxLength={120}
          required
        />
      </label>
      <label htmlFor={`${idPrefix}-category`} className="block text-sm">
        Category
        <input
          id={`${idPrefix}-category`}
          className={fieldClass}
          list={CATEGORY_LIST_ID}
          value={values.category}
          onChange={set("category")}
          maxLength={60}
          required
        />
      </label>
      <label htmlFor={`${idPrefix}-alt`} className="block text-sm">
        Description
        <textarea
          id={`${idPrefix}-alt`}
          className={fieldClass}
          rows={2}
          value={values.alt}
          onChange={set("alt")}
          maxLength={300}
        />
        <span className="mt-1 block text-xs text-muted-foreground">
          Describe what&apos;s in the photo for people using screen readers.
        </span>
      </label>
    </div>
  );
}
