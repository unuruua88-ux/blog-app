import { createHash, timingSafeEqual } from 'node:crypto';
import mysql from 'mysql2/promise';

function connect() {
  const host = process.env.DB_HOST || 'localhost';
  return mysql.createConnection({
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'blog_db',
    // Онлайн сантай шифрлэгдсэн холболтоор, локал сантай энгийнээр холбогдоно
    ...(host === 'localhost'
      ? { allowPublicKeyRetrieval: true }
      : { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }),
  });
}

function isAdmin(password: unknown) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== 'string') return false;
  const hash = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(password), hash(expected));
}

function wrongPassword() {
  return Response.json({ error: 'Нууц үг буруу байна' }, { status: 401 });
}

export async function GET() {
  const connection = await connect();
  const [rows] = await connection.execute('SELECT * FROM posts');
  await connection.end();
  return Response.json(rows);
}

export async function POST(request: Request) {
  const { title, content, password } = await request.json();
  if (!isAdmin(password)) return wrongPassword();
  if (!title || !content) {
    return Response.json({ error: 'Гарчиг, агуулга хоёулаа хэрэгтэй' }, { status: 400 });
  }

  const connection = await connect();
  await connection.execute(
    'INSERT INTO posts (title, content) VALUES (?, ?)',
    [title, content]
  );
  await connection.end();
  return Response.json({ ok: true }, { status: 201 });
}
export async function PUT(request: Request) {
  const { id, title, content, password } = await request.json();
  if (!isAdmin(password)) return wrongPassword();
  if (!id || !title || !content) {
    return Response.json({ error: 'Мэдээлэл дутуу' }, { status: 400 });
  }

  const connection = await connect();
  await connection.execute(
    'UPDATE posts SET title = ?, content = ? WHERE id = ?',
    [title, content, id]
  );
  await connection.end();
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { id, password } = await request.json();
  if (!isAdmin(password)) return wrongPassword();
  if (!id) {
    return Response.json({ error: 'id хэрэгтэй' }, { status: 400 });
  }

  const connection = await connect();
  await connection.execute('DELETE FROM posts WHERE id = ?', [id]);
  await connection.end();
  return Response.json({ ok: true });
}