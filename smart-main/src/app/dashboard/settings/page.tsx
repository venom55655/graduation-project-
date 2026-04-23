"use client";

import React from "react";
import { useTheme } from "next-themes";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/components/ui/use-toast";
import type { PersonType } from "@/types/api";

type Member = { _id?: string; id: string; email: string; role: string };
type Person = { _id?: string; id: string; name: string; type: PersonType; studentId?: string; photo?: string; places?: string[] };

const MEMBERS_KEY = "ssc_members_v1";
const PEOPLE_KEY = "ssc_people_v1";

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch (e) {
    return fallback;
  }
}

export default function SettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const { logout, userRole } = useAuth();
  const [mounted, setMounted] = React.useState(false);
  const canManage = userRole === 'admin' || userRole === 'operator';

  const [members, setMembers] = React.useState<Member[]>([]);
  const [memberEmail, setMemberEmail] = React.useState("");
  const [memberRole, setMemberRole] = React.useState("Operator");

  const [people, setPeople] = React.useState<Person[]>([]);
  const [personName, setPersonName] = React.useState("");
  const [personType, setPersonType] = React.useState<Person["type"]>("student");
  const [studentId, setStudentId] = React.useState("");
  const [photoUrl, setPhotoUrl] = React.useState("");
  const [placesCsv, setPlacesCsv] = React.useState("");

  // Photo upload state
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setMounted(true);

    // If logged in, try to load from backend; otherwise fall back to localStorage
    (async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ssc_token') : null;
      if (token) {
        try {
          const headers: any = {};
          headers['Authorization'] = `Bearer ${token}`;
          const [mRes, pRes] = await Promise.all([
            fetch('/api/members', { headers }),
            fetch('/api/people', { headers })
          ]);
          if (mRes.ok) {
            const mdata = await mRes.json();
            setMembers(mdata.map((m: any) => ({ ...m, id: m._id || m.id })));
          } else {
            setMembers(loadJson<Member[]>(MEMBERS_KEY, []));
          }
          if (pRes.ok) {
            const pdata = await pRes.json();
            setPeople(pdata.map((p: any) => ({ ...p, id: p._id || p.id })));
          } else {
            setPeople(loadJson<Person[]>(PEOPLE_KEY, []));
          }
          return;
        } catch (err) {
          // fallthrough to local
        }
      }

    setMembers(loadJson<Member[]>(MEMBERS_KEY, []));
    setPeople(loadJson<Person[]>(PEOPLE_KEY, []));
    })();
  }, []);

  React.useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  }, [members, mounted]);

  React.useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(PEOPLE_KEY, JSON.stringify(people));
  }, [people, mounted]);

  const { toast } = useToast();

  async function addMember() {
    const email = memberEmail.trim();
    if (!email || !email.endsWith("@gmail.com")) {
      toast('Enter a valid gmail.com address', { description: 'Members must use gmail.com for demo' });
      return;
    }

    // Try saving to backend, fallback to local
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ssc_token') : null;
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch('/api/members', { method: 'POST', headers, body: JSON.stringify({ email, role: memberRole.toLowerCase() }) });
      if (!res.ok) throw new Error('API error');
      const created = await res.json();
      setMembers(prev => [{ ...created, id: created._id || created.id }, ...prev]);
      setMemberEmail('');
      toast('Member added', { description: created.email });
    } catch (e) {
      const m: Member = { id: `m_${Date.now()}`, email, role: memberRole.toLowerCase() };
      setMembers(prev => [m, ...prev]);
      setMemberEmail('');
      toast('Saved locally', { description: 'Backend unavailable — saved in browser storage' });
    }
  }

  async function removeMember(id: string) {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ssc_token') : null;
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`/api/members/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('API error');
      setMembers(prev => prev.filter(p => (p._id || p.id) !== id));
      toast('Member removed');
    } catch (e) {
      setMembers(prev => prev.filter(p => (p._id || p.id) !== id));
      toast('Removed locally', { description: 'Backend unavailable' });
    }
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPhotoPreview(result);
      setPhotoUrl(result);
    };
    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    setPhotoPreview(null);
    setPhotoUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function addPerson() {
    if (!personName.trim()) { toast('Enter a name'); return; }
    if (personType === 'student' && !studentId.trim()) { toast('Students need an ID'); return; }
    const payload = {
      name: personName.trim(),
      type: personType,
      studentId: personType === 'student' ? studentId.trim() : undefined,
      photo: photoUrl.trim() || undefined,
      places: placesCsv.split(',').map(s => s.trim()).filter(Boolean),
    };

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ssc_token') : null;
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch('/api/people', { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('API error');
      const created = await res.json();
      setPeople(prev => [{ ...created, id: created._id || created.id }, ...prev]);
      setPersonName(''); setStudentId(''); setPhotoUrl(''); setPlacesCsv(''); setPhotoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast('Person added', { description: created.name });
    } catch (e) {
      const p: Person = { id: `p_${Date.now()}`, name: payload.name, type: payload.type, studentId: payload.studentId, photo: payload.photo, places: payload.places };
      setPeople(prev => [p, ...prev]);
      setPersonName(''); setStudentId(''); setPhotoUrl(''); setPlacesCsv(''); setPhotoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast('Saved locally', { description: 'Backend unavailable — saved in browser storage' });
    }
  }

  async function removePerson(id: string) {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ssc_token') : null;
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`/api/people/${id}`, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('API error');
      setPeople(prev => prev.filter(p => (p._id || p.id) !== id));
      toast('Person removed');
    } catch (e) {
      setPeople(prev => prev.filter(p => (p._id || p.id) !== id));
      toast('Removed locally', { description: 'Backend unavailable' });
    }
  }

  async function updatePersonPhoto(id: string, newPhoto: string | undefined) {
    setPeople(prev => prev.map(p => {
      if ((p._id || p.id) !== id) return p;
      return { ...p, photo: newPhoto };
    }));

    // Try backend update
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('ssc_token') : null;
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      await fetch(`/api/people/${id}`, { method: 'PATCH', headers, body: JSON.stringify({ photo: newPhoto }) });
    } catch (e) {
      // ignore backend errors, local state already updated
    }
  }

  async function deletePersonPhoto(id: string) {
    await updatePersonPhoto(id, undefined);
    toast('Photo removed');
  }

  function handlePersonPhotoUpdate(id: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      updatePersonPhoto(id, result);
      toast('Photo updated');
    };
    reader.readAsDataURL(file);
    // Reset the input so the same file can be selected again if needed
    e.target.value = '';
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Settings</h1>

      <section className="space-y-2 mb-6">
        <h2 className="font-medium">Appearance</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            <input type="radio" name="theme" checked={mounted && resolvedTheme === 'light'} onChange={() => setTheme('light')} />
            <span className="ml-1">Light</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="theme" checked={mounted && resolvedTheme === 'dark'} onChange={() => setTheme('dark')} />
            <span className="ml-1">Dark</span>
          </label>
        </div>
      </section>

      {!canManage && (
        <div className="mb-6 p-3 border border-yellow-200 rounded bg-yellow-50 text-sm dark:bg-yellow-900/20 dark:border-yellow-800/30 dark:text-yellow-200">
          Members & People management is restricted. Please <a href="/login" className="underline">log in</a> as an admin/operator to view and manage students, professors, assistants, workers, and VIPs.
        </div>
      )}

      {canManage && (
        <section className="mb-6">
          <h2 className="font-medium">Add Members</h2>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input className="p-2 border rounded bg-background text-foreground" placeholder="name@gmail.com" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} />
            <select className="p-2 border rounded bg-background text-foreground" value={memberRole} onChange={e => setMemberRole(e.target.value)}>
              <option>Operator</option>
              <option>Admin</option>
              <option>Viewer</option>
            </select>
            <button className="p-2 rounded bg-primary text-white" onClick={addMember}>Add Member</button>
          </div>

          <div className="mt-3 space-y-2">
            {members.map(m => (
              <div key={m.id} className="flex items-center justify-between p-2 border rounded">
                <div>
                  <div className="font-medium">{m.email}</div>
                  <div className="text-xs text-muted-foreground">{m.role}</div>
                </div>
                <button className="text-sm text-destructive" onClick={() => removeMember(m.id)}>Remove</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {canManage && (
        <section className="mb-6">
          <h2 className="font-medium">Add Students / Professors</h2>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input className="p-2 border rounded bg-background text-foreground" placeholder="Full name" value={personName} onChange={e => setPersonName(e.target.value)} />
            <select className="p-2 border rounded bg-background text-foreground" value={personType} onChange={e => setPersonType(e.target.value as PersonType)}>
              <option value="student">Student</option>
              <option value="professor">Professor</option>
              <option value="assistant">Professor's Assistant</option>
              <option value="worker">Worker</option>
              <option value="vip">VIP (Dean, etc.)</option>
            </select>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="p-2 border rounded flex-1 bg-background text-foreground"
                onChange={handlePhotoChange}
              />
              {photoPreview && (
                <button className="text-sm text-destructive px-2" onClick={clearPhoto}>Clear</button>
              )}
            </div>

            {photoPreview && (
              <div className="col-span-full flex items-center gap-3">
                <img src={photoPreview} alt="Preview" className="h-16 w-16 rounded object-cover border" />
                <span className="text-xs text-muted-foreground">Photo preview</span>
              </div>
            )}

            {personType === 'student' && (
              <input className="p-2 border rounded bg-background text-foreground" placeholder="Student ID" value={studentId} onChange={e => setStudentId(e.target.value)} />
            )}
            <input className="p-2 border rounded col-span-2 bg-background text-foreground" placeholder="Places (comma separated) e.g. North Gate, Library" value={placesCsv} onChange={e => setPlacesCsv(e.target.value)} />
            <button className="p-2 rounded bg-primary text-white" onClick={addPerson}>Add Person</button>
          </div>

          <div className="mt-3 space-y-2">
            {people.map(p => {
              const typeLabel =
                p.type === 'student' ? `Student • ${p.studentId}` :
                p.type === 'professor' ? 'Professor' :
                p.type === 'assistant' ? "Professor's Assistant" :
                p.type === 'worker' ? 'Worker' :
                p.type === 'vip' ? 'VIP' : p.type;
              return (
                <div key={p.id} className="p-2 border rounded flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {p.photo ? <img src={p.photo} alt="avatar" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded bg-slate-400" />}
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{typeLabel}</div>
                      <div className="text-xs text-muted-foreground">Places: {p.places?.join(', ') || '—'}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <label className="text-sm text-primary cursor-pointer hover:underline">
                      Update photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => handlePersonPhotoUpdate(p._id || p.id, e)}
                      />
                    </label>
                    {p.photo && (
                      <button className="text-sm text-destructive" onClick={() => deletePersonPhoto(p._id || p.id)}>Delete photo</button>
                    )}
                    <button className="text-sm text-destructive" onClick={() => removePerson(p.id)}>Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="mt-8">
        <button className="w-full p-3 rounded bg-destructive text-white" onClick={() => { logout(); }}>Log out</button>
      </div>
    </div>
  );
}

