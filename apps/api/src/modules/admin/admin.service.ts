import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CredibilityLevel, ReportStatus, Severity } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard() {
    const [total, pending, active, resolved] = await Promise.all([
      this.prisma.report.count(),
      this.prisma.report.count({ where: { status: 'SUBMITTED' } }),
      this.prisma.report.count({
        where: { status: { in: ['APPROVED', 'IN_PROGRESS'] } },
      }),
      this.prisma.report.count({ where: { status: 'RESOLVED' } }),
    ]);

    return { total, pending, active, resolved };
  }

  async listReports(input: {
    cursor?: string;
    limit: number;
    status?: ReportStatus[];
    q?: string;
  }) {
    const take = Math.max(1, Math.min(input.limit, 50));

    const reports = await this.prisma.report.findMany({
      where: {
        ...(input.status?.length ? { status: { in: input.status } } : {}),
        ...(input.q
          ? {
              OR: [
                { title: { contains: input.q } },
                { description: { contains: input.q } },
                { locationLabel: { contains: input.q } },
              ],
            }
          : {}),
      },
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
            createdAt: r.media[0].createdAt.toISOString(),
          }
        : null,
    }));

    return { items, nextCursor: hasMore ? reports[take].id : undefined };
  }

  async getReport(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        category: true,
        media: { orderBy: { createdAt: 'desc' } },
        events: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!report) throw new NotFoundException();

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
        viewCount: report.viewCount,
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
        createdAt: m.createdAt.toISOString(),
      })),
      events: report.events.map((e) => ({
        id: e.id,
        actorType: e.actorType,
        eventType: e.eventType,
        message: e.message ?? undefined,
        createdAt: e.createdAt.toISOString(),
      })),
    };
  }

  async approveReport(input: { id: string; actorUserId?: string }) {
    const report = await this.prisma.report.findUnique({
      where: { id: input.id },
      include: { category: true, media: { take: 1 } },
    });
    if (!report) throw new NotFoundException();
    if (report.status !== 'SUBMITTED') throw new BadRequestException();

    const requiredPhoto =
      report.category.slug === 'theft' ||
      report.category.slug === 'fire' ||
      report.category.slug === 'accident';

    if (requiredPhoto && report.media.length === 0) {
      throw new BadRequestException('Photo required for this category');
    }

    await this.prisma.report.update({
      where: { id: report.id },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        events: {
          create: {
            actorType: 'MODERATOR',
            actorUserId: input.actorUserId || undefined,
            eventType: 'APPROVED',
            message: 'Approved for public listing',
          },
        },
      },
    });

    return { ok: true };
  }

  async rejectReport(input: {
    id: string;
    actorUserId?: string;
    reason?: string;
  }) {
    const report = await this.prisma.report.findUnique({
      where: { id: input.id },
    });
    if (!report) throw new NotFoundException();

    await this.prisma.report.update({
      where: { id: report.id },
      data: {
        status: 'REJECTED',
        events: {
          create: {
            actorType: 'MODERATOR',
            actorUserId: input.actorUserId || undefined,
            eventType: 'REJECTED',
            message: input.reason ? `Rejected: ${input.reason}` : 'Rejected',
          },
        },
      },
    });

    return { ok: true };
  }

  async setStatus(input: {
    id: string;
    actorUserId?: string;
    status: ReportStatus;
  }) {
    const allowed: ReportStatus[] = ['APPROVED', 'IN_PROGRESS', 'RESOLVED'];
    if (!allowed.includes(input.status)) throw new BadRequestException();

    const report = await this.prisma.report.findUnique({
      where: { id: input.id },
    });
    if (!report) throw new NotFoundException();

    await this.prisma.report.update({
      where: { id: report.id },
      data: {
        status: input.status,
        ...(input.status === 'RESOLVED' ? { resolvedAt: new Date() } : {}),
        events: {
          create: {
            actorType: 'MODERATOR',
            actorUserId: input.actorUserId || undefined,
            eventType: input.status,
            message: `Status changed to ${input.status}`,
          },
        },
      },
    });

    return { ok: true };
  }

  async mergeReport(input: {
    sourceId: string;
    canonicalId: string;
    actorUserId?: string;
  }) {
    if (input.sourceId === input.canonicalId) throw new BadRequestException();

    const [source, canonical] = await Promise.all([
      this.prisma.report.findUnique({ where: { id: input.sourceId } }),
      this.prisma.report.findUnique({ where: { id: input.canonicalId } }),
    ]);

    if (!source || !canonical) throw new NotFoundException();

    await this.prisma.report.update({
      where: { id: source.id },
      data: {
        status: 'REJECTED',
        adminNotes: `Merged into ${canonical.id}`,
        events: {
          create: {
            actorType: 'MODERATOR',
            actorUserId: input.actorUserId || undefined,
            eventType: 'MERGED',
            message: `Merged into ${canonical.id}`,
          },
        },
      },
    });

    return { ok: true };
  }

  async listCategories() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      color: c.color,
      createdAt: c.createdAt.toISOString(),
    }));
  }

  async createCategory(input: {
    name: string;
    slug: string;
    icon: string;
    color: string;
  }) {
    const created = await this.prisma.category.create({ data: input });
    return {
      id: created.id,
      name: created.name,
      slug: created.slug,
      icon: created.icon,
      color: created.color,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async updateCategory(
    id: string,
    input: Partial<{ name: string; icon: string; color: string }>,
  ) {
    const updated = await this.prisma.category.update({
      where: { id },
      data: input,
    });
    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      icon: updated.icon,
      color: updated.color,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteCategory(id: string) {
    await this.prisma.category.delete({ where: { id } });
    return { ok: true };
  }

  async listUsers() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      active: u.active,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  async createUser(input: {
    email: string;
    password: string;
    role: 'ADMIN' | 'MODERATOR';
  }) {
    const passwordHash = await import('bcryptjs').then((b) =>
      b.default.hash(input.password, 10),
    );
    const user = await this.prisma.user.create({
      data: { email: input.email, passwordHash, role: input.role },
    });
    return { id: user.id };
  }

  async setReportMetadata(input: {
    id: string;
    categoryId?: string;
    severity?: Severity;
    credibilityLevel?: CredibilityLevel;
    adminNotes?: string;
  }) {
    const updated = await this.prisma.report.update({
      where: { id: input.id },
      data: {
        ...(input.categoryId ? { categoryId: input.categoryId } : {}),
        ...(input.severity ? { severity: input.severity } : {}),
        ...(input.credibilityLevel
          ? { credibilityLevel: input.credibilityLevel }
          : {}),
        ...(typeof input.adminNotes === 'string'
          ? { adminNotes: input.adminNotes }
          : {}),
      },
    });

    return { ok: true, id: updated.id };
  }
}
