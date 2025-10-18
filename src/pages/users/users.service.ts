import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {
  // Note the Model generic includes _id as Types.ObjectId so user._id is typed
  constructor(@InjectModel('User') private userModel: Model<User & { _id: Types.ObjectId }>) { }

  async create(name: string, email: string, password: string): Promise<User & { _id: Types.ObjectId }> {
    const existing = await this.userModel.findOne({ email }).exec();
    if (existing) throw new ConflictException('Email already exists');

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new this.userModel({ name, email, password: hashedPassword });
    return user.save();
  }

  async findByEmail(email: string): Promise<User & { _id: Types.ObjectId }> {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findById(id: string): Promise<User & { _id: Types.ObjectId }> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
