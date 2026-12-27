const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Public catalogue lists are reused for 30s so going back to a page is instant.
const cache = new Map();
const CACHEABLE = /^\/api\/products(\?|\/categories$|$)/;

export async function apiFetch(path, options = {}) {
  const isGet = !options.method || options.method === "GET";
  if (!isGet) cache.clear();
  const hit = isGet && cache.get(path);
  if (hit && Date.now() - hit.at < 30000) return hit.data;
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  if (!isGet) cache.clear();
  else if (typeof window !== "undefined" && CACHEABLE.test(path)) cache.set(path, { at: Date.now(), data });
  return data;
}

export const fetchProducts  = (p = {}) => apiFetch(`/api/products?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const fetchProduct   = (slug)   => apiFetch(`/api/products/${slug}`);
export const fetchCategories= ()       => apiFetch("/api/products/categories");
export const createProduct  = (body)   => apiFetch("/api/products", { method:"POST", body:JSON.stringify(body) });
export const updateProduct  = (id, b)  => apiFetch(`/api/products/${id}`, { method:"PATCH", body:JSON.stringify(b) });
export const deleteProduct  = (id)     => apiFetch(`/api/products/${id}`, { method:"DELETE" });

export const createOrder    = (body)   => apiFetch("/api/orders", { method:"POST", body:JSON.stringify(body) });
export const fetchOrders    = ()       => apiFetch("/api/orders");
export const fetchOrder     = (id)     => apiFetch(`/api/orders/${id}`);
export const fetchDownloads = ()       => apiFetch("/api/orders/downloads");
export const fetchWishlist  = ()       => apiFetch("/api/orders/wishlist");
export const toggleWishlist = (pid)    => apiFetch(`/api/orders/wishlist/${pid}`, { method:"POST" });
export const checkWishlist  = (pid)    => apiFetch(`/api/orders/wishlist/check/${pid}`);

// Seller
export const fetchSellerStats    = ()         => apiFetch("/api/seller/stats");
export const fetchSellerProducts = (p = {})   => apiFetch(`/api/seller/products?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const fetchCreatorProfile = (username) => apiFetch(`/api/seller/profile/${username}`);

// Reviews
export const fetchReviews  = (productId)        => apiFetch(`/api/reviews/${productId}`);
export const createReview  = (productId, body)   => apiFetch(`/api/reviews/${productId}`, { method:"POST", body:JSON.stringify(body) });
export const deleteReview  = (productId)         => apiFetch(`/api/reviews/${productId}`, { method:"DELETE" });

// Users
export const fetchMe       = ()          => apiFetch("/api/users/me");
export const updateMe      = (body)      => apiFetch("/api/users/me", { method:"PATCH", body:JSON.stringify(body) });
export const toggleFollow  = (userId)    => apiFetch(`/api/users/follow/${userId}`, { method:"POST" });
export const checkFollow   = (userId)    => apiFetch(`/api/users/follow/${userId}/check`);
export const checkAvailability = (email, username) => apiFetch(`/api/users/availability?${new URLSearchParams({ email: email||"", username: username||"" })}`);
export const fetchFollowers = ()         => apiFetch("/api/users/followers");
export const fetchFollowing = ()         => apiFetch("/api/users/following");

// Seller analytics
export const fetchSellerAnalytics = ()   => apiFetch("/api/seller/analytics");

// Jobs — hiring & collaboration
export const fetchJobs             = (p={}) => apiFetch(`/api/jobs?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const fetchJob               = (id)        => apiFetch(`/api/jobs/${id}`);
export const createJob              = (body)       => apiFetch("/api/jobs", { method:"POST", body:JSON.stringify(body) });
export const updateJobStatus        = (id, status) => apiFetch(`/api/jobs/${id}/status`, { method:"PATCH", body:JSON.stringify({ status }) });
export const deleteJob              = (id)         => apiFetch(`/api/jobs/${id}`, { method:"DELETE" });
export const fetchMyJobs            = ()           => apiFetch("/api/jobs/mine/posted");
export const applyToJob             = (id, body)   => apiFetch(`/api/jobs/${id}/apply`, { method:"POST", body:JSON.stringify(body) });
export const fetchApplicants        = (id)         => apiFetch(`/api/jobs/${id}/applicants`);
export const updateApplicationStatus = (jobId, applicationId, status) =>
  apiFetch(`/api/jobs/${jobId}/applicants/${applicationId}`, { method:"PATCH", body:JSON.stringify({ status }) });
export const fetchMyApplications    = ()           => apiFetch("/api/jobs/mine/applications");

// Coupons
export const createCoupon   = (body)         => apiFetch("/api/coupons", { method:"POST", body:JSON.stringify(body) });
export const fetchMyCoupons = ()             => apiFetch("/api/coupons/mine");
export const updateCoupon   = (id, body)     => apiFetch(`/api/coupons/${id}`, { method:"PATCH", body:JSON.stringify(body) });
export const deleteCoupon   = (id)           => apiFetch(`/api/coupons/${id}`, { method:"DELETE" });
export const validateCoupon = (code, productIds) => apiFetch("/api/coupons/validate", { method:"POST", body:JSON.stringify({ code, productIds }) });

// Bundles
export const createBundle    = (body) => apiFetch("/api/bundles", { method:"POST", body:JSON.stringify(body) });
export const fetchMyBundles  = ()     => apiFetch("/api/bundles/mine");
export const fetchBundleItems = (id) => apiFetch(`/api/bundles/${id}/items`);
export const deleteBundle    = (id)   => apiFetch(`/api/bundles/${id}`, { method:"DELETE" });

// Admin
export const fetchAdminOverview     = ()             => apiFetch("/api/admin/overview");
export const fetchAdminUsers        = (p={})          => apiFetch(`/api/admin/users?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const updateAdminUserRole    = (id, role)       => apiFetch(`/api/admin/users/${id}/role`, { method:"PATCH", body:JSON.stringify({ role }) });
export const toggleAdminUserVerified = (id, isVerified) => apiFetch(`/api/admin/users/${id}/verified`, { method:"PATCH", body:JSON.stringify({ isVerified }) });
export const toggleAdminUserSuspended = (id, isSuspended) => apiFetch(`/api/admin/users/${id}/suspend`, { method:"PATCH", body:JSON.stringify({ isSuspended }) });
export const fetchAdminProducts     = (p={})          => apiFetch(`/api/admin/products?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const updateAdminProductStatus = (id, status)   => apiFetch(`/api/admin/products/${id}/status`, { method:"PATCH", body:JSON.stringify({ status }) });
export const toggleAdminProductFeatured = (id, isFeatured) => apiFetch(`/api/admin/products/${id}/featured`, { method:"PATCH", body:JSON.stringify({ isFeatured }) });
export const deleteAdminProduct     = (id)            => apiFetch(`/api/admin/products/${id}`, { method:"DELETE" });
export const createAdminCategory    = (body)          => apiFetch("/api/admin/categories", { method:"POST", body:JSON.stringify(body) });
export const updateAdminCategory    = (id, body)      => apiFetch(`/api/admin/categories/${id}`, { method:"PATCH", body:JSON.stringify(body) });
export const deleteAdminCategory    = (id)            => apiFetch(`/api/admin/categories/${id}`, { method:"DELETE" });
export const fetchAdminOrders       = (p={})          => apiFetch(`/api/admin/orders?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);

// Gamification
export const fetchMyGamification   = ()       => apiFetch("/api/gamification/mine");
export const fetchUserGamification = (userId) => apiFetch(`/api/gamification/${userId}`);
export const fetchLeaderboard      = ()       => apiFetch("/api/gamification/leaderboard");

// Cart
export const fetchCart       = ()            => apiFetch("/api/cart");
export const fetchCartCount  = ()            => apiFetch("/api/cart/count");
export const checkCart       = (productId)   => apiFetch(`/api/cart/${productId}/check`);
export const addToCart       = (productId)   => apiFetch(`/api/cart/${productId}`, { method:"POST" });
export const removeFromCart  = (productId)   => apiFetch(`/api/cart/${productId}`, { method:"DELETE" });
export const clearCart       = ()            => apiFetch("/api/cart", { method:"DELETE" });

// Support
export const createTicket        = (body)          => apiFetch("/api/support/tickets", { method:"POST", body:JSON.stringify(body) });
export const fetchMyTickets      = ()               => apiFetch("/api/support/tickets/mine");
export const fetchAllTickets     = (p={})           => apiFetch(`/api/support/tickets/all?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const fetchTicket         = (id)             => apiFetch(`/api/support/tickets/${id}`);
export const replyToTicket       = (id, body)       => apiFetch(`/api/support/tickets/${id}/reply`, { method:"POST", body:JSON.stringify({ body }) });
export const updateTicketStatus  = (id, status)     => apiFetch(`/api/support/tickets/${id}/status`, { method:"PATCH", body:JSON.stringify({ status }) });

// Blog
export const fetchBlogPosts      = (p={})    => apiFetch(`/api/blog/posts?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const fetchBlogPost       = (slug)    => apiFetch(`/api/blog/posts/${slug}`);
export const fetchAllBlogPosts   = ()        => apiFetch("/api/blog/admin");
export const fetchBlogPostForEdit = (id)     => apiFetch(`/api/blog/admin/${id}`);
export const createBlogPost      = (body)    => apiFetch("/api/blog", { method:"POST", body:JSON.stringify(body) });
export const updateBlogPost      = (id, body)=> apiFetch(`/api/blog/${id}`, { method:"PATCH", body:JSON.stringify(body) });
export const deleteBlogPost      = (id)      => apiFetch(`/api/blog/${id}`, { method:"DELETE" });

// Notifications
export const fetchNotifications = ()     => apiFetch("/api/notifications");
export const markAllRead        = ()     => apiFetch("/api/notifications/read-all", { method:"PATCH" });
export const markRead           = (id)   => apiFetch(`/api/notifications/${id}/read`, { method:"PATCH" });
export const deleteNotification = (id)   => apiFetch(`/api/notifications/${id}`, { method:"DELETE" });

// Community
export const fetchPosts    = (p = {})    => apiFetch(`/api/community?${new URLSearchParams(Object.fromEntries(Object.entries(p).filter(([,v])=>v!=null&&v!==""))).toString()}`);
export const fetchPost     = (id)        => apiFetch(`/api/community/${id}`);
export const createPost    = (body)      => apiFetch("/api/community", { method:"POST", body:JSON.stringify(body) });
export const deletePost    = (id)        => apiFetch(`/api/community/${id}`, { method:"DELETE" });
export const createReply   = (id, body)  => apiFetch(`/api/community/${id}/reply`, { method:"POST", body:JSON.stringify(body) });
export const votePost      = (id)        => apiFetch(`/api/community/${id}/vote`, { method:"POST" });

// Messages
export const fetchConversations   = ()               => apiFetch("/api/messages/conversations");
export const fetchUnreadMessages  = ()               => apiFetch("/api/messages/unread-count");
export const startConversation    = (body)           => apiFetch("/api/messages/start", { method:"POST", body:JSON.stringify(body) });
export const fetchThread          = (conversationId) => apiFetch(`/api/messages/conversations/${conversationId}`);
export const sendMessage          = (conversationId, body) => apiFetch(`/api/messages/conversations/${conversationId}`, { method:"POST", body:JSON.stringify({ body }) });

// Courses
export const fetchCurriculum   = (pid)          => apiFetch(`/api/courses/${pid}/curriculum`);
export const enrollCourse      = (pid)          => apiFetch(`/api/courses/${pid}/enroll`, { method:"POST" });
export const updateProgress    = (pid, lid, b)  => apiFetch(`/api/courses/${pid}/lessons/${lid}/progress`, { method:"PATCH", body:JSON.stringify(b) });
export const saveCurriculum    = (pid, body)    => apiFetch(`/api/courses/${pid}/curriculum`, { method:"PUT", body:JSON.stringify(body) });
export const fetchEnrolled     = ()             => apiFetch("/api/courses/enrolled");
