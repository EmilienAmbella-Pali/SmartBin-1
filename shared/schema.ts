import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  date,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  preferredLanguage: varchar("preferred_language").default('en'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Household profiles table
export const profiles = pgTable("profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  address: text("address").notNull(),
  postcode: varchar("postcode"),
  district: varchar("district"),
  region: varchar("region"),
  councilName: varchar("council_name"),
  type: varchar("type").notNull().default('main'), // main, secondary, commercial
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bins table
export const bins = pgTable("bins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: varchar("profile_id").notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  color: varchar("color").notNull(), // blue, brown, green, black, yellow, pink, orange, purple
  wasteType: varchar("waste_type").notNull(),
  binType: varchar("bin_type").notNull().default('household'), // household, commercial, industrial
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Collection schedules table
export const collectionSchedules = pgTable("collection_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  binId: varchar("bin_id").notNull().references(() => bins.id, { onDelete: 'cascade' }),
  frequency: varchar("frequency").default('weekly'), // weekly, fortnightly, monthly
  dayOfWeek: integer("day_of_week"), // 0-6, null for irregular
  weekInterval: integer("week_interval").default(1), // every N weeks
  customDates: text("custom_dates").array(), // for irregular schedules
  nextCollectionDate: date("next_collection_date"),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderTime: varchar("reminder_time").default('09:00'),
  nextCollection: date("next_collection"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contacts table for notifications
export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: varchar("profile_id").notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  type: varchar("type").notNull(), // email, phone
  value: varchar("value").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  profiles: many(profiles),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
  bins: many(bins),
  contacts: many(contacts),
}));

export const binsRelations = relations(bins, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [bins.profileId],
    references: [profiles.id],
  }),
  schedules: many(collectionSchedules),
}));

export const collectionSchedulesRelations = relations(collectionSchedules, ({ one }) => ({
  bin: one(bins, {
    fields: [collectionSchedules.binId],
    references: [bins.id],
  }),
}));

export const contactsRelations = relations(contacts, ({ one }) => ({
  profile: one(profiles, {
    fields: [contacts.profileId],
    references: [profiles.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBinSchema = createInsertSchema(bins).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCollectionScheduleSchema = createInsertSchema(collectionSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profiles.$inferSelect;
export type InsertBin = z.infer<typeof insertBinSchema>;
export type Bin = typeof bins.$inferSelect;
export type InsertCollectionSchedule = z.infer<typeof insertCollectionScheduleSchema>;
export type CollectionSchedule = typeof collectionSchedules.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;

// Extended types for API responses
export type ProfileWithBins = Profile & {
  bins: (Bin & { schedules: CollectionSchedule[] })[];
  contacts: Contact[];
};

export type BinWithSchedule = Bin & {
  schedules: CollectionSchedule[];
};
