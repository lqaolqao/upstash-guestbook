"use client";

import { useState, useEffect, FormEvent } from "react";

interface Message {
  id: string;
  name: string;
  message: string;
  timestamp: number;
  likes: number;
}

// 生成头像颜色
const getAvatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    "bg-blue-500", "bg-green-500", "bg-yellow-500", "bg-red-500",
    "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-teal-500"
  ];
  return colors[Math.abs(hash) % colors.length];
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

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

  // 点赞留言
  const handleLike = async (id: string) => {
    if (likedIds.has(id)) return; // 防止重复点赞
    try {
      const res = await fetch(`/api/guestbook?id=${id}&action=like`, { method: "PUT" });
      if (res.ok) {
        setLikedIds(prev => new Set([...prev, id]));
        loadMessages();
      }
    } catch (error) {
      console.error("点赞失败:", error);
    }
  };

  // 过滤留言
  const filteredMessages = messages.filter(msg => 
    msg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    msg.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <p className="text-gray-500 mb-3">
            Powered by Next.js + Vercel + Upstash Redis
          </p>
          <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm">
            <span className="text-2xl font-bold text-blue-600">{messages.length}</span>
            <span className="text-gray-500">条留言</span>
          </div>
        </div>

        {/* 留言表单 */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-md p-6 mb-6"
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

        {/* 搜索框 */}
        {messages.length > 0 && (
          <div className="mb-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="🔍 搜索留言..."
            />
          </div>
        )}

        {/* 留言列表 */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center text-gray-500 py-8">加载中...</div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              {messages.length === 0 ? (
                "还没有留言，来做第一个吧 ✨"
              ) : (
                "没有找到匹配的留言 🔍"
              )}
            </div>
          ) : (
            filteredMessages.map((msg) => (
              <div
                key={msg.id}
                className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition"
              >
                <div className="flex items-start gap-3">
                  {/* 头像 */}
                  <div className={`w-10 h-10 rounded-full ${getAvatarColor(msg.name)} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
                    {msg.name.charAt(0).toUpperCase()}
                  </div>
                  
                  {/* 内容 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800">
                        {msg.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatDate(msg.timestamp)}
                      </span>
                    </div>
                    <p className="text-gray-600 whitespace-pre-wrap break-words">
                      {msg.message}
                    </p>
                    
                    {/* 操作按钮 */}
                    <div className="flex items-center gap-4 mt-2">
                      <button
                        onClick={() => handleLike(msg.id)}
                        disabled={likedIds.has(msg.id)}
                        className={`flex items-center gap-1 text-sm transition ${
                          likedIds.has(msg.id)
                            ? "text-pink-500 cursor-default"
                            : "text-gray-400 hover:text-pink-500"
                        }`}
                      >
                        <span>{likedIds.has(msg.id) ? "❤️" : "🤍"}</span>
                        <span>{msg.likes || 0}</span>
                      </button>
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="text-gray-400 hover:text-red-500 text-sm transition"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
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
