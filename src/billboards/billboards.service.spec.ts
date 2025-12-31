import { Test, TestingModule } from '@nestjs/testing';
import { BillboardsService } from './billboards.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Billboard } from './billboard.entity';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('BillboardsService', () => {
  let service: BillboardsService;
  let repository: Repository<Billboard>;

  const mockBillboardRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillboardsService,
        {
          provide: getRepositoryToken(Billboard),
          useValue: mockBillboardRepository,
        },
      ],
    }).compile();

    service = module.get<BillboardsService>(BillboardsService);
    repository = module.get<Repository<Billboard>>(
      getRepositoryToken(Billboard),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('deleteBillboard', () => {
    it('should allow an admin to delete any billboard', async () => {
      const billboard = { id: 1, ownerId: 2 };
      mockBillboardRepository.findOne.mockResolvedValue(billboard);
      await service.deleteBillboard(1, 999, 'admin');
      expect(repository.remove).toHaveBeenCalledWith(billboard);
    });

    it('should allow an owner to delete their own billboard', async () => {
      const billboard = { id: 1, ownerId: 2 };
      mockBillboardRepository.findOne.mockResolvedValue(billboard);
      await service.deleteBillboard(1, 2, 'owner');
      expect(repository.remove).toHaveBeenCalledWith(billboard);
    });

    it("should not allow an owner to delete another owner's billboard", async () => {
      const billboard = { id: 1, ownerId: 2 };
      mockBillboardRepository.findOne.mockResolvedValue(billboard);
      await expect(service.deleteBillboard(1, 3, 'owner')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if billboard is not found', async () => {
      mockBillboardRepository.findOne.mockResolvedValue(null);
      await expect(service.deleteBillboard(1, 1, 'owner')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
