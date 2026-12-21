import { and, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  cartItems,
  categories,
  products,
  quoteItemPrices,
  quoteRequests,
  quotes,
  quoteRequestItems,
  users,
  type InsertCategory,
  type InsertProduct,
  type InsertUser,
  type InsertQuote,
  type InsertQuoteItemPrice,
} from "../drizzle/schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL must be configured before starting the server");
}

const pool = mysql.createPool(databaseUrl);
const db = drizzle(pool);

export async function getUserByOpenId(openId: string) {
  const [user] = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return user;
}

export async function upsertUser(user: InsertUser) {
  await db.insert(users).values(user).onDuplicateKeyUpdate({
    set: {
      ...(user.name !== undefined && { name: user.name }),
      ...(user.email !== undefined && { email: user.email }),
      ...(user.loginMethod !== undefined && { loginMethod: user.loginMethod }),
      ...(user.lastSignedIn !== undefined && { lastSignedIn: user.lastSignedIn }),
    },
  });
  return getUserByOpenId(user.openId);
}

export async function getAllProducts() {
  return db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductsByCategory(categoryId: number) {
  return db.select().from(products)
    .where(eq(products.categoryId, categoryId))
    .orderBy(desc(products.createdAt));
}

export async function getProductById(id: number) {
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return product;
}

export async function createProduct(product: InsertProduct) {
  const result = await db.insert(products).values(product);
  return getProductById(Number(result[0].insertId));
}

export async function updateProduct(id: number, updates: Partial<InsertProduct>) {
  if (Object.keys(updates).length > 0) {
    await db.update(products).set(updates).where(eq(products.id, id));
  }
  return getProductById(id);
}

export async function deleteProduct(id: number) {
  await db.delete(products).where(eq(products.id, id));
  return { success: true };
}

export async function getAllCategories() {
  return db.select().from(categories).orderBy(categories.name);
}

export async function createCategory(category: InsertCategory) {
  const result = await db.insert(categories).values(category);
  const [created] = await db.select().from(categories)
    .where(eq(categories.id, Number(result[0].insertId))).limit(1);
  return created;
}

export async function getCartItems(customerId: number) {
  return db.select().from(cartItems).where(eq(cartItems.customerId, customerId))
    .orderBy(desc(cartItems.createdAt));
}

export async function addToCart(customerId: number, productId: number, quantity: number) {
  const [existing] = await db.select().from(cartItems).where(and(
    eq(cartItems.customerId, customerId),
    eq(cartItems.productId, productId),
  )).limit(1);
  if (existing) {
    await db.update(cartItems)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItems.id, existing.id));
    return { ...existing, quantity: existing.quantity + quantity };
  }
  const result = await db.insert(cartItems).values({ customerId, productId, quantity });
  const [created] = await db.select().from(cartItems)
    .where(eq(cartItems.id, Number(result[0].insertId))).limit(1);
  return created;
}

export async function removeFromCart(cartItemId: number) {
  await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
  return { success: true };
}

export async function clearCart(customerId: number) {
  await db.delete(cartItems).where(eq(cartItems.customerId, customerId));
  return { success: true };
}

export async function createQuoteRequest(
  customerId: number,
  items: Array<{ productId: number; quantity: number }>,
) {
  return db.transaction(async tx => {
    const result = await tx.insert(quoteRequests).values({ customerId });
    const quoteRequestId = Number(result[0].insertId);
    await tx.insert(quoteRequestItems).values(
      items.map(item => ({ ...item, quoteRequestId })),
    );
    return quoteRequestId;
  });
}

export async function getQuoteRequestsByCustomer(customerId: number) {
  return db.select().from(quoteRequests)
    .where(eq(quoteRequests.customerId, customerId))
    .orderBy(desc(quoteRequests.createdAt));
}

export async function getPendingQuoteRequests() {
  return db.select().from(quoteRequests)
    .where(eq(quoteRequests.status, "pending"))
    .orderBy(desc(quoteRequests.createdAt));
}

export async function getQuoteRequestById(id: number) {
  const [request] = await db.select().from(quoteRequests)
    .where(eq(quoteRequests.id, id)).limit(1);
  return request;
}

export async function getQuoteRequestItems(requestId: number) {
  return db.select().from(quoteRequestItems)
    .where(eq(quoteRequestItems.quoteRequestId, requestId));
}

export async function getQuoteByRequestId(requestId: number) {
  const [quote] = await db.select().from(quotes)
    .where(eq(quotes.quoteRequestId, requestId)).limit(1);
  return quote;
}

export async function generateQuoteNumber() {
  const year = new Date().getFullYear();
  const [result] = await db.select({
    count: sql<number>`count(*)`.mapWith(Number),
  }).from(quotes).where(sql`YEAR(${quotes.createdAt}) = ${year}`);
  return `QT-${year}-${String(result.count + 1).padStart(3, "0")}`;
}

export async function createQuote(
  quote: InsertQuote,
  items: Array<Omit<InsertQuoteItemPrice, "quoteId">>,
) {
  return db.transaction(async tx => {
    const result = await tx.insert(quotes).values(quote);
    const quoteId = Number(result[0].insertId);
    await tx.insert(quoteItemPrices).values(
      items.map(item => ({ ...item, quoteId })),
    );
    await tx.update(quoteRequests)
      .set({ status: "quoted" })
      .where(eq(quoteRequests.id, quote.quoteRequestId));
    return quoteId;
  });
}

export async function getQuoteById(id: number) {
  const [quote] = await db.select().from(quotes).where(eq(quotes.id, id)).limit(1);
  return quote;
}

export async function getQuoteItems(quoteId: number) {
  return db.select().from(quoteItemPrices)
    .where(eq(quoteItemPrices.quoteId, quoteId));
}

export async function getQuotesByAdmin(adminId: number) {
  return db.select().from(quotes)
    .where(eq(quotes.adminId, adminId))
    .orderBy(desc(quotes.createdAt));
}

export async function getAdminAnalytics(_adminId: number) {
  const [quoteStats] = await db.select({
    totalQuotes: sql<number>`count(*)`.mapWith(Number),
  }).from(quotes);
  const [pendingStats] = await db.select({
    pendingRequests: sql<number>`count(*)`.mapWith(Number),
  }).from(quoteRequests).where(eq(quoteRequests.status, "pending"));
  const [quotedStats] = await db.select({
    quotedRequests: sql<number>`count(*)`.mapWith(Number),
  }).from(quoteRequests).where(eq(quoteRequests.status, "quoted"));
  return {
    totalQuotes: quoteStats.totalQuotes,
    pendingRequests: pendingStats.pendingRequests,
    quotedRequests: quotedStats.quotedRequests,
  };
}
