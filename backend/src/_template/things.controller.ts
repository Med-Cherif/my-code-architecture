import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ThingsService } from './things.service';
import { GetThingsDto } from './dto/get-things.dto';
import { ApiGetThingDetails, ApiGetThings } from './docs/things.swagger';
import { Permissions } from '../permissions/decorators/permissions.decorator';
import { PermissionType } from '../permissions/permissions.constants';

@ApiTags('Things')
@Controller('things')
export class ThingsController {
  constructor(private readonly thingsService: ThingsService) {}

  @Get()
  @ApiGetThings()
  @Permissions(PermissionType.USERS_VIEW)
  getAll(@Query() query: GetThingsDto) {
    return this.thingsService.getAll(query);
  }

  @Get(':id')
  @ApiGetThingDetails()
  @Permissions(PermissionType.USERS_VIEW)
  async getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
    return {
      data: await this.thingsService.getDetails({ where: { id } }),
    };
  }
}
