"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, Check, ListChecks, Pencil, Plus, Trash2, X } from "lucide-react";

type Item = {
  id: string;
  label: string;
};

export function ChecklistItemManager({ initialItems = [] }: { initialItems?: string[] }) {
  const [items, setItems] = useState<Item[]>(() =>
    initialItems.map((label, index) => ({ id: `item-${index}`, label })),
  );
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) dialogRef.current?.showModal();
  }, [isOpen]);

  function openDialog(item?: Item) {
    setEditingId(item?.id ?? null);
    setDraft(item?.label ?? "");
    setError("");
    setIsOpen(true);
  }

  function closeDialog() {
    dialogRef.current?.close();
    setIsOpen(false);
    setEditingId(null);
    setDraft("");
    setError("");
  }

  function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = draft.trim();

    if (!label) {
      setError("Enter an item name.");
      return;
    }
    if (label.length > 120) {
      setError("Item names must be 120 characters or fewer.");
      return;
    }
    if (items.some((item) => item.id !== editingId && item.label.toLowerCase() === label.toLowerCase())) {
      setError("That item is already in this checklist.");
      return;
    }
    if (!editingId && items.length >= 100) {
      setError("A checklist can contain up to 100 items.");
      return;
    }

    if (editingId) {
      setItems((current) => current.map((item) => (item.id === editingId ? { ...item, label } : item)));
    } else {
      setItems((current) => [...current, { id: `item-${Date.now()}`, label }]);
    }

    closeDialog();
  }

  function removeItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function moveItem(index: number, direction: -1 | 1) {
    setItems((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const updated = [...current];
      [updated[index], updated[target]] = [updated[target], updated[index]];
      return updated;
    });
  }

  return (
    <>
      <div>
        <input type="hidden" name="items" value={JSON.stringify(items.map((item) => item.label))} />

        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">{items.length} of 100 items</p>
          <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={() => openDialog()}>
            <Plus className="size-3.5" /> Add item
          </button>
        </div>

        {items.length === 0 ? (
          <button
            type="button"
            onClick={() => openDialog()}
            className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-base-300 bg-base-200/30 px-4 py-10 text-center transition hover:border-primary/50 hover:bg-primary/5"
          >
            <ListChecks className="mb-2 size-6 text-slate-300" />
            <span className="text-sm font-medium text-slate-600">No checklist items yet</span>
            <span className="mt-1 text-xs text-slate-400">Click to add your first item</span>
          </button>
        ) : (
          <ul className="space-y-2">
            {items.map((item, index) => (
              <li key={item.id} className="flex items-center gap-2 rounded-xl border border-base-300/70 bg-base-200/30 p-2.5">
                <span className="badge badge-sm badge-ghost min-w-7 shrink-0">{index + 1}</span>
                <span className="min-w-0 flex-1 break-words text-sm font-medium text-base-content">{item.label}</span>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button type="button" onClick={() => moveItem(index, -1)} disabled={index === 0} aria-label={`Move ${item.label} up`} className="rounded-lg p-1.5 text-slate-400 hover:bg-base-200 hover:text-base-content disabled:opacity-30">
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1} aria-label={`Move ${item.label} down`} className="rounded-lg p-1.5 text-slate-400 hover:bg-base-200 hover:text-base-content disabled:opacity-30">
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => openDialog(item)} aria-label={`Edit ${item.label}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-base-200 hover:text-base-content">
                    <Pencil className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => removeItem(item.id)} aria-label={`Delete ${item.label}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-error/10 hover:text-error">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isOpen &&
        createPortal(
          <dialog
            ref={dialogRef}
            className="modal"
            aria-labelledby="item-dialog-title"
            onClose={() => {
              setIsOpen(false);
              setEditingId(null);
              setDraft("");
              setError("");
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeDialog();
            }}
          >
            <div className="modal-box">
              <button type="button" className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" onClick={closeDialog} aria-label="Close">
                <X className="size-4" />
              </button>
              <h2 id="item-dialog-title" className="text-lg font-semibold">{editingId ? "Edit checklist item" : "Add checklist item"}</h2>
              <p className="mt-1 text-sm text-slate-500">Keep each item short and specific.</p>
              <form onSubmit={saveItem} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="item-name" className="field-label">Item name</label>
                  <input
                    id="item-name"
                    className="field"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    maxLength={120}
                    placeholder="e.g. Check brake pads"
                    autoFocus
                  />
                </div>
                {error && <p role="alert" className="text-sm font-medium text-error">{error}</p>}
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn-secondary" onClick={closeDialog}>Cancel</button>
                  <button type="submit" className="btn-primary"><Check className="size-4" /> {editingId ? "Save changes" : "Add item"}</button>
                </div>
              </form>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
