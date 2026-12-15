"use client";

export interface ParentCardOption {
    id: string;
    name: string;
    lifecycleState: string;
}

interface ParentCardSelectProps {
    id?: string;
    name?: string;
    value: string;
    onChange: (nextCardId: string) => void;
    cards: ParentCardOption[];
    label?: string;
    selectClassName?: string;
    labelClassName?: string;
}

export function ParentCardSelect({
                                     id = "parent-card-select",
                                     name = "cardId",
                                     value,
                                     onChange,
                                     cards,
                                     label = "Parent Card (Move Item)",
                                     selectClassName = "mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink focus:border-amber-300 focus:outline-none",
                                     labelClassName = "block font-display text-xs font-semibold uppercase tracking-wider text-muted",
                                 }: ParentCardSelectProps) {
    return (
        <div>
            <label htmlFor={id} className={labelClassName}>
                {label}
            </label>
            <select
                id={id}
                name={name}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={selectClassName}
            >
                {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                        {c.name} ({c.lifecycleState})
                    </option>
                ))}
            </select>
        </div>
    );
}