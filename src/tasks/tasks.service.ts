import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseKey = this.configService.get<string>('SUPABASE_KEY');

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase URL or Key is missing in environment variables');
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async create(createTaskDto: CreateTaskDto) {
    const { data, error } = await this.supabase
      .from('tasks')
      .insert([createTaskDto])
      .select();

    if (error) throw new InternalServerErrorException(error.message);
    return data[0];
  }

  async findAll() {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async findOne(id: string) {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') throw new NotFoundException(`Task with ID ${id} not found`);
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto) {
    const { data, error } = await this.supabase
      .from('tasks')
      .update(updateTaskDto)
      .eq('id', id)
      .select();

    if (error) throw new InternalServerErrorException(error.message);
    if (data.length === 0) throw new NotFoundException(`Task with ID ${id} not found`);
    return data[0];
  }

  async remove(id: string) {
    const { error } = await this.supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) throw new InternalServerErrorException(error.message);
    return { deleted: true };
  }
}
