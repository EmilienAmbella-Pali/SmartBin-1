import {
  users,
  profiles,
  bins,
  collectionSchedules,
  contacts,
  type User,
  type UpsertUser,
  type Profile,
  type InsertProfile,
  type Bin,
  type InsertBin,
  type CollectionSchedule,
  type InsertCollectionSchedule,
  type Contact,
  type InsertContact,
  type ProfileWithBins,
  type BinWithSchedule,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Profile operations
  getProfiles(userId: string): Promise<Profile[]>;
  getProfileWithBins(profileId: string): Promise<ProfileWithBins | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, profile: Partial<InsertProfile>): Promise<Profile>;
  deleteProfile(id: string): Promise<void>;
  
  // Bin operations
  getBins(profileId: string): Promise<BinWithSchedule[]>;
  createBin(bin: InsertBin): Promise<Bin>;
  updateBin(id: string, bin: Partial<InsertBin>): Promise<Bin>;
  deleteBin(id: string): Promise<void>;
  
  // Collection schedule operations
  createCollectionSchedule(schedule: InsertCollectionSchedule): Promise<CollectionSchedule>;
  updateCollectionSchedule(id: string, schedule: Partial<InsertCollectionSchedule>): Promise<CollectionSchedule>;
  deleteCollectionSchedule(id: string): Promise<void>;
  
  // Contact operations
  getContacts(profileId: string): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  deleteContact(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  // Profile operations
  async getProfiles(userId: string): Promise<Profile[]> {
    return await db
      .select()
      .from(profiles)
      .where(and(eq(profiles.userId, userId), eq(profiles.isActive, true)))
      .orderBy(desc(profiles.createdAt));
  }

  async getProfileWithBins(profileId: string): Promise<ProfileWithBins | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, profileId));
    if (!profile) return undefined;

    const profileBins = await db
      .select()
      .from(bins)
      .where(and(eq(bins.profileId, profileId), eq(bins.isActive, true)));

    const binsWithSchedules = await Promise.all(
      profileBins.map(async (bin) => {
        const schedules = await db
          .select()
          .from(collectionSchedules)
          .where(and(eq(collectionSchedules.binId, bin.id), eq(collectionSchedules.isActive, true)));
        return { ...bin, schedules };
      })
    );

    const profileContacts = await db
      .select()
      .from(contacts)
      .where(and(eq(contacts.profileId, profileId), eq(contacts.isActive, true)));

    return {
      ...profile,
      bins: binsWithSchedules,
      contacts: profileContacts,
    };
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db.insert(profiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(id: string, profile: Partial<InsertProfile>): Promise<Profile> {
    const [updatedProfile] = await db
      .update(profiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(profiles.id, id))
      .returning();
    return updatedProfile;
  }

  async deleteProfile(id: string): Promise<void> {
    await db.update(profiles).set({ isActive: false }).where(eq(profiles.id, id));
  }

  // Bin operations
  async getBins(profileId: string): Promise<BinWithSchedule[]> {
    const profileBins = await db
      .select()
      .from(bins)
      .where(and(eq(bins.profileId, profileId), eq(bins.isActive, true)));

    return await Promise.all(
      profileBins.map(async (bin) => {
        const schedules = await db
          .select()
          .from(collectionSchedules)
          .where(and(eq(collectionSchedules.binId, bin.id), eq(collectionSchedules.isActive, true)));
        return { ...bin, schedules };
      })
    );
  }

  async createBin(bin: InsertBin): Promise<Bin> {
    const [newBin] = await db.insert(bins).values(bin).returning();
    return newBin;
  }

  async updateBin(id: string, bin: Partial<InsertBin>): Promise<Bin> {
    const [updatedBin] = await db
      .update(bins)
      .set({ ...bin, updatedAt: new Date() })
      .where(eq(bins.id, id))
      .returning();
    return updatedBin;
  }

  async deleteBin(id: string): Promise<void> {
    await db.update(bins).set({ isActive: false }).where(eq(bins.id, id));
  }

  // Collection schedule operations
  async createCollectionSchedule(schedule: InsertCollectionSchedule): Promise<CollectionSchedule> {
    const [newSchedule] = await db.insert(collectionSchedules).values(schedule).returning();
    return newSchedule;
  }

  async updateCollectionSchedule(id: string, schedule: Partial<InsertCollectionSchedule>): Promise<CollectionSchedule> {
    const [updatedSchedule] = await db
      .update(collectionSchedules)
      .set({ ...schedule, updatedAt: new Date() })
      .where(eq(collectionSchedules.id, id))
      .returning();
    return updatedSchedule;
  }

  async deleteCollectionSchedule(id: string): Promise<void> {
    await db.update(collectionSchedules).set({ isActive: false }).where(eq(collectionSchedules.id, id));
  }

  // Contact operations
  async getContacts(profileId: string): Promise<Contact[]> {
    return await db
      .select()
      .from(contacts)
      .where(and(eq(contacts.profileId, profileId), eq(contacts.isActive, true)));
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values(contact).returning();
    return newContact;
  }

  async deleteContact(id: string): Promise<void> {
    await db.update(contacts).set({ isActive: false }).where(eq(contacts.id, id));
  }
}

export const storage = new DatabaseStorage();
