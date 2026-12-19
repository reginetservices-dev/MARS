import { Controller, Get, Query } from '@nestjs/common';

@Controller('mock-crm')
export class MockCrmController {
  @Get('customers')
  getCustomers(
    @Query('page') page = '1',
    @Query('limit') limit = '100',
  ) {
    const customers = [
      {
        customer_id: 'C10001',
        first_name: 'Rajesh',
        last_name: 'Patil',
        mobile: '9876543210',
        email: 'rajesh.patil@example.com',
        address: 'Kothrud, Pune',
        project_code: '1',
        unit_no: 'A-101',
      },
      {
        customer_id: 'C10002',
        first_name: 'Sneha',
        last_name: 'Shinde',
        mobile: '9876543211',
        email: 'sneha.shinde@example.com',
        address: 'Baner, Pune',
        project_code: '1',
        unit_no: 'A-102',
      },
      {
        customer_id: 'C10003',
        first_name: 'Amit',
        last_name: 'Kulkarni',
        mobile: '9876543212',
        email: 'amit.kulkarni@example.com',
        address: 'Wakad, Pune',
        project_code: '1',
        unit_no: 'B-201',
      },
      {
        customer_id: 'C10004',
        first_name: 'Priya',
        last_name: 'Joshi',
        mobile: '9876543213',
        email: 'priya.joshi@example.com',
        address: 'Viman Nagar, Pune',
        project_code: '1',
        unit_no: 'B-202',
      },
      {
        customer_id: 'C10005',
        first_name: 'Sanjay',
        last_name: 'Deshmukh',
        mobile: '9876543214',
        email: 'sanjay.deshmukh@example.com',
        address: 'Hadapsar, Pune',
        project_code: '1',
        unit_no: 'C-301',
      },
    ];

    const pageNumber = Number(page) || 1;
    const pageSize = Number(limit) || 100;

    const start = (pageNumber - 1) * pageSize;
    const end = start + pageSize;

    const data = customers.slice(start, end);

    return {
      success: true,
      page: pageNumber,
      limit: pageSize,
      total: customers.length,
      data,
    };
  }
}