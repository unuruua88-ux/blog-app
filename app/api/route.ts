import mysql from 'mysql2/promise';

function connect() {
  return mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'blog_db',
    allowPublicKeyRetrieval: true,
  });
}

export async function GET() {
  const connection = await connect();
  const [rows] = await connection.execute('SELECT * FROM posts');
  await connection.end();
  return Response.json(rows);
}

export async function POST(request: Request) {
  const { title, content } = await request.json();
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
  const { id, title, content } = await request.json();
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
  const { id } = await request.json();
  if (!id) {
    return Response.json({ error: 'id хэрэгтэй' }, { status: 400 });
  }

  const connection = await connect();
  await connection.execute('DELETE FROM posts WHERE id = ?', [id]);
  await connection.end();
  return Response.json({ ok: true });
}