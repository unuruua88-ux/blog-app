'use client';
import { useEffect, useState } from 'react';

interface Post { id: number; title: string; content: string }

async function getPosts(): Promise<Post[]> {
  const res = await fetch('/api');
  if (!res.ok) throw new Error('Бичлэг уншиж чадсангүй');
  return res.json();
}

async function send(method: string, data: object) {
  const res = await fetch('/api', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? 'Үйлдэл амжилтгүй боллоо');
  }
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [password, setPassword] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getPosts().then(setPosts).catch((e) => setError(e.message));
  }, []);

  function clearForm() {
    setEditId(null);
    setTitle('');
    setContent('');
  }

  async function savePost(e: { preventDefault: () => void }) {
    e.preventDefault();
    setError('');
    try {
      if (editId === null) {
        await send('POST', { title, content, password });
      } else {
        await send('PUT', { id: editId, title, content, password });
      }
      clearForm();
      setPosts(await getPosts());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function startEdit(post: Post) {
    setEditId(post.id);
    setTitle(post.title);
    setContent(post.content);
  }

  async function deletePost(id: number) {
    if (!confirm('Энэ бичлэгийг устгах уу?')) return;
    setError('');
    try {
      await send('DELETE', { id, password });
      if (editId === id) clearForm();
      setPosts(await getPosts());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Миний блог</h1>

      <form onSubmit={savePost} className="mt-4 flex flex-col gap-2">
        <input
          className="rounded border p-2"
          placeholder="Гарчиг"
          maxLength={100}
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="rounded border p-2"
          placeholder="Агуулга"
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <input
          className="rounded border p-2"
          type="password"
          placeholder="Нууц үг (нэмэх, засах, устгахад хэрэгтэй)"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="rounded bg-blue-600 p-2 text-white">
          {editId === null ? 'Нэмэх' : 'Хадгалах'}
        </button>
        {editId !== null && (
          <button type="button" onClick={clearForm} className="rounded border p-2">
            Болих
          </button>
        )}
      </form>

      {error && <p className="mt-2 text-red-600">Алдаа: {error}</p>}

      {posts.map((post) => (
        <div key={post.id} className="mt-4 rounded border p-4">
          <h2 className="font-bold">{post.title}</h2>
          <p>{post.content}</p>
          <div className="mt-2 flex gap-4">
            <button onClick={() => startEdit(post)} className="text-blue-600">Засах</button>
            <button onClick={() => deletePost(post.id)} className="text-red-600">Устгах</button>
          </div>
        </div>
      ))}
    </main>
  );
}