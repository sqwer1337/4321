import React, { useEffect, useState, useRef } from "react";
import "../css/profile.css";
import "../css/create-post.css";
import Post from "../components/Post";

const ProfilePage = ({ user, onLogout }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [about, setAbout] = useState(user?.about || "");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [postContent, setPostContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [userPosts, setUserPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setAbout(user?.about || "");
  }, [user?.about]);

  useEffect(() => {
    if (isEditing) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isEditing]);

  // Загрузка постов пользователя
  useEffect(() => {
    if (activeTab === "posts") {
      fetchUserPosts();
    } else {
      fetchLikedPosts();
    }
  }, [activeTab]);

  const fetchUserPosts = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("userToken");
      
      const res = await fetch(
        "https://api.khametovamilanka.online/api/posts/user",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      const data = await res.json();
      
      if (res.ok) {
        setUserPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Ошибка загрузки постов:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLikedPosts = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("userToken");
      
      const res = await fetch(
        "https://api.khametovamilanka.online/api/posts/liked",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      const data = await res.json();
      
      if (res.ok) {
        setLikedPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Ошибка загрузки лайков:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRegisterDate = (date) => {
    if (!date) return "Неизвестно";

    const formatted = new Date(date).toLocaleDateString("ru-RU", {
      month: "long",
      year: "numeric",
    });

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  const closeModal = () => {
    setIsEditing(false);
    setAbout(user?.about || "");
  };

  const handleSaveAbout = async () => {
    try {
      setIsSaving(true);
      const token = localStorage.getItem("userToken");

      const res = await fetch(
        "https://api.khametovamilanka.online/api/user/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ about }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setMessage(data?.message || "Профиль обновлен");
        setIsEditing(false);
      } else {
        setMessage(data?.error || "Ошибка при обновлении");
      }
    } catch (error) {
      setMessage("Ошибка соединения");
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePublish = async () => {
    if (!postContent.trim() && !selectedImage) {
      setMessage("Напишите текст или добавьте изображение");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      setIsPublishing(true);
      const token = localStorage.getItem("userToken");

      const formData = new FormData();
      formData.append('content', postContent);
      if (selectedImage) {
        formData.append('image', selectedImage);
      }

      const res = await fetch(
        "https://api.khametovamilanka.online/api/posts/create",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await res.json();

      if (res.ok) {
        setMessage("Пост опубликован!");
        setPostContent("");
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        // Сброс высоты textarea
        const textarea = document.querySelector('.u13FLJio');
        if (textarea) {
          textarea.style.height = 'auto';
        }
        // Обновляем список постов
        fetchUserPosts();
      } else {
        setMessage(data?.error || "Ошибка при публикации");
      }
    } catch (error) {
      setMessage("Ошибка соединения");
    } finally {
      setIsPublishing(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="BLErSWUX">
          {/* <img
            src="https://cdn.xn--d1ah4a.com/images/a9484ecd-3ec5-4e76-88c6-9bac626a2f69.png"
            alt="Banner"
          /> */}
        </div>

        <div className="r2TckDeC">
          <div className="h-5Dd8A9">
            <div className="profile-avatar-wrapper">
              {user?.clan_avatar ? (
                <img
                  src={user.clan_avatar}
                  alt={user?.clan_name || "clan avatar"}
                  className="profile-avatar"
                />
              ) : (
                <div className="profile-avatar placeholder-avatar">
                  {user?.username?.charAt(0)?.toUpperCase() || "?"}
                </div>
              )}

              <span
                className={`status-dot ${user?.is_online ? "online" : "offline"}`}
                title={user?.is_online ? "В сети" : "Не в сети"}
              />
            </div>

            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="edit-btn"
            >
              Редактировать
            </button>
          </div>

          <div className="profile-main-info">
            <h1 className="profile-username">
              <div className="Xnp1EFrD">@</div>{user?.username || "Пользователь"}
            </h1>

            <div className="about-view">
              <p className="profile-about">
                {user?.about?.trim() || "О себе"}
              </p>
            </div>

            <div className="profile-meta">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="16px"
                viewBox="0 -960 960 960"
                width="16px"
                fill="#ffffff80"
              >
                <path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z" />
              </svg>

              <span>Регистрация: {formatRegisterDate(user?.registered_at)}</span>
            </div>

            {user?.clan_name && (
              <div className="profile-clan">
                Вы в клане: <span>{user.clan_name}</span>
              </div>
            )}

            {message && <div className="profile-message">{message}</div>}
          </div>
        </div>

        <header className='header-post'>
          <div 
            className={`link ${activeTab === "posts" ? "active" : ""}`}
            onClick={() => setActiveTab("posts")}
          >
            Мои посты
          </div>
          <div 
            className={`link ${activeTab === "likes" ? "active" : ""}`}
            onClick={() => setActiveTab("likes")}
          >
            Лайки
          </div>
        </header>

        <div className="crrL7XgI">
          <div className="post-top">
            <div className="GKtAeZvh mKywUPJV">
              <img src={user?.clan_avatar} alt="avatar" />
            </div>

            <textarea
              className="u13FLJio"
              placeholder="Что нового?"
              rows={1}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 250) + 'px';
              }}
            />
          </div>

          {/* Превью изображения */}
          {imagePreview && (
            <div className="image-preview-container">
              <div className="image-preview-wrapper">
                <img src={imagePreview} alt="Preview" className="image-preview" />
                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={removeImage}
                  aria-label="Удалить изображение"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path><path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                </button>
              </div>
            </div>
          )}

          <div className="post-bottom">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageSelect}
            />
            <button
              type="button"
              className="attach-btn"
              aria-label="Прикрепить файл"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#ffffff"><path d="M720-330q0 104-73 177T470-80q-104 0-177-73t-73-177v-370q0-75 52.5-127.5T400-880q75 0 127.5 52.5T580-700v350q0 46-32 78t-78 32q-46 0-78-32t-32-78v-370h80v370q0 13 8.5 21.5T470-320q13 0 21.5-8.5T500-350v-350q-1-42-29.5-71T400-800q-42 0-71 29t-29 71v370q-1 71 49 120.5T470-160q70 0 119-49.5T640-330v-390h80v390Z"/></svg>
            </button>

            <button
              type="button"
              className="publish-btn"
              onClick={handlePublish}
              disabled={isPublishing}
            >
              {isPublishing ? "Публикация..." : "Опубликовать"}
            </button>
          </div>
        </div>

        {/* Контент вкладок */}
        <div className="posts-container">
          {isLoading ? (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          ) : (
            <>
              {activeTab === "posts" && (
                <>
                  {userPosts.length > 0 ? (
                    userPosts.map((post) => (
                      <Post key={post.id} post={post} user={user} />
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>У вас пока нет постов</p>
                      <p className="empty-state-hint">Напишите что-нибудь, чтобы поделиться со всеми!</p>
                    </div>
                  )}
                </>
              )}

              {activeTab === "likes" && (
                <>
                  {likedPosts.length > 0 ? (
                    likedPosts.map((post) => (
                      <Post key={post.id} post={post} user={user} />
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>Лайков пока нет</p>
                      <p className="empty-state-hint">Поставьте лайк постам, которые вам нравятся!</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="profile-modal-overlay" onClick={closeModal}>
          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="profile-modal-header">
              <h2 className="profile-modal-title">Редактировать описание</h2>

              <button
                type="button"
                className="profile-modal-close"
                onClick={closeModal}
                aria-label="Закрыть"
              >
                ×
              </button>
            </div>

            <div className="profile-modal-body">
              <textarea
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Расскажите о себе..."
                rows="6"
                className="about-textarea"
              />
            </div>

            <div className="about-actions">
              <button
                onClick={handleSaveAbout}
                disabled={isSaving}
                className="save-btn"
                type="button"
              >
                {isSaving ? "Сохранение..." : "Сохранить"}
              </button>

              <button
                type="button"
                onClick={closeModal}
                className="cancel-btn"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;