import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Product management (admin only)
  products: router({
    list: publicProcedure.query(async () => {
      return db.getAllProducts();
    }),

    listByCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return db.getProductsByCategory(input.categoryId);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getProductById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
        categoryId: z.number(),
        unit: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createProduct({
          ...input,
          adminId: ctx.user.id,
        });
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
        categoryId: z.number().optional(),
        unit: z.string().min(1).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return db.updateProduct(id, updates);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteProduct(input.id);
      }),
  }),

  // Category management
  categories: router({
    list: publicProcedure.query(async () => {
      return db.getAllCategories();
    }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createCategory({
          ...input,
          adminId: ctx.user.id,
        });
      }),
  }),

  // Shopping cart
  cart: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const items = await db.getCartItems(ctx.user.id);
      // Enrich with product details
      const enriched = await Promise.all(
        items.map(async (item) => ({
          ...item,
          product: await db.getProductById(item.productId),
        }))
      );
      return enriched;
    }),

    add: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.addToCart(ctx.user.id, input.productId, input.quantity);
      }),

    remove: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ input }) => {
        return db.removeFromCart(input.cartItemId);
      }),

    clear: protectedProcedure.mutation(async ({ ctx }) => {
      return db.clearCart(ctx.user.id);
    }),
  }),

  // Quote requests (customer)
  quoteRequests: router({
    // Create a new quote request from cart
    create: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role === "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Customers only" });
      }

      const cartItems = await db.getCartItems(ctx.user.id);
      if (cartItems.length === 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Cart is empty" });
      }

      const items = cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      const quoteRequestId = await db.createQuoteRequest(ctx.user.id, items);
      await db.clearCart(ctx.user.id);

      return { id: quoteRequestId };
    }),

    // Get customer's quote requests
    listByCustomer: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role === "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Customers only" });
      }

      const requests = await db.getQuoteRequestsByCustomer(ctx.user.id);
      // Enrich with items and quote details
      const enriched = await Promise.all(
        requests.map(async (req) => {
          const items = await db.getQuoteRequestItems(req.id);
          const quote = await db.getQuoteByRequestId(req.id);
          const itemsWithProducts = await Promise.all(
            items.map(async (item) => ({
              ...item,
              product: await db.getProductById(item.productId),
            }))
          );
          return {
            ...req,
            items: itemsWithProducts,
            quote,
          };
        })
      );
      return enriched;
    }),

    // Get pending quote requests (admin only)
    listPending: adminProcedure.query(async () => {
      const requests = await db.getPendingQuoteRequests();
      // Enrich with items
      const enriched = await Promise.all(
        requests.map(async (req) => {
          const items = await db.getQuoteRequestItems(req.id);
          const itemsWithProducts = await Promise.all(
            items.map(async (item) => ({
              ...item,
              product: await db.getProductById(item.productId),
            }))
          );
          return {
            ...req,
            items: itemsWithProducts,
          };
        })
      );
      return enriched;
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const request = await db.getQuoteRequestById(input.id);
        if (!request) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Check authorization
        if (ctx.user.role !== "admin" && request.customerId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const items = await db.getQuoteRequestItems(request.id);
        const itemsWithProducts = await Promise.all(
          items.map(async (item) => ({
            ...item,
            product: await db.getProductById(item.productId),
          }))
        );

        return {
          ...request,
          items: itemsWithProducts,
        };
      }),
  }),

  // Quotes (admin response to quote requests)
  quotes: router({
    // Create a quote response
    create: adminProcedure
      .input(z.object({
        quoteRequestId: z.number(),
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
          unitPrice: z.string(),
        })),
        deliveryCharge: z.string().optional().default("0"),
        tax: z.string().optional().default("0"),
        discount: z.string().optional().default("0"),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Generate quote number
        const quoteNumber = await db.generateQuoteNumber();

        // Calculate total
        const subtotal = input.items.reduce((sum, item) => {
          return sum + (parseFloat(item.unitPrice) * item.quantity);
        }, 0);

        const total = subtotal + parseFloat(input.deliveryCharge) + parseFloat(input.tax) - parseFloat(input.discount);

        // Create quote
        const quoteId = await db.createQuote(
          {
            quoteRequestId: input.quoteRequestId,
            quoteNumber,
            adminId: ctx.user.id,
            deliveryCharge: input.deliveryCharge,
            tax: input.tax,
            discount: input.discount,
            adminNotes: input.adminNotes,
            total: total.toString(),
          },
          input.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: (parseFloat(item.unitPrice) * item.quantity).toString(),
          }))
        );

        return { id: quoteId, quoteNumber };
      }),

    // Get quote by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const quote = await db.getQuoteById(input.id);
        if (!quote) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Check authorization
        const request = await db.getQuoteRequestById(quote.quoteRequestId);
        if (!request) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        if (ctx.user.role !== "admin" && request.customerId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const items = await db.getQuoteItems(quote.id);
        const itemsWithProducts = await Promise.all(
          items.map(async (item) => ({
            ...item,
            product: await db.getProductById(item.productId),
          }))
        );

        return {
          ...quote,
          items: itemsWithProducts,
        };
      }),

    // Get quote by request ID
    getByRequestId: protectedProcedure
      .input(z.object({ quoteRequestId: z.number() }))
      .query(async ({ input, ctx }) => {
        const request = await db.getQuoteRequestById(input.quoteRequestId);
        if (!request) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Check authorization
        if (ctx.user.role !== "admin" && request.customerId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const quote = await db.getQuoteByRequestId(input.quoteRequestId);
        if (!quote) {
          return null;
        }

        const items = await db.getQuoteItems(quote.id);
        const itemsWithProducts = await Promise.all(
          items.map(async (item) => ({
            ...item,
            product: await db.getProductById(item.productId),
          }))
        );

        return {
          ...quote,
          items: itemsWithProducts,
        };
      }),

    // Get all quotes sent by admin
    listByAdmin: adminProcedure.query(async ({ ctx }) => {
      const quotes = await db.getQuotesByAdmin(ctx.user.id);
      // Enrich with request and customer details
      const enriched = await Promise.all(
        quotes.map(async (quote) => {
          const request = await db.getQuoteRequestById(quote.quoteRequestId);
          const items = await db.getQuoteItems(quote.id);
          return {
            ...quote,
            request,
            itemCount: items.length,
          };
        })
      );
      return enriched;
    }),
  }),

  // Admin analytics
  analytics: router({
    getAdminStats: adminProcedure.query(async ({ ctx }) => {
      return db.getAdminAnalytics(ctx.user.id);
    }),
  }),

  // User profile
  profile: router({
    update: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        company: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // In a real app, you'd update the user in the database
        // For now, we'll just return success
        return { success: true };
      }),

    get: protectedProcedure.query(async ({ ctx }) => {
      return ctx.user;
    }),
  }),
});

export type AppRouter = typeof appRouter;
