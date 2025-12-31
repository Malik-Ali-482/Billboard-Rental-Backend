import { Test, TestingModule } from '@nestjs/testing';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

describe('BookingsController', () => {
  let controller: BookingsController;
  let service: BookingsService;

  const mockBookingsService = {
    findByUserId: jest.fn(),
    createBooking: jest.fn(),
    findByAdvertiser: jest.fn(),
    findByOwner: jest.fn(),
    findByBillboard: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [
        {
          provide: BookingsService,
          useValue: mockBookingsService,
        },
      ],
    }).compile();

    controller = module.get<BookingsController>(BookingsController);
    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getByUserId', () => {
    it('should call findByUserId with the correct id', async () => {
      const id = '1';
      await controller.getByUserId(id);
      expect(service.findByUserId).toHaveBeenCalledWith(Number(id));
    });
  });
});
