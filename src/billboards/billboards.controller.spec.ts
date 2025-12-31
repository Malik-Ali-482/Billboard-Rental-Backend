import { Test, TestingModule } from '@nestjs/testing';
import { BillboardsController } from './billboards.controller';
import { BillboardsService } from './billboards.service';

describe('BillboardsController', () => {
  let controller: BillboardsController;
  let service: BillboardsService;

  const mockBillboardsService = {
    deleteBillboard: jest.fn(),
    createBillboard: jest.fn(),
    findApproved: jest.fn(),
    findAll: jest.fn(),
    findPending: jest.fn(),
    findOne: jest.fn(),
    findByOwner: jest.fn(),
    updateStatus: jest.fn(),
    updateBillboard: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BillboardsController],
      providers: [
        {
          provide: BillboardsService,
          useValue: mockBillboardsService,
        },
      ],
    }).compile();

    controller = module.get<BillboardsController>(BillboardsController);
    service = module.get<BillboardsService>(BillboardsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('remove', () => {
    it('should call deleteBillboard with the correct parameters', async () => {
      const id = '1';
      const req = { user: { userId: 2, role: 'admin' } };
      await controller.remove(id, req);
      expect(service.deleteBillboard).toHaveBeenCalledWith(
        Number(id),
        req.user.userId,
        req.user.role,
      );
    });
  });
});
