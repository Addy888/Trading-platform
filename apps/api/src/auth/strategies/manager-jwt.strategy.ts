import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ManagerJwtStrategy extends PassportStrategy(Strategy, 'manager-jwt') {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    // Check if this is a manager token
    if (payload.role !== 'MANAGER') {
      throw new UnauthorizedException('Invalid manager token');
    }

    const manager = await this.prisma.manager.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        managerId: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        status: true,
        requiresPasswordChange: true,
      },
    });

    if (!manager) {
      throw new UnauthorizedException();
    }

    // Return manager with 'sub' field for consistency
    return {
      ...manager,
      sub: manager.id,
      role: 'MANAGER',
    };
  }
}
