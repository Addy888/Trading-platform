import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    // CRITICAL FIX #2: Check if sub is a Manager ID
    if (payload.role === 'MANAGER') {
      const manager = await this.prisma.manager.findUnique({
        where: { id: payload.sub },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
        },
      });

      if (!manager || !manager.user) {
        throw new UnauthorizedException('Manager record not found');
      }

      // Return manager object with user data attached
      return {
        id: manager.id,
        sub: manager.id,
        managerId: manager.managerId,
        userId: manager.userId,
        email: manager.user.email,
        firstName: manager.user.firstName,
        lastName: manager.user.lastName,
        phone: manager.user.phone,
        status: manager.status,
        role: 'MANAGER',
        requiresPasswordChange: manager.requiresPasswordChange,
      };
    }

    // Handle User tokens (existing logic)
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        country: true,
        role: true,
        isEmailVerified: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // CRITICAL: Return user with 'sub' field for consistency
    // The 'sub' field is used throughout the application for user ID
    return {
      ...user,
      sub: user.id,  // Ensure 'sub' is always available
      userId: user.id,  // Add userId alias for compatibility
    };
  }
}
