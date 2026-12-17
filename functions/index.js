import { createHash } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";
import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";

initializeApp();

const cloudinarySecret = defineSecret("CLOUDINARY_API_SECRET");
const cloudinaryApiKey = defineSecret("CLOUDINARY_API_KEY");
const CLOUDINARY_CLOUD_NAME = "fpwbxuac";

async function requireAdmin(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in required.");

  const db = getDatabase();
  const profile = (await db.ref(`users/${request.auth.uid}`).get()).val();
  if (
    !profile ||
    profile.active === false ||
    !["admin", "chief_admin"].includes(profile.role)
  ) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }
}

function publicIdFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    const marker = `/upload/`;
    const markerIndex = pathname.indexOf(marker);
    if (markerIndex === -1) return null;
    let assetPath = pathname.slice(markerIndex + marker.length);
    assetPath = assetPath.replace(/^v\d+\//, "");
    assetPath = assetPath.replace(/\.[^.]+$/, "");
    return assetPath || null;
  } catch {
    return null;
  }
}

async function destroyCloudinaryImage(publicId, apiSecret, apiKey) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");

  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
    invalidate: "true"
  });

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    }
  );

  if (!response.ok) throw new Error(`Cloudinary deletion failed: ${response.status}`);
  const result = await response.json();
  if (!["ok", "not found"].includes(result.result)) {
    throw new Error(`Cloudinary deletion returned ${result.result || "unknown"}`);
  }
}

export const deleteProduct = onCall(
  { secrets: [cloudinaryApiKey, cloudinarySecret], region: "us-central1" },
  async (request) => {
    await requireAdmin(request);

    const productId = String(request.data?.productId || "").trim();
    if (!productId) throw new HttpsError("invalid-argument", "Product ID is required.");

    const db = getDatabase();
    const productRef = db.ref(`products/${productId}`);
    const product = (await productRef.get()).val();
    if (!product) throw new HttpsError("not-found", "Product not found.");

    const urls = Array.isArray(product.images)
      ? product.images
      : Object.values(product.images || {});
    const suppliedIds = Array.isArray(product.imageIds) ? product.imageIds : [];
    const publicIds = [...new Set([
      ...suppliedIds,
      ...urls.map(publicIdFromUrl).filter(Boolean)
    ])];

    await Promise.all(publicIds.map(publicId =>
      destroyCloudinaryImage(publicId, cloudinarySecret.value(), cloudinaryApiKey.value())
    ));

    await productRef.remove();

    const carts = await db.ref("carts").get();
    const wishlists = await db.ref("wishlists").get();
    const cartData = carts.val() || {};
    const wishlistData = wishlists.val() || {};
    await Promise.all([
      ...Object.keys(cartData).map(uid =>
        db.ref(`carts/${uid}/${productId}`).remove()
      ),
      ...Object.keys(wishlistData).map(uid =>
        db.ref(`wishlists/${uid}/${productId}`).remove()
      )
    ]);

    return { deleted: true, productId };
  }
);

export const deleteCloudinaryImages = onCall(
  { secrets: [cloudinaryApiKey, cloudinarySecret], region: "us-central1" },
  async (request) => {
    await requireAdmin(request);

    const publicIds = Array.isArray(request.data?.publicIds)
      ? [...new Set(request.data.publicIds.map(String).filter(Boolean))]
      : [];
    await Promise.all(publicIds.map(publicId =>
      destroyCloudinaryImage(publicId, cloudinarySecret.value(), cloudinaryApiKey.value())
    ));
    return { deleted: publicIds.length };
  }
);
