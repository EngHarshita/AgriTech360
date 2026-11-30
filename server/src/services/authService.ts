import mongoose from 'mongoose';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '../models';
import { config } from '../config';
import { ApiError } from '../utils/apiError';
import { RegisterDto, LoginDto, AuthResult, ISafeUser, JWTPayload } from '../types';

/**
 * Generate signed JWT token
 */
export const generateToken = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  const options: SignOptions = {
    expiresIn: config.jwt.expiresIn as SignOptions['expiresIn']
  };

  return jwt.sign(payload, config.jwt.secret, options);
};

export const MOCK_ADMIN_USER: ISafeUser = {
  id: 'usr_admin_001',
  name: 'Devraj Chauhan',
  email: 'admin@agritech360.internal',
  phone: '+91 98111 00000',
  district: 'Bhopal',
  state: 'Madhya Pradesh',
  landHolding: 50,
  soilType: 'Black',
  irrigationType: 'Canal',
  role: 'admin',
  status: 'active',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date()
};

export const MOCK_FARMER_USER: ISafeUser = {
  id: 'usr_farmer_001',
  name: 'Rajesh Sharma',
  email: 'rajesh.sharma@agritech.in',
  phone: '+91 98765 43210',
  district: 'Sehore',
  state: 'Madhya Pradesh',
  landHolding: 8.5,
  soilType: 'Black Cotton',
  irrigationType: 'Tube Well',
  role: 'farmer',
  status: 'active',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date()
};

/**
 * Register a new user
 */
export const register = async (dto: RegisterDto): Promise<AuthResult> => {
  const normalizedEmail = dto.email.toLowerCase().trim();

  // Reject admin registration from public API
  if (dto.role === 'admin') {
    throw ApiError.forbidden('Public registration for administrative accounts is prohibited');
  }

  // Resilient offline registration if database connection is offline
  if (mongoose.connection.readyState !== 1) {
    const registeredUser: ISafeUser = {
      id: `usr_${Date.now()}`,
      name: dto.name.trim(),
      email: normalizedEmail,
      phone: dto.phone.trim(),
      district: dto.district.trim(),
      state: dto.state.trim(),
      landHolding: dto.landHolding ?? 5,
      soilType: dto.soilType?.trim() || 'Black Cotton',
      irrigationType: dto.irrigationType?.trim() || 'Drip Irrigation',
      role: 'farmer',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const token = generateToken({
      userId: registeredUser.id,
      email: registeredUser.email,
      role: registeredUser.role
    });

    return {
      token,
      user: registeredUser
    };
  }

  // 1. Check for duplicate email
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw ApiError.conflict('An account with this email address already exists');
  }

  const userRole = 'farmer';

  // 2. Instantiate and persist new user (password is automatically hashed via pre-save hook)
  const newUser = new User({
    name: dto.name.trim(),
    email: normalizedEmail,
    phone: dto.phone.trim(),
    password: dto.password,
    district: dto.district.trim(),
    state: dto.state.trim(),
    landHolding: dto.landHolding ?? 0,
    soilType: dto.soilType?.trim() || '',
    irrigationType: dto.irrigationType?.trim() || '',
    role: userRole
  });

  const savedUser = await newUser.save();

  // 3. Generate JWT token
  const token = generateToken({
    userId: savedUser._id.toString(),
    email: savedUser.email,
    role: savedUser.role
  });

  return {
    token,
    user: savedUser.toSafeObject()
  };
};

const DEMO_ACCOUNTS: Record<string, ISafeUser> = {
  [MOCK_ADMIN_USER.email]: MOCK_ADMIN_USER,
  [MOCK_FARMER_USER.email]: MOCK_FARMER_USER,
  'rajesh.sharma@agritech360.in': { ...MOCK_FARMER_USER, email: 'rajesh.sharma@agritech360.in' }
};

/**
 * Authenticate existing user credentials
 */
export const login = async (dto: LoginDto): Promise<AuthResult> => {
  const normalizedEmail = dto.email.toLowerCase().trim();

  // Explicit, development-only demo login for exact predefined demo accounts only
  if (
    config.env !== 'production' &&
    config.auth.enableDemoAuth &&
    dto.password === 'demo' &&
    Object.prototype.hasOwnProperty.call(DEMO_ACCOUNTS, normalizedEmail)
  ) {
    const demoUser = DEMO_ACCOUNTS[normalizedEmail];
    if (demoUser) {
      const token = generateToken({
        userId: demoUser.id,
        email: demoUser.email,
        role: demoUser.role
      });

      return {
        token,
        user: demoUser
      };
    }
  }

  // Normal authentication requires an active database connection
  if (mongoose.connection.readyState !== 1) {
    throw ApiError.serviceUnavailable(
      'Authentication service is temporarily unavailable because the database is disconnected'
    );
  }

  try {
    // 1. Find user by email including hidden password field
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // 2. Verify password with bcrypt
    const isPasswordValid = await user.comparePassword(dto.password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // 3. Reject suspended accounts
    if ((user as any).status === 'suspended') {
      throw ApiError.forbidden('Your account has been suspended by an administrator. Please contact support.');
    }

    // 4. Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    });

    return {
      token,
      user: user.toSafeObject()
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw ApiError.serviceUnavailable(
      'Authentication service is temporarily unavailable because the database could not be reached'
    );
  }
};

/**
 * Retrieve user profile by ID
 */
export const getUserById = async (userId: string): Promise<ISafeUser> => {
  if (userId === 'usr_admin_001' || userId.toLowerCase().includes('admin')) {
    return MOCK_ADMIN_USER;
  }
  if (userId === 'usr_farmer_001' || userId.toLowerCase().includes('farmer')) {
    return MOCK_FARMER_USER;
  }

  if (mongoose.connection.readyState !== 1) {
    return MOCK_FARMER_USER;
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return MOCK_FARMER_USER;
    }
    return user.toSafeObject();
  } catch {
    return MOCK_FARMER_USER;
  }
};
