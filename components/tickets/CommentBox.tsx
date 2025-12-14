'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Send, Star, Lock, User } from 'lucide-react';
import Button from '../ui/Button';

interface CommentUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
}

interface Comment {
  _id: string;
  ticketId: string;
  userId: CommentUser;
  message: string;
  official: boolean;
  isInternal: boolean;
  createdAt: string;
}

interface CommentBoxProps {
  ticketId: string;
  comments: Comment[];
  onAddComment: (message: string, official?: boolean, isInternal?: boolean) => Promise<void>;
  canMarkOfficial?: boolean;
  canMarkInternal?: boolean;
  isLoading?: boolean;
}

export default function CommentBox({
  ticketId,
  comments,
  onAddComment,
  canMarkOfficial = false,
  canMarkInternal = false,
  isLoading = false,
}: CommentBoxProps) {
  const [message, setMessage] = useState('');
  const [official, setOfficial] = useState(false);
  const [isInternal, setIsInternal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);
    try {
      await onAddComment(message, official, isInternal);
      setMessage('');
      setOfficial(false);
      setIsInternal(false);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Comments List */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem key={comment._id} comment={comment} />
        ))}
        
        {comments.length === 0 && !isLoading && (
          <div className="text-center py-8 text-gray-500">
            <p>No hay comentarios aún</p>
            <p className="text-sm">Sé el primero en comentar</p>
          </div>
        )}
        
        {isLoading && (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse flex gap-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
                  <div className="h-20 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escribe tu comentario..."
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg resize-none
              focus:outline-none focus:border-[#fbbf24] focus:ring-2 focus:ring-[#fef3c7]
              placeholder:text-gray-400"
          />
        </div>

        {/* Options */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Mark as official */}
            {canMarkOfficial && (
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-gray-900">
                <input
                  type="checkbox"
                  checked={official}
                  onChange={(e) => setOfficial(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-[#fbbf24] focus:ring-[#fbbf24]"
                />
                <Star className="w-4 h-4" />
                Respuesta oficial
              </label>
            )}

            {/* Mark as internal */}
            {canMarkInternal && (
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-gray-900">
                <input
                  type="checkbox"
                  checked={isInternal}
                  onChange={(e) => setIsInternal(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-[#fbbf24] focus:ring-[#fbbf24]"
                />
                <Lock className="w-4 h-4" />
                Nota interna
              </label>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={submitting}
            disabled={!message.trim()}
            leftIcon={<Send className="w-4 h-4" />}
          >
            Enviar
          </Button>
        </div>
      </form>
    </div>
  );
}

// Componente individual de comentario
function CommentItem({ comment }: { comment: Comment }) {
  const isAdmin = comment.userId.role === 'admin';

  return (
    <div
      className={`flex gap-4 ${comment.isInternal ? 'opacity-75' : ''}`}
    >
      {/* Avatar */}
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
          isAdmin ? 'bg-black' : 'bg-[#fbbf24]'
        }`}
      >
        {comment.userId.image ? (
          <img
            src={comment.userId.image}
            alt={comment.userId.name}
            className="w-10 h-10 rounded-full"
          />
        ) : (
          <User className={`w-5 h-5 ${isAdmin ? 'text-white' : 'text-black'}`} />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-gray-900">{comment.userId.name}</span>
          {isAdmin && (
            <span className="px-2 py-0.5 bg-black text-white text-xs rounded-full">
              Admin
            </span>
          )}
          {comment.official && (
            <span className="px-2 py-0.5 bg-[#fbbf24] text-black text-xs rounded-full flex items-center gap-1">
              <Star className="w-3 h-3" />
              Oficial
            </span>
          )}
          {comment.isInternal && (
            <span className="px-2 py-0.5 bg-gray-200 text-gray-700 text-xs rounded-full flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Interno
            </span>
          )}
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(comment.createdAt), {
              addSuffix: true,
              locale: es,
            })}
          </span>
        </div>

        <div
          className={`mt-2 p-4 rounded-lg ${
            comment.official
              ? 'bg-[#fef3c7] border-2 border-[#fbbf24]'
              : comment.isInternal
              ? 'bg-gray-100 border-2 border-dashed border-gray-300'
              : 'bg-gray-50'
          }`}
        >
          <p className="text-gray-700 whitespace-pre-wrap">{comment.message}</p>
        </div>

      </div>
    </div>
  );
}

