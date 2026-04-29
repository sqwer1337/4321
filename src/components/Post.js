import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../css/post.css';

const Post = ({ post, user, onLike, onComment, onShare }) => {
  const [isLiked, setIsLiked] = useState(post?.is_liked || false);
  const [likesCount, setLikesCount] = useState(post?.likes_count || 0);
  const [viewsCount, setViewsCount] = useState(post?.views_count || 0);
  const [commentsCount, setCommentsCount] = useState(post?.comments_count || 0);
  const [showComments, setShowComments] = useState(false);
  const [viewRecorded, setViewRecorded] = useState(false);

  useEffect(() => {
    // Увеличиваем счетчик просмотров только один раз
    const incrementViews = async () => {
      if (viewRecorded) return;
      
      try {
        const token = localStorage.getItem("userToken");
        const response = await fetch(`https://api.khametovamilanka.online/api/posts/${post.id}/view`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          setViewRecorded(true);
          setViewsCount(prev => prev + 1);
        }
      } catch (error) {
        console.error('Error incrementing views:', error);
      }
    };
    
    incrementViews();
  }, [post.id, viewRecorded]);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    
    if (diffMinutes < 60) {
      return `${diffMinutes} мин. назад`;
    } else if (diffHours < 24) {
      return `${diffHours} ч. назад`;
    } else if (diffDays < 7) {
      return `${diffDays} д. назад`;
    } else {
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    }
  };

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("userToken");
      const url = `https://api.khametovamilanka.online/api/posts/${post.id}/like`;
      
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (res.ok) {
        const data = await res.json();
        setIsLiked(data.liked);
        setLikesCount(prev => data.liked ? prev + 1 : prev - 1);
        if (onLike) onLike(post.id);
      }
    } catch (error) {
      console.error('Ошибка при лайке:', error);
    }
  };

  const handleComment = () => {
    setShowComments(!showComments);
    if (onComment) onComment(post.id);
  };

  // Данные автора берутся напрямую из post
  const authorUsername = post?.username || post?.author?.username || 'Пользователь';
  const authorClanName = post?.clan_name || post?.author?.clan_name;
  const authorClanAvatar = post?.clan_avatar || post?.author?.clan_avatar;

  return (
    <div className="post-card">
        <div className="post-avatar">
            {authorClanAvatar ? (
                <img src={authorClanAvatar} alt={authorUsername} />
            ) : (
                <div className="avatar-placeholder">
                {authorUsername?.charAt(0)?.toUpperCase() || '?'}
                </div>
            )}
        </div>

        <div className='post-cont-wi'>
            {/* Шапка поста */}
            <div className="post-header">
                <div className="post-author">
                <div className="post-author-info">
                    <div className="post-author-name">
                        {authorClanName && (
                            <span className="clan-badge">{authorClanName}</span>
                        )}
                        <Link to={`/profile/${authorUsername}`} className="author-link">
                            {authorUsername}
                        </Link>
                        <div className="post-meta">
                            <span className="post-date">{formatDate(post?.created_at)}</span>
                        </div>
                    </div>
                </div>
                </div>
            </div>

            {/* Контент поста */}
            <div className="post-content">
                <div className="post-text">
                {post?.content}
                </div>
                
                {/* Изображение поста */}
                {post?.image_url && (
                <div className="post-image-container">
                    <img 
                    src={post.image_url} 
                    alt="Post content" 
                    className="post-image"
                    onClick={() => window.open(post.image_url, '_blank')}
                    onError={(e) => {
                        console.error('Image failed to load:', post.image_url);
                        e.target.style.display = 'none';
                    }}
                    />
                </div>
                )}
            </div>

            {/* Действия с постом */}
            <div className="post-act">
                <div className='post-actions'>
                    <button 
                    className={`action-btn like-btn ${isLiked ? 'liked' : ''}`}
                    onClick={handleLike}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 26 26"><path fill="currentColor" d="M17.869 3.889c-2.096 0-3.887 1.494-4.871 2.524c-.984-1.03-2.771-2.524-4.866-2.524C4.521 3.889 2 6.406 2 10.009c0 3.97 3.131 6.536 6.16 9.018c1.43 1.173 2.91 2.385 4.045 3.729c.191.225.471.355.765.355h.058c.295 0 .574-.131.764-.355c1.137-1.344 2.616-2.557 4.047-3.729C20.867 16.546 24 13.98 24 10.009c0-3.603-2.521-6.12-6.131-6.12"/></svg>
                    <span>{likesCount}</span>
                    </button>
                    
                    <button 
                    className="action-btn comment-btn"
                    onClick={handleComment}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><title>Bxs-comment-detail SVG Icon</title><path d="M20 1.999H4c-1.103 0-2 .897-2 2v18l4-4h14c1.103 0 2-.897 2-2v-12c0-1.103-.897-2-2-2zm-6 11H7v-2h7v2zm3-4H7v-2h10v2z" fill="currentColor"/></svg>
                    <span>{commentsCount}</span>
                    </button>
                </div>

                <button className="action-btn post-views">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    <span>{viewsCount}</span>
                </button>
            </div>

            {/* Комментарии */}
            {showComments && (
                <div className="post-comments">
                <div className="comments-placeholder">
                    <p>Комментарии скоро будут доступны</p>
                </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default Post;