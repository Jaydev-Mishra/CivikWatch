import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ReportStatus, Severity } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const publicStatuses: ReportStatus[] = ['APPROVED', 'IN_PROGRESS', 'RESOLVED'];

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async stats() {
    const [total, active, resolved] = await Promise.all([
      this.prisma.report.count(),
      this.prisma.report.count({
        where: { status: { in: ['APPROVED', 'IN_PROGRESS'] } },
      }),
      this.prisma.report.count({ where: { status: 'RESOLVED' } }),
    ]);

    return {
      total,
      active,
      resolved,
      communities: 1,
    };
  }

  async listCategoriesWithCounts() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    const counts = await this.prisma.report.groupBy({
      by: ['categoryId'],
      where: { status: { in: publicStatuses } },
      _count: { _all: true },
    });

    const countMap = new Map(counts.map((c) => [c.categoryId, c._count._all]));

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      color: c.color,
      createdAt: c.createdAt.toISOString(),
      reportCount: countMap.get(c.id) ?? 0,
    }));
  }

  async listPublicReports(input: {
    cursor?: string;
    limit: number;
    category?: string;
    status?: ReportStatus[];
    severity?: Severity[];
    q?: string;
  }) {
    const where: Prisma.ReportWhereInput = {
      status: { in: input.status?.length ? input.status : publicStatuses },
    };

    if (input.category) {
      where.category = {
        OR: [{ id: input.category }, { slug: input.category }],
      };
    }

    if (input.severity?.length) where.severity = { in: input.severity };

    if (input.q) {
      where.OR = [
        { title: { contains: input.q } },
        { description: { contains: input.q } },
        { locationLabel: { contains: input.q } },
      ];
    }

    const take = Math.max(1, Math.min(input.limit, 50));

    const reports = await this.prisma.report.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: take + 1,
      ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
      include: {
        category: true,
        media: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    });

    const hasMore = reports.length > take;
    const items = reports.slice(0, take).map((r) => ({
      report: {
        id: r.id,
        title: r.title,
        description: r.description,
        categoryId: r.categoryId,
        locationLabel: r.locationLabel,
        latitude: r.latitude,
        longitude: r.longitude,
        status: r.status,
        severity: r.severity,
        credibilityLevel: r.credibilityLevel,
        viewCount: r.viewCount,
        createdAt: r.createdAt.toISOString(),
        approvedAt: r.approvedAt?.toISOString(),
        resolvedAt: r.resolvedAt?.toISOString(),
      },
      category: {
        id: r.category.id,
        name: r.category.name,
        slug: r.category.slug,
        icon: r.category.icon,
        color: r.category.color,
        createdAt: r.category.createdAt.toISOString(),
      },
      coverMedia: r.media[0]
        ? {
            id: r.media[0].id,
            type: r.media[0].type,
            url: r.media[0].url,
            width: r.media[0].width ?? undefined,
            height: r.media[0].height ?? undefined,
            createdAt: r.media[0].createdAt.toISOString(),
          }
        : null,
    }));

    return {
      items,
      nextCursor: hasMore ? reports[take].id : undefined,
    };
  }

  async getPublicReportDetail(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        category: true,
        media: { orderBy: { createdAt: 'desc' } },
        events: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!report) throw new NotFoundException();

    const isPublic = publicStatuses.includes(report.status);

    if (isPublic) {
      await this.prisma.report.update({
        where: { id: report.id },
        data: { viewCount: { increment: 1 } },
      });
    }

    const related = isPublic
      ? await this.prisma.report.findMany({
          where: {
            id: { not: report.id },
            status: { in: publicStatuses },
            categoryId: report.categoryId,
          },
          orderBy: { createdAt: 'desc' },
          take: 6,
          include: { category: true },
        })
      : [];

    return {
      report: {
        id: report.id,
        title: report.title,
        description: report.description,
        categoryId: report.categoryId,
        locationLabel: report.locationLabel,
        latitude: report.latitude,
        longitude: report.longitude,
        status: report.status,
        severity: report.severity,
        credibilityLevel: report.credibilityLevel,
        viewCount: isPublic ? report.viewCount + 1 : report.viewCount,
        createdAt: report.createdAt.toISOString(),
        approvedAt: report.approvedAt?.toISOString(),
        resolvedAt: report.resolvedAt?.toISOString(),
      },
      category: {
        id: report.category.id,
        name: report.category.name,
        slug: report.category.slug,
        icon: report.category.icon,
        color: report.category.color,
        createdAt: report.category.createdAt.toISOString(),
      },
      media: report.media.map((m) => ({
        id: m.id,
        type: m.type,
        url: m.url,
        width: m.width ?? undefined,
        height: m.height ?? undefined,
        createdAt: m.createdAt.toISOString(),
      })),
      events: report.events.map((e) => ({
        id: e.id,
        actorType: e.actorType as 'SYSTEM' | 'MODERATOR' | 'ADMIN',
        eventType: e.eventType,
        message: e.message ?? undefined,
        createdAt: e.createdAt.toISOString(),
      })),
      related: related.map((r) => ({
        report: {
          id: r.id,
          title: r.title,
          description: r.description,
          categoryId: r.categoryId,
          locationLabel: r.locationLabel,
          latitude: r.latitude,
          longitude: r.longitude,
          status: r.status,
          severity: r.severity,
          credibilityLevel: r.credibilityLevel,
          viewCount: r.viewCount,
          createdAt: r.createdAt.toISOString(),
          approvedAt: r.approvedAt?.toISOString(),
          resolvedAt: r.resolvedAt?.toISOString(),
        },
        category: {
          id: r.category.id,
          name: r.category.name,
          slug: r.category.slug,
          icon: r.category.icon,
          color: r.category.color,
          createdAt: r.category.createdAt.toISOString(),
        },
      })),
    };
  }

  async createReport(input: {
    category: string;
    title: string;
    description: string;
    locationLabel: string;
    latitude: number;
    longitude: number;
    severity: Severity;
  }) {
    const category = await this.prisma.category.findFirst({
      where: { OR: [{ id: input.category }, { slug: input.category }] },
    });

    if (!category) throw new BadRequestException('Invalid category');

    const report = await this.prisma.report.create({
      data: {
        categoryId: category.id,
        title: input.title,
        description: input.description,
        locationLabel: input.locationLabel,
        latitude: input.latitude,
        longitude: input.longitude,
        status: 'SUBMITTED',
        severity: input.severity,
        credibilityLevel: 'LOW',
        events: {
          create: {
            actorType: 'SYSTEM',
            eventType: 'SUBMITTED',
            message: 'Report submitted',
          },
        },
      },
    });

    return { id: report.id };
  }
}
