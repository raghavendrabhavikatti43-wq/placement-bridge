import { NotificationType, PlacementNotifType } from '@prisma/client';
import { prisma } from '../../db/prisma.ts';
import { logger } from '../config/logger.ts';

export interface StudentNotificationItem {
  id: string;
  source: 'general' | 'recruitment';
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  driveId?: string | null;
  linkTarget?: string | null;
}

export async function notifyAllStudents(params: {
  type?: NotificationType;
  placementType?: PlacementNotifType;
  title: string;
  body: string;
  driveId?: string | null;
  linkTarget?: string | null;
  dedupePrefix?: string;
}): Promise<number> {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT', isActive: true },
      select: { id: true },
    });
    if (students.length === 0) return 0;

    await prisma.notification.createMany({
      data: students.map((s) => ({
        userId: s.id,
        type: params.type ?? 'ANNOUNCEMENT',
        title: params.title,
        body: params.body,
        isRead: false,
      })),
    });

    if (params.placementType) {
      const prefix = params.dedupePrefix || `broadcast-${Date.now()}`;
      await prisma.placementNotification.createMany({
        data: students.map((s) => ({
          userId: s.id,
          driveId: params.driveId ?? null,
          type: params.placementType!,
          title: params.title,
          message: params.body,
          linkTarget: params.linkTarget ?? '/recruitment',
          isRead: false,
          dedupeKey: `${prefix}-${s.id}`,
        })),
        skipDuplicates: true,
      });
    }

    return students.length;
  } catch (err) {
    logger.warn({ err, title: params.title }, 'Failed to broadcast notification to students');
    return 0;
  }
}

export async function notifyStudent(params: {
  userId: string;
  type?: NotificationType;
  placementType?: PlacementNotifType;
  title: string;
  body: string;
  driveId?: string | null;
  linkTarget?: string | null;
  dedupeKey?: string;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type ?? 'COMPANY',
        title: params.title,
        body: params.body,
        isRead: false,
      },
    });

    if (params.placementType) {
      const key = params.dedupeKey || `stu-${params.userId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await prisma.placementNotification.upsert({
        where: { dedupeKey: key },
        create: {
          userId: params.userId,
          driveId: params.driveId ?? null,
          type: params.placementType,
          title: params.title,
          message: params.body,
          linkTarget: params.linkTarget ?? '/recruitment',
          isRead: false,
          dedupeKey: key,
        },
        update: {},
      });
    }
  } catch (err) {
    logger.warn({ err, userId: params.userId, title: params.title }, 'Failed to notify student');
  }
}

export async function getMergedStudentNotifications(userId: string): Promise<{
  notifications: StudentNotificationItem[];
  unreadCount: number;
}> {
  const generalRows = await prisma.notification.findMany({
    where: { userId, archivedAt: null },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const recruitmentRows = await prisma.placementNotification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const items: StudentNotificationItem[] = [];
  const seenKeys = new Set<string>();

  for (const r of recruitmentRows) {
    const dedupe = `${r.title.toLowerCase()}::${r.message.slice(0, 60).toLowerCase()}`;
    seenKeys.add(dedupe);
    items.push({
      id: r.id,
      source: 'recruitment',
      type: r.type,
      title: r.title,
      body: r.message,
      isRead: r.isRead,
      createdAt: r.createdAt.toISOString(),
      driveId: r.driveId,
      linkTarget: r.linkTarget,
    });
  }

  for (const g of generalRows) {
    const dedupe = `${g.title.toLowerCase()}::${g.body.slice(0, 60).toLowerCase()}`;
    if (seenKeys.has(dedupe)) continue;
    seenKeys.add(dedupe);
    items.push({
      id: g.id,
      source: 'general',
      type: g.type,
      title: g.title,
      body: g.body,
      isRead: g.isRead,
      createdAt: g.createdAt.toISOString(),
      linkTarget: g.type === 'COMPANY' ? '/companies' : g.type === 'ANNOUNCEMENT' ? '/notifications' : null,
    });
  }

  items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const unreadCount = items.filter((i) => !i.isRead).length;

  return { notifications: items.slice(0, 50), unreadCount };
}

export async function markStudentNotificationRead(userId: string, id: string): Promise<boolean> {
  const gRes = await prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
  const rRes = await prisma.placementNotification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
  return gRes.count > 0 || rRes.count > 0;
}

export async function markAllStudentNotificationsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
  await prisma.placementNotification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
