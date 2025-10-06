import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertTransactionSchema, insertLoginHistorySchema } from "@shared/schema";
import { z } from "zod";
import { reverseGeocode, getClientIp } from "./geocoding";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Location and device tracking
  app.post('/api/location/reverse-geocode', async (req, res) => {
    try {
      const { latitude, longitude } = req.body;
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }

      const locationData = await reverseGeocode(
        parseFloat(latitude),
        parseFloat(longitude)
      );

      res.json(locationData);
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      res.status(500).json({ message: "Failed to reverse geocode location" });
    }
  });

  app.post('/api/login-history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { latitude, longitude, deviceInfo } = req.body;
      
      const ipAddress = getClientIp(req);
      
      let locationData = {
        city: 'Unknown',
        country: 'Unknown',
        fullAddress: 'Location not provided',
      };

      if (latitude && longitude) {
        locationData = await reverseGeocode(
          parseFloat(latitude),
          parseFloat(longitude)
        );
      }

      const loginHistory = await storage.addLoginHistory({
        userId,
        latitude: latitude ? latitude.toString() : null,
        longitude: longitude ? longitude.toString() : null,
        city: locationData.city,
        country: locationData.country,
        fullAddress: locationData.fullAddress,
        ipAddress,
        deviceInfo: deviceInfo ? JSON.stringify(deviceInfo) : null,
      });

      res.json(loginHistory);
    } catch (error) {
      console.error("Error saving login history:", error);
      res.status(500).json({ message: "Failed to save login history" });
    }
  });

  app.get('/api/login-history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit = 10 } = req.query;
      
      const history = await storage.getUserLoginHistory(userId, parseInt(limit as string));
      res.json(history);
    } catch (error) {
      console.error("Error fetching login history:", error);
      res.status(500).json({ message: "Failed to fetch login history" });
    }
  });

  // Transaction routes
  app.post('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { latitude, longitude, deviceInfo, ...transactionBody } = req.body;
      
      const ipAddress = getClientIp(req);
      
      let city: string | null = null;
      let country: string | null = null;

      if (latitude && longitude) {
        const geocoded = await reverseGeocode(
          parseFloat(latitude),
          parseFloat(longitude)
        );
        city = geocoded.city;
        country = geocoded.country;
      }

      const transactionData = insertTransactionSchema.parse({
        ...transactionBody,
        userId,
        latitude: latitude ? latitude.toString() : null,
        longitude: longitude ? longitude.toString() : null,
        city,
        country,
        ipAddress,
        deviceInfo: deviceInfo ? JSON.stringify(deviceInfo) : null,
      });

      const transaction = await storage.createTransaction(transactionData);

      // Simulate processing for demo
      setTimeout(async () => {
        await storage.updateTransactionStatus(transaction.id, 'processing');
        
        // Simulate completion after delay
        setTimeout(async () => {
          await storage.updateTransactionStatus(transaction.id, 'completed');
        }, 3000);
      }, 1000);

      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, status, limit = 20, offset = 0 } = req.query;
      
      const result = await storage.getUserTransactions(userId, {
        type: type as string,
        status: status as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });

      res.json(result);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get('/api/transactions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const transaction = await storage.getTransaction(id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      // Check if user owns the transaction or is admin
      const user = await storage.getUser(userId);
      if (transaction.userId !== userId && user?.isAdmin !== 'true') {
        return res.status(403).json({ message: "Access denied" });
      }

      const logs = await storage.getTransactionLogs(id);
      res.json({ transaction, logs });
    } catch (error) {
      console.error("Error fetching transaction:", error);
      res.status(500).json({ message: "Failed to fetch transaction" });
    }
  });

  // User profile routes
  app.put('/api/users/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { casinoUsername, mobileNumber } = req.body;

      const updatedUser = await storage.upsertUser({
        id: userId,
        casinoUsername,
        mobileNumber,
        updatedAt: new Date(),
      });

      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(400).json({ message: "Failed to update profile" });
    }
  });

  // Admin routes
  app.get('/api/admin/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.isAdmin !== 'true') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { type, status, limit = 50, offset = 0 } = req.query;
      
      const result = await storage.getAllTransactions({
        type: type as string,
        status: status as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });

      res.json(result);
    } catch (error) {
      console.error("Error fetching admin transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.isAdmin !== 'true') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const stats = await storage.getTransactionStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.put('/api/admin/transactions/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.isAdmin !== 'true') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { id } = req.params;
      const { status, notes } = req.body;

      const updatedTransaction = await storage.updateTransactionStatus(id, status, { notes, adminId: userId });
      res.json(updatedTransaction);
    } catch (error) {
      console.error("Error updating transaction status:", error);
      res.status(400).json({ message: "Failed to update transaction status" });
    }
  });

  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.isAdmin !== 'true') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { search, limit = 50, offset = 0 } = req.query;
      
      const result = await storage.getAllUsers({
        search: search as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });

      res.json(result);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.put('/api/admin/users/:id/admin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.isAdmin !== 'true') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { id } = req.params;
      const { isAdmin } = req.body;

      const updatedUser = await storage.updateUserAdmin(id, isAdmin);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user admin status:", error);
      res.status(400).json({ message: "Failed to update user admin status" });
    }
  });

  // Payment webhook simulation (for development)
  app.post('/api/webhooks/payment', async (req, res) => {
    try {
      const { transactionId, status, reference } = req.body;
      
      if (status === 'completed') {
        await storage.updateTransactionStatus(transactionId, 'completed', { reference });
      } else if (status === 'failed') {
        await storage.updateTransactionStatus(transactionId, 'failed', { reference });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
