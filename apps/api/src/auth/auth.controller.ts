import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  HttpCode,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@CurrentUser() user: any) {
    // For managers: user.id = manager.id, but tokens stored under user.userId
    // For regular users: user.id = user.id (and userId also exists for consistency)
    const userIdForTokens = user.userId || user.id;
    return this.authService.logout(userIdForTokens);
  }

  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async changePassword(
    @CurrentUser() user: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    // For managers: user.userId is the actual user ID
    // For regular users: user.id is the user ID
    const userIdForPassword = user.userId || user.id;
    return this.authService.changePassword(
      userIdForPassword,
      changePasswordDto.currentPassword,
      changePasswordDto.newPassword,
      changePasswordDto.confirmPassword,
    );
  }

  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Post('logout-all-other-sessions')
  async logoutAllOtherSessions(
    @CurrentUser() user: any,
    @Body('refreshToken') refreshToken: string,
  ) {
    // For managers: user.userId is the actual user ID
    // For regular users: user.id is the user ID
    const userIdForTokens = user.userId || user.id;
    return this.authService.logoutAllOtherSessions(userIdForTokens, refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@CurrentUser() user: any) {
    return user;
  }
}
