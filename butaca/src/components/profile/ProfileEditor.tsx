"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/lib/store/store";
import { Button } from "@/components/ui/Button";

const field = "mt-1 w-full rounded-box bg-well px-3 h-11 text-[15px] text-ink focus:outline-2 focus:outline-amber";

export function ProfileEditor({ onDone }: { onDone(): void }) {
  const { user, updateUser } = useStore();
  const [name, setName] = useState(user.name);
  const [handle, setHandle] = useState(user.handle);
  const [bio, setBio] = useState(user.bio ?? "");

  function submit(e: FormEvent) {
    e.preventDefault();
    updateUser({
      name: name.trim() || user.name,
      handle: handle.trim().replace(/^@/, "").replace(/\s+/g, "_") || user.handle,
      bio: bio.trim(),
    });
    onDone();
  }

  return (
    <form onSubmit={submit} className="grid max-w-md gap-3">
      <label className="text-sm text-muted">
        Nombre
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={field} />
      </label>
      <label className="text-sm text-muted">
        Usuario
        <input value={handle} onChange={(e) => setHandle(e.target.value)} maxLength={24} className={field} />
      </label>
      <label className="text-sm text-muted">
        Sobre ti
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
          rows={2}
          className={`${field} h-auto py-2`}
        />
      </label>
      <div className="flex gap-2">
        <Button type="submit">Guardar</Button>
        <Button variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
