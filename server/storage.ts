import {
  users,
  transactions,
  transactionLogs,
  loginHistory,
  type User,
  type UpsertUser,
  type Transaction,
  type InsertTransaction,
  type TransactionLog,
  type InsertTransactionLog,
  type LoginHistory,
  type InsertLoginHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, gte, lte, count } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByCasinoUsername(username: string): Promise<User | undefined>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  getUserTransactions(userId: string, filters?: {
    type?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ transactions: Transaction[]; total: number }>;
  updateTransactionStatus(id: string, status: string, metadata?: any): Promise<Transaction>;
  
  // Transaction logs
  addTransactionLog(log: InsertTransactionLog): Promise<TransactionLog>;
  getTransactionLogs(transactionId: string): Promise<TransactionLog[]>;
  
  // Login history
  addLoginHistory(login: InsertLoginHistory): Promise<LoginHistory>;
  getUserLoginHistory(userId: string, limit?: number): Promise<LoginHistory[]>;
  
  // Admin operations
  getAllTransactions(filters?: {
    type?: string;
    status?: string;
    userId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ transactions: Transaction[]; total: number }>;
  getTransactionStats(): Promise<{
    totalTransactions: number;
    completedTransactions: number;
    pendingTransactions: number;
    totalVolume: string;
  }>;
  getAllUsers(filters?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ users: User[]; total: number }>;
  updateUserAdmin(userId: string, isAdmin: boolean): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByCasinoUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.casinoUsername, username));
    return user;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        ...transaction,
        id: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      })
      .returning();
    
    // Add initial log entry
    await this.addTransactionLog({
      transactionId: newTransaction.id,
      status: transaction.status || 'pending',
      message: 'Transaction created',
    });
    
    return newTransaction;
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  async getUserTransactions(userId: string, filters?: {
    type?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ transactions: Transaction[]; total: number }> {
    const conditions = [eq(transactions.userId, userId)];
    
    if (filters?.type) {
      conditions.push(eq(transactions.type, filters.type as any));
    }
    
    if (filters?.status) {
      conditions.push(eq(transactions.status, filters.status as any));
    }

    const [{ total }] = await db
      .select({ total: count() })
      .from(transactions)
      .where(and(...conditions));

    const userTransactions = await db
      .select()
      .from(transactions)
      .where(and(...conditions))
      .orderBy(desc(transactions.createdAt))
      .limit(filters?.limit || 50)
      .offset(filters?.offset || 0);

    return {
      transactions: userTransactions,
      total: total || 0,
    };
  }

  async updateTransactionStatus(id: string, status: string, metadata?: any): Promise<Transaction> {
    const [updatedTransaction] = await db
      .update(transactions)
      .set({ 
        status: status as any, 
        processedAt: status === 'completed' ? new Date() : undefined,
        updatedAt: new Date(),
      })
      .where(eq(transactions.id, id))
      .returning();

    // Add log entry
    await this.addTransactionLog({
      transactionId: id,
      status: status as any,
      message: `Status updated to ${status}`,
      metadata,
    });

    return updatedTransaction;
  }

  async addTransactionLog(log: InsertTransactionLog): Promise<TransactionLog> {
    const [newLog] = await db
      .insert(transactionLogs)
      .values(log)
      .returning();
    return newLog;
  }

  async getTransactionLogs(transactionId: string): Promise<TransactionLog[]> {
    return await db
      .select()
      .from(transactionLogs)
      .where(eq(transactionLogs.transactionId, transactionId))
      .orderBy(desc(transactionLogs.createdAt));
  }

  async addLoginHistory(login: InsertLoginHistory): Promise<LoginHistory> {
    const [newLogin] = await db
      .insert(loginHistory)
      .values(login)
      .returning();
    return newLogin;
  }

  async getUserLoginHistory(userId: string, limit?: number): Promise<LoginHistory[]> {
    return await db
      .select()
      .from(loginHistory)
      .where(eq(loginHistory.userId, userId))
      .orderBy(desc(loginHistory.createdAt))
      .limit(limit || 10);
  }

  async getAllTransactions(filters?: {
    type?: string;
    status?: string;
    userId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ transactions: Transaction[]; total: number }> {
    const conditions = [];
    
    if (filters?.type) {
      conditions.push(eq(transactions.type, filters.type as any));
    }
    
    if (filters?.status) {
      conditions.push(eq(transactions.status, filters.status as any));
    }

    if (filters?.userId) {
      conditions.push(eq(transactions.userId, filters.userId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(transactions)
      .where(whereClause);

    const allTransactions = await db
      .select()
      .from(transactions)
      .where(whereClause)
      .orderBy(desc(transactions.createdAt))
      .limit(filters?.limit || 50)
      .offset(filters?.offset || 0);

    return {
      transactions: allTransactions,
      total: total || 0,
    };
  }

  async getTransactionStats(): Promise<{
    totalTransactions: number;
    completedTransactions: number;
    pendingTransactions: number;
    totalVolume: string;
  }> {
    const [stats] = await db
      .select({
        totalTransactions: count(),
        completedTransactions: count(),
        pendingTransactions: count(),
      })
      .from(transactions);

    const [completedStats] = await db
      .select({
        completedTransactions: count(),
      })
      .from(transactions)
      .where(eq(transactions.status, 'completed'));

    const [pendingStats] = await db
      .select({
        pendingTransactions: count(),
      })
      .from(transactions)
      .where(or(
        eq(transactions.status, 'pending'),
        eq(transactions.status, 'processing')
      ));

    // Calculate total volume for completed transactions
    const volumeResult = await db
      .select()
      .from(transactions)
      .where(eq(transactions.status, 'completed'));

    const totalVolume = volumeResult.reduce((sum, txn) => sum + parseFloat(txn.amount), 0);

    return {
      totalTransactions: stats?.totalTransactions || 0,
      completedTransactions: completedStats?.completedTransactions || 0,
      pendingTransactions: pendingStats?.pendingTransactions || 0,
      totalVolume: totalVolume.toFixed(2),
    };
  }

  async getAllUsers(filters?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ users: User[]; total: number }> {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          ilike(users.email, `%${filters.search}%`),
          ilike(users.firstName, `%${filters.search}%`),
          ilike(users.lastName, `%${filters.search}%`),
          ilike(users.casinoUsername, `%${filters.search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db
      .select({ total: count() })
      .from(users)
      .where(whereClause);

    const allUsers = await db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(filters?.limit || 50)
      .offset(filters?.offset || 0);

    return {
      users: allUsers,
      total: total || 0,
    };
  }

  async updateUserAdmin(userId: string, isAdmin: boolean): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ 
        isAdmin: isAdmin ? 'true' : 'false',
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }
}

export const storage = new DatabaseStorage();
