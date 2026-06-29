"use client";

import { useState, useEffect, FormEvent } from "react";

interface Message {
  id: string;
  name: string;
  message: string;
  timestamp: number;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 加载留言
  const loadMessages = async () => {
    try {
      const res = await fetch("/api/guestbook");
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error("加载失败:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  // 提交留言
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });

      if (res.ok) {
        setMessage("");
        loadMessages();
      }
    } catch (error) {
      console.error("提交失败:", error);
    } finally {
      setSubmitting(false);
    }
  };

  // 删除留言
  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/guestbook?id=${id}`, { method: "DELETE" });
      loadMessages();
    } catch (error) {
      console.error("删除失败:", error);
    }
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📝 留言板
          </h1>
          <p className="text-gray-500">
            Powered by Next.js + Vercel + Upstash Redis
          </p>
        </div>

        {/* 留言表单 */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-md p-6 mb-8"
        >
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              昵称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="你的名字"
              maxLength={50}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              留言
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
              placeholder="写点什么..."
              rows={3}
              maxLength={500}
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition font-medium"
          >
            {submitting ? "提交中..." : "发表留言"}
          </button>
        </form>

        {/* 留言列表 */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center text-gray-500 py-8">加载中...</div>
          ) : messages.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              还没有留言，来做第一个吧 ✨
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-gray-800">
                    {msg.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">
                      {formatDate(msg.timestamp)}
                    </span>
                    <button
                      onClick={() => handleDelete(msg.id)}
                      className="text-red-400 hover:text-red-600 text-sm transition"
                    >
                      删除
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-gray-400">
          Built with ❤️ using Next.js & Upstash
        </div>
      </div>
    </main>
  );
}
