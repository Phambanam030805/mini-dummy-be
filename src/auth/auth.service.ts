import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

interface User {
  id: number;
  username: string;
  password: string;
  fullName: string;
  role: 'admin' | 'user';
}

@Injectable()
export class AuthService {
  // Danh sách user mẫu (vòng sau khi nối DB sẽ mã hóa password bằng bcrypt)
  private readonly users: User[] = [
    {
      id: 1,
      username: 'nam_admin',
      password: '123456',
      fullName: 'Phạm Bá Nam',
      role: 'admin',
    },
    {
      id: 2,
      username: 'hocvien',
      password: '123456',
      fullName: 'Người Dùng Mẫu',
      role: 'user',
    },
  ];

  constructor(private readonly jwtService: JwtService) {}

  // Hàm lọc bỏ trường password trước khi trả JSON cho client
  private toPublicUser(user: User) {
    return {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    };
  }

  private async issueTokens(user: User, expiresInMins = 30) {
    const basePayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(
      { ...basePayload, type: 'access' },
      { expiresIn: expiresInMins * 60 }, // đổi phút sang giây
    );

    const refreshToken = await this.jwtService.signAsync(
      { ...basePayload, type: 'refresh' },
      { expiresIn: 7 * 24 * 60 * 60 }, // hạn 7 ngày
    );

    return { accessToken, refreshToken };
  }

  async login(dto: LoginDto) {
    const user = this.users.find(
      (u) => u.username === dto.username && u.password === dto.password,
    );
    if (!user) {
      throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    }

    const tokens = await this.issueTokens(user, dto.expiresInMins ?? 30);
    return {
      ...this.toPublicUser(user),
      ...tokens,
    };
  }

  getMe(userId: number) {
    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      throw new UnauthorizedException('Tài khoản không tồn tại');
    }
    return this.toPublicUser(user);
  }

  async refresh(dto: RefreshTokenDto) {
    try {
      const payload = await this.jwtService.verifyAsync(dto.refreshToken);
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Token gửi lên không phải refreshToken');
      }

      const user = this.users.find((u) => u.id === payload.sub);
      if (!user) {
        throw new UnauthorizedException('Tài khoản không tồn tại');
      }

      return this.issueTokens(user, dto.expiresInMins ?? 30);
    } catch {
      throw new UnauthorizedException(
        'Refresh token không hợp lệ hoặc đã hết hạn',
      );
    }
  }
}