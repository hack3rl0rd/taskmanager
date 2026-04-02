import { useState } from 'react';
import { Send, CheckCircle2, Reply, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { Comment } from '@/types';

interface CommentBoxProps {
  comments: Comment[];
  onSubmit: (content: string, parentId?: string) => void;
  onResolve?: (commentId: string) => void;
}

export function CommentBox({ comments, onSubmit, onResolve }: CommentBoxProps) {
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSubmit(content, replyTo || undefined);
    setContent('');
    setReplyTo(null);
  };

  const rootComments = comments.filter((c) => !c.parentId);

  const getReplies = (parentId: string) =>
    comments.filter((c) => c.parentId === parentId);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquare className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold text-foreground">
          Comments ({comments.length})
        </h3>
      </div>

      {/* Comment list */}
      <div className="space-y-3">
        {rootComments.map((comment) => (
          <div key={comment.id} className="space-y-2">
            <div
              className={cn(
                'rounded-lg border border-border p-3',
                comment.resolved && 'opacity-60'
              )}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-primary">
                      {(comment.author?.name ?? comment.userId ?? '?').charAt(0)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-foreground">
                    {comment.author?.name ?? comment.userId ?? 'Unknown'}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {!comment.resolved && onResolve && (
                    <button
                      onClick={() => onResolve(comment.id)}
                      className="text-[10px] text-muted-foreground hover:text-success flex items-center gap-0.5 transition-colors"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Resolve
                    </button>
                  )}
                  <button
                    onClick={() => setReplyTo(comment.id)}
                    className="text-[10px] text-muted-foreground hover:text-primary flex items-center gap-0.5 transition-colors"
                  >
                    <Reply className="w-3 h-3" /> Reply
                  </button>
                </div>
              </div>
              <p className="text-sm text-foreground">{comment.content}</p>
              {comment.resolved && (
                <span className="text-[10px] text-success font-medium mt-1 inline-block">✓ Resolved</span>
              )}
            </div>

            {/* Replies */}
            {getReplies(comment.id).map((reply) => (
              <div key={reply.id} className="ml-6 rounded-lg border border-border p-3 bg-muted/30">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-[9px] font-bold text-primary">
                      {(reply.author?.name ?? reply.userId ?? '?').charAt(0)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-foreground">
                    {reply.author?.name ?? reply.userId ?? 'Unknown'}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(reply.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-foreground">{reply.content}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="space-y-2 pt-2 border-t border-border">
        {replyTo && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Reply className="w-3 h-3" />
            Replying to comment
            <button onClick={() => setReplyTo(null)} className="text-destructive hover:underline">
              Cancel
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <Textarea
            placeholder="Write a comment..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[60px] text-sm resize-none"
          />
          <Button size="sm" onClick={handleSubmit} disabled={!content.trim()} className="self-end">
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
