"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Download, Star, ShieldCheck, Calendar, HardDrive, Tag, ArrowLeft, Heart, Play, MessageCircle, ShoppingCart, Check, ChevronDown, HelpCircle } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/products/ProductCard";
import { addRecent } from "@/lib/recent";
import { fetchProduct, createOrder, toggleWishlist, checkWishlist, fetchReviews, createReview, startConversation, validateCoupon, fetchBundleItems, checkCart, addToCart, removeFromCart, fetchProducts } from "@/lib/api";
import { notifyCartUpdated } from "@/lib/cartEvents";
import { useAuth } from "@/context/AuthContext";
import clsx from "clsx";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [messaging, setMessaging] = useState(false);
  const [product, setProduct]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [notFound, setNotFound]     = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [purchased, setPurchased]   = useState(false);
  const [purchaseErr, setPurchaseErr] = useState("");
  const [reviews, setReviews]       = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating:0, title:"", body:"" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewErr, setReviewErr]   = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponApplying, setCouponApplying] = useState(false);
  const [couponErr, setCouponErr]   = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount, total }
  const [bundleItems, setBundleItems] = useState([]);
  const [inCart, setInCart] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [related, setRelated] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    if (!slug) return;
    fetchProduct(slug)
      .then(d => { setProduct(d); addRecent(d); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  useEffect(() => {
    if (!product || !user) return;
    checkWishlist(product.id)
      .then(d => setWishlisted(d.wishlisted))
      .catch(() => {});
    checkCart(product.id)
      .then(d => setInCart(d.inCart))
      .catch(() => {});
  }, [product, user]);

  useEffect(() => {
    if (!product) return;
    fetchReviews(product.id).then(d => setReviews(d.reviews || [])).catch(() => {});
  }, [product]);

  useEffect(() => {
    if (!product || product.product_type !== "bundle") return;
    fetchBundleItems(product.id).then(d => setBundleItems(d.items || [])).catch(() => {});
  }, [product]);

  useEffect(() => {
    if (!product) return;
    fetchProducts({ category: product.category_slug || undefined, limit: 5 })
      .then(d => setRelated((d.products || []).filter(p => p.id !== product.id).slice(0, 4)))
      .catch(() => {});
  }, [product]);

  async function handleWishlist() {
    if (!user) { window.location.href = "/login"; return; }
    try {
      const d = await toggleWishlist(product.id);
      setWishlisted(d.wishlisted);
    } catch {}
  }

  async function handleAddToCart() {
    if (!user) { window.location.href = "/login"; return; }
    if (addingToCart || inCart) return;
    setAddingToCart(true);
    try {
      await addToCart(product.id);
      setInCart(true);
      notifyCartUpdated();
    } catch (err) {
      setPurchaseErr(err.message || "Couldn't add to cart.");
    }
    setAddingToCart(false);
  }

  async function handleMessageSeller() {
    if (!user) { window.location.href = "/login"; return; }
    if (messaging) return;
    setMessaging(true);
    try {
      const d = await startConversation({ recipientId: product.seller_id, productId: product.id });
      router.push(`/dashboard/messages/${d.conversationId}`);
    } catch {
      setMessaging(false);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!reviewForm.rating) { setReviewErr("Please select a star rating."); return; }
    setSubmittingReview(true); setReviewErr("");
    try {
      const newReview = await createReview(product.id, reviewForm);
      setReviews(prev => [{ ...newReview, buyer_name: user.name, buyer_username: user.username }, ...prev.filter(r => r.buyer_id !== user.id)]);
      setReviewForm({ rating:0, title:"", body:"" });
    } catch (err) { setReviewErr(err.message || "Failed to submit review."); }
    finally { setSubmittingReview(false); }
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponApplying(true); setCouponErr("");
    try {
      const d = await validateCoupon(couponInput.trim(), [product.id]);
      setAppliedCoupon(d);
    } catch (err) {
      setCouponErr(err.message || "Invalid coupon.");
      setAppliedCoupon(null);
    }
    setCouponApplying(false);
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponErr("");
  }

  async function handlePurchase() {
    if (!user) { window.location.href = "/login"; return; }
    setPurchasing(true); setPurchaseErr("");
    try {
      await createOrder({ product_ids: [product.id], coupon_code: appliedCoupon?.code });
      setPurchased(true);
      if (inCart) {
        removeFromCart(product.id).then(() => { setInCart(false); notifyCartUpdated(); }).catch(() => {});
      }
    } catch (err) {
      setPurchaseErr(err.message || "Purchase failed. Please try again.");
    } finally { setPurchasing(false); }
  }

  if (loading)  return <LoadingSkeleton />;
  if (notFound) return <NotFound />;
  if (!product) return null;

  const isFree = Number(product.price) === 0;
  const hasDiscount = product.compare_price && Number(product.compare_price) > Number(product.price);
  const discountPct = hasDiscount ? Math.round((1 - Number(product.price)/Number(product.compare_price))*100) : null;
  const allImages = [
    ...(product.thumbnail_url ? [{ url:product.thumbnail_url, alt:product.title }] : []),
    ...(product.images || []),
  ];

  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-north-text-3 mb-6">
          <Link href="/explore" className="hover:text-north-text-2 flex items-center gap-1 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Explore
          </Link>
          {product.category_name && (
            <><span>/</span>
            <Link href={`/explore?category=${product.category_slug}`} className="hover:text-north-text-2 transition-colors">
              {product.category_name}
            </Link></>
          )}
          <span>/</span>
          <span className="text-north-text-2 truncate max-w-[200px]">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Left col */}
          <div className="lg:col-span-3 space-y-6">
            {/* Main image */}
            <div className="relative bg-north-border/[0.03] border border-north-border/[0.06] rounded-2xl overflow-hidden aspect-video">
              {allImages[activeImage]?.url
                ? <img src={allImages[activeImage].url} alt={allImages[activeImage].alt||product.title} className="w-full h-full object-cover"/>
                : <div className="w-full h-full flex items-center justify-center text-north-text-3 text-sm">No preview available</div>}
              {product.preview_url && activeImage === 0 && (
                <a href={product.preview_url} target="_blank" rel="noopener noreferrer"
                  className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
                  <div className="w-14 h-14 rounded-full bg-north-border/20 backdrop-blur-sm flex items-center justify-center">
                    <Play className="w-6 h-6 text-north-text ml-0.5" fill="white"/>
                  </div>
                </a>
              )}
            </div>

            {/* Thumbnail strip */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={clsx("flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors",
                      activeImage===i ? "border-accent" : "border-north-border/[0.06] hover:border-north-border/20")}>
                    <img src={img.url} alt="" className="w-full h-full object-cover"/>
                  </button>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
              <h2 className="font-display font-semibold text-north-text text-lg mb-4">About this product</h2>
              {product.description
                ? <p className="text-north-text-2 text-sm leading-relaxed whitespace-pre-line">{product.description}</p>
                : <p className="text-north-text-3 text-sm italic">No description provided.</p>}
            </div>

            {/* Bundle contents */}
            {product.product_type === "bundle" && bundleItems.length > 0 && (
              <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
                <h2 className="font-display font-semibold text-north-text text-lg mb-4">What's included ({bundleItems.length})</h2>
                <div className="space-y-3">
                  {bundleItems.map(item => (
                    <Link key={item.id} href={`/products/${item.slug}`}
                      className="flex items-center gap-3 group -mx-2 px-2 py-1.5 rounded-xl hover:bg-north-border/[0.04] transition-colors">
                      <div className="w-14 h-10 rounded-lg overflow-hidden bg-north-border/5 flex-shrink-0">
                        {item.thumbnail_url
                          ? <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" />
                          : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-north-text group-hover:text-accent transition-colors truncate">{item.title}</p>
                      </div>
                      <span className="text-xs text-north-text-3 flex-shrink-0">₹{Number(item.price).toLocaleString()}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 px-3 py-1 rounded-full bg-north-border/[0.05] border border-north-border/[0.08] text-xs text-north-text-2">
                    <Tag className="w-3 h-3"/>{tag}
                  </span>
                ))}
              </div>
            )}

            {/* FAQ */}
            {product.faq?.length > 0 && (
              <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
                <h2 className="font-display font-semibold text-north-text text-lg mb-4 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-accent"/> Frequently Asked Questions
                </h2>
                <div className="space-y-2">
                  {product.faq.map((item, i) => (
                    <div key={i} className="border border-north-border/[0.06] rounded-xl overflow-hidden">
                      <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-north-text hover:bg-north-border/[0.03] transition-colors">
                        {item.question}
                        <ChevronDown className={clsx("w-4 h-4 text-north-text-3 flex-shrink-0 transition-transform", openFaq === i && "rotate-180")}/>
                      </button>
                      {openFaq === i && (
                        <p className="px-4 pb-3 text-sm text-north-text-2 leading-relaxed">{item.answer}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
              <h2 className="font-display font-semibold text-north-text text-lg mb-4">
                Reviews {reviews.length > 0 && <span className="text-sm font-normal text-north-text-2">({reviews.length})</span>}
              </h2>

              {/* Write a review */}
              {user && (purchased || product.price === 0) && (
                <form onSubmit={handleReviewSubmit} className="mb-6 pb-6 border-b border-north-border/[0.06]">
                  <p className="text-sm font-medium text-north-text-2 mb-3">Leave a review</p>
                  {/* Star picker */}
                  <div className="flex gap-1 mb-3">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button" onClick={() => setReviewForm(f=>({...f,rating:s}))}>
                        <Star className={clsx("w-6 h-6 transition-colors", s<=reviewForm.rating?"text-yellow-700 dark:text-yellow-400 fill-yellow-400":"text-north-text-3 hover:text-yellow-400")}/>
                      </button>
                    ))}
                  </div>
                  <input type="text" placeholder="Review title (optional)" value={reviewForm.title}
                    onChange={e=>setReviewForm(f=>({...f,title:e.target.value}))}
                    className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors mb-2"/>
                  <textarea rows={3} placeholder="Share your experience…" value={reviewForm.body}
                    onChange={e=>setReviewForm(f=>({...f,body:e.target.value}))}
                    className="w-full rounded-xl px-4 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors resize-none mb-2"/>
                  {reviewErr && <p className="text-xs text-red-700 dark:text-red-400 mb-2">{reviewErr}</p>}
                  <button type="submit" disabled={submittingReview}
                    className="px-4 py-2 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover text-sm font-medium transition-colors disabled:opacity-50">
                    {submittingReview ? "Submitting…" : "Submit Review"}
                  </button>
                </form>
              )}

              {reviews.length === 0 ? (
                <p className="text-north-text-3 text-sm">No reviews yet. {user ? "Be the first!" : <Link href="/login" className="text-accent hover:underline">Sign in to review.</Link>}</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map(review => (
                    <div key={review.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-semibold flex-shrink-0">
                        {review.buyer_name?.[0]?.toUpperCase()||"?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium text-north-text">{review.buyer_name}</p>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(s=><Star key={s} className={clsx("w-3 h-3",s<=review.rating?"text-yellow-700 dark:text-yellow-400 fill-yellow-400":"text-north-text-3")}/>)}
                          </div>
                          <p className="text-xs text-north-text-3">{new Date(review.created_at).toLocaleDateString("en-IN",{month:"short",day:"numeric",year:"numeric"})}</p>
                        </div>
                        {review.title && <p className="text-sm font-medium text-north-text mt-1">{review.title}</p>}
                        {review.body  && <p className="text-sm text-north-text-2 mt-0.5 leading-relaxed">{review.body}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right col — sticky purchase card */}
          <div className="lg:col-span-2 space-y-5">
            <div className="sticky top-24 space-y-4">
              <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-6">
                <h1 className="font-display text-xl font-semibold text-north-text leading-tight mb-3">{product.title}</h1>

                {Number(product.review_count) > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => <Star key={s} className={clsx("w-3.5 h-3.5", s<=Math.round(product.average_rating)?"text-yellow-700 dark:text-yellow-400 fill-yellow-400":"text-north-text-3")}/>)}
                    </div>
                    <span className="text-xs text-north-text-2">{Number(product.average_rating).toFixed(1)} ({product.review_count})</span>
                  </div>
                )}

                {/* Price */}
                <div className="flex items-baseline gap-2 mb-5">
                  {isFree
                    ? <span className="font-display text-3xl font-bold text-success">Free</span>
                    : appliedCoupon
                    ? <>
                        <span className="font-display text-3xl font-bold text-north-text">₹{Number(appliedCoupon.total).toLocaleString()}</span>
                        <span className="text-sm text-north-text-3 line-through">₹{Number(product.price).toLocaleString()}</span>
                      </>
                    : <>
                        <span className="font-display text-3xl font-bold text-north-text">₹{Number(product.price).toLocaleString()}</span>
                        {hasDiscount && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm text-north-text-3 line-through">₹{Number(product.compare_price).toLocaleString()}</span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-700 dark:text-orange-400">-{discountPct}% OFF</span>
                          </div>
                        )}
                      </>}
                </div>

                {/* Coupon */}
                {!isFree && !purchased && (
                  <div className="mb-5">
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-success/10 border border-success/20">
                        <span className="text-xs text-success font-medium">
                          "{appliedCoupon.code}" applied — you saved ₹{Number(appliedCoupon.discount).toLocaleString()}
                        </span>
                        <button onClick={handleRemoveCoupon} className="text-xs text-north-text-2 hover:text-north-text transition-colors">Remove</button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input type="text" placeholder="Coupon code" value={couponInput}
                          onChange={e => { setCouponInput(e.target.value); setCouponErr(""); }}
                          className="flex-1 min-w-0 rounded-xl px-3.5 py-2.5 text-sm bg-north-border/5 border border-north-border/10 text-north-text placeholder:text-north-text-3 focus:outline-none focus:border-accent transition-colors uppercase placeholder:normal-case" />
                        <button type="submit" disabled={couponApplying || !couponInput.trim()}
                          className="px-4 py-2.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-xs font-medium text-north-text transition-colors disabled:opacity-50 flex-shrink-0">
                          {couponApplying ? "…" : "Apply"}
                        </button>
                      </form>
                    )}
                    {couponErr && <p className="text-xs text-red-700 dark:text-red-400 mt-1.5">{couponErr}</p>}
                  </div>
                )}

                {/* Error */}
                {purchaseErr && <p className="mb-3 text-xs text-red-700 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">{purchaseErr}</p>}

                {/* CTAs */}
                <div className="space-y-2.5">
                  {purchased ? (
                    <div className="w-full py-3 rounded-xl bg-success/20 border border-success/30 text-success text-sm font-semibold text-center">
                      ✓ Purchase successful! Check your downloads.
                    </div>
                  ) : (
                    <button onClick={handlePurchase} disabled={purchasing}
                      className="w-full py-3 rounded-xl bg-accent-gradient hover:bg-accent-gradient-hover text-white shadow-button hover:shadow-button-hover font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                      <Download className="w-4 h-4"/>
                      {purchasing ? "Processing…" : isFree ? "Download Free" : "Purchase Now"}
                    </button>
                  )}
                  {!purchased && !isFree && (
                    <button onClick={handleAddToCart} disabled={addingToCart || inCart}
                      className={clsx("w-full py-2.5 rounded-xl border text-sm font-medium transition-colors flex items-center justify-center gap-2",
                        inCart ? "border-success/30 bg-success/10 text-success" : "border-north-border/10 bg-north-border/[0.03] text-north-text-2 hover:bg-north-border/[0.07]")}>
                      {inCart ? <Check className="w-4 h-4"/> : <ShoppingCart className="w-4 h-4"/>}
                      {inCart ? "In Cart" : addingToCart ? "Adding…" : "Add to Cart"}
                    </button>
                  )}
                  <button onClick={handleWishlist}
                    className={clsx("w-full py-2.5 rounded-xl border text-sm font-medium transition-colors flex items-center justify-center gap-2",
                      wishlisted ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400" : "border-north-border/10 bg-north-border/[0.03] text-north-text-2 hover:bg-north-border/[0.07]")}>
                    <Heart className={clsx("w-4 h-4", wishlisted && "fill-red-400")}/>
                    {wishlisted ? "Wishlisted" : "Add to Wishlist"}
                  </button>
                </div>

                {/* Meta */}
                <div className="mt-5 space-y-2.5 text-sm border-t border-north-border/[0.06] pt-5">
                  {[
                    { icon:Download,   label:"Downloads", value: (product.download_count||0).toLocaleString() },
                    { icon:Calendar,   label:"Published",  value: new Date(product.created_at).toLocaleDateString("en-IN",{year:"numeric",month:"short",day:"numeric"}) },
                    { icon:Tag,        label:"License",    value: licenseLabel(product.license) },
                    ...(product.file_size_bytes ? [{ icon:HardDrive, label:"File size", value:fmtBytes(product.file_size_bytes) }] : []),
                    ...(product.version        ? [{ icon:Tag,       label:"Version",   value:`v${product.version}` }] : []),
                  ].map(({ icon:Icon, label, value }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-north-text-2"><Icon className="w-3.5 h-3.5"/>{label}</span>
                      <span className="text-north-text font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seller card */}
              <div className="bg-north-surface-1 border border-north-border/[0.06] rounded-2xl p-5">
                <p className="text-xs text-north-text-3 uppercase tracking-wider mb-3 font-medium">Creator</p>
                <Link href={`/u/${product.seller_username}`} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/20 flex items-center justify-center text-accent font-semibold flex-shrink-0">
                    {product.seller_name?.[0]?.toUpperCase()||"?"}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-medium text-north-text text-sm group-hover:text-accent transition-colors truncate">{product.seller_name}</p>
                      {product.seller_verified && <ShieldCheck className="w-3.5 h-3.5 text-accent flex-shrink-0"/>}
                    </div>
                    <p className="text-xs text-north-text-2">@{product.seller_username}</p>
                  </div>
                </Link>
                {product.seller_bio && <p className="mt-3 text-xs text-north-text-2 line-clamp-3 leading-relaxed">{product.seller_bio}</p>}
                {user?.id !== product.seller_id && (
                  <button
                    onClick={handleMessageSeller}
                    disabled={messaging}
                    className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-north-border/[0.06] hover:bg-north-border/10 border border-north-border/10 text-sm font-medium text-north-text hover:text-north-text transition-colors disabled:opacity-50"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {messaging ? "Opening…" : "Message Seller"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="font-display font-semibold text-north-text text-lg mb-5">You might also like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-north-bg">
      <Header />
      <div className="mx-auto max-w-7xl px-6 py-8 grid grid-cols-1 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-3 space-y-4">
          <div className="aspect-video rounded-2xl bg-north-border/[0.05] animate-pulse"/>
          <div className="h-40 rounded-2xl bg-north-border/[0.05] animate-pulse"/>
        </div>
        <div className="lg:col-span-2"><div className="h-96 rounded-2xl bg-north-border/[0.05] animate-pulse"/></div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-north-bg flex flex-col items-center justify-center text-center px-6">
      <h1 className="font-display text-4xl font-bold text-north-text mb-2">404</h1>
      <p className="text-north-text-2 mb-6">Product not found.</p>
      <Link href="/explore" className="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-600 transition-colors">Back to Explore</Link>
    </div>
  );
}

function licenseLabel(l) { return { personal:"Personal Use", commercial:"Commercial", enterprise:"Enterprise" }[l]||l; }
function fmtBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024*1024) return `${(b/1024).toFixed(1)} KB`;
  return `${(b/(1024*1024)).toFixed(1)} MB`;
}
