import { NextResponse } from "next/server";
import { redis } from "@/lib/upstash";

interface Message {
  id: string;
  name: string;
  message: string;
  timestamp: number;
}

const MESSAGES_KEY = "guestbook:messages";

// GET - 获取所有留言
export async function GET() {
  try {
    const messages = await redis.lrange<Message>(MESSAGES_KEY, 0, -1);
    return NextResponse.json({ messages });
  } catch (error) {
    return NextResponse.json(
      { error: "获取留言失败" },
      { status: 500 }
    );
  }
}

// POST - 新增留言
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, message } = body;

    if (!name || !message) {
      return NextResponse.json(
        { error: "昵称和留言内容不能为空" },
        { status: 400 }
      );
    }

    const newMessage: Message = {
      id: crypto.randomUUID(),
      name: name.trim().slice(0, 50),
      message: message.trim().slice(0, 500),
      timestamp: Date.now(),
    };

    await redis.lpush(MESSAGES_KEY, newMessage);

    return NextResponse.json({ message: "留言成功", data: newMessage });
  } catch (error) {
    return NextResponse.json(
      { error: "留言失败" },
      { status: 500 }
    );
  }
}

// DELETE - 删除留言
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "缺少留言ID" },
        { status: 400 }
      );
    }

    const messages = await redis.lrange<Message>(MESSAGES_KEY, 0, -1);
    const filtered = messages.filter((m) => m.id !== id);
    
    await redis.del(MESSAGES_KEY);
    if (filtered.length > 0) {
      await redis.lpush(MESSAGES_KEY, ...filtered);
    }

    return NextResponse.json({ message: "删除成功" });
  } catch (error) {
    return NextResponse.json(
      { error: "删除失败" },
      { status: 500 }
    );
  }
}
